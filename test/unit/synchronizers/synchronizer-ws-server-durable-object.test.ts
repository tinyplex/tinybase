import type {Id, MergeableStore} from 'tinybase';
import {createMergeableStore} from 'tinybase';
import type {Persister, Persists} from 'tinybase/persisters';
import {createCustomPersister} from 'tinybase/persisters';
import type {Synchronizer} from 'tinybase/synchronizers';
import {createWsSynchronizer} from 'tinybase/synchronizers/synchronizer-ws-client';
import type {ClientAccess} from 'tinybase/synchronizers/synchronizer-ws-server';
import {WsServerDurableObject} from 'tinybase/synchronizers/synchronizer-ws-server-durable-object';
import {afterEach, beforeEach, describe, expect, test} from 'vitest';
import {getTimeFunctions} from '../common/mergeable.ts';

const [reset, getNow, pause] = getTimeFunctions();

// The Durable Object's side of a WebSocket, which delivers what it sends to the
// client's side once the two are linked. As in the Workers runtime, one that
// the Durable Object closes can no longer send, but is still listed among its
// WebSockets until the client answers.
class MockServerSocket {
  peer?: MockClientSocket;
  queue: string[] = [];
  attachment: any;
  closed?: [code?: number, reason?: string];
  readyState = 1;

  send(payload: string) {
    if (this.readyState != 1) {
      throw new TypeError('Cannot send after close');
    }
    if (this.peer) {
      this.peer.receive(payload);
    } else {
      this.queue.push(payload);
    }
  }

  serializeAttachment(attachment: any) {
    this.attachment = structuredClone(attachment);
  }

  deserializeAttachment() {
    return this.attachment;
  }

  close(...closed: [code?: number, reason?: string]) {
    this.closed ??= closed;
    this.readyState = 2;
  }
}

// The client's side of a WebSocket, as used by a WsSynchronizer.
class MockClientSocket {
  OPEN = 1;
  CLOSED = 3;
  readyState = this.OPEN;
  bufferedAmount = 0;
  readonly #listeners: {[event: string]: ((event: any) => void)[]} = {};

  constructor(
    private durableObject: WsServerDurableObject,
    private server: MockServerSocket,
    private removeSocket: () => void,
  ) {}

  addEventListener(event: string, listener: (event: any) => void) {
    (this.#listeners[event] ??= []).push(listener);
  }

  removeEventListener(event: string, listener: (event: any) => void) {
    this.#listeners[event] = (this.#listeners[event] ?? []).filter(
      (other) => other != listener,
    );
  }

  send(payload: string) {
    this.durableObject.webSocketMessage!(this.server as any, payload);
  }

  receive(payload: string) {
    (this.#listeners.message ?? []).forEach((listener) =>
      listener({data: payload}),
    );
  }

  close() {
    if (this.readyState != this.CLOSED) {
      this.readyState = this.CLOSED;
      this.server.close();
      this.durableObject.webSocketClose!(this.server as any, 1000, '', true);
      this.removeSocket();
      (this.#listeners.close ?? []).forEach((listener) => listener({}));
    }
  }
}

const createState = () => {
  const sockets: [MockServerSocket, Id[]][] = [];
  return {
    sockets,
    // As in the Workers runtime, a tag that is repeated is only kept once.
    acceptWebSocket: (socket: MockServerSocket, tags: Id[]) =>
      sockets.push([socket, [...new Set(tags)]]),
    getWebSockets: (tag?: Id) =>
      sockets
        .filter(([, tags]) => tag == null || tags.includes(tag))
        .map(([socket]) => socket),
    getTags: (socket: MockServerSocket) =>
      sockets.find(([other]) => other == socket)?.[1] ?? [],
    blockConcurrencyWhile: async (action: () => Promise<void>) =>
      await action(),
  };
};

let nextKey = 0;
let cleanups: (() => Promise<unknown> | unknown)[];
const originalResponse = globalThis.Response;

beforeEach(() => {
  reset();
  cleanups = [];
  (globalThis as any).Response = class {
    status: number;
    body: any;
    constructor(body: any, {status}: {status: number}) {
      this.body = body;
      this.status = status;
    }
  };
  (globalThis as any).WebSocketPair = class {
    constructor() {
      return {0: {}, 1: new MockServerSocket()};
    }
  };
});

afterEach(async () => {
  for (const cleanup of cleanups.reverse()) {
    await cleanup();
  }
  globalThis.Response = originalResponse;
  delete (globalThis as any).WebSocketPair;
});

const createDurableObject = async <DurableObject extends WsServerDurableObject>(
  DurableObjectClass: new (ctx: any, env: any) => DurableObject,
  state = createState(),
): Promise<[DurableObject, ReturnType<typeof createState>]> => {
  const durableObject = new DurableObjectClass(state, {});
  await pause();
  return [durableObject, state];
};

const connect = async (
  durableObject: WsServerDurableObject,
  state: ReturnType<typeof createState>,
  url: string,
  key: string | null = 'key' + nextKey++,
  upgrade: string | null = 'websocket',
): Promise<[status: number, socket?: MockClientSocket]> => {
  const request = {
    url,
    headers: {
      get: (name: string) =>
        name == 'upgrade' ? upgrade : name == 'sec-websocket-key' ? key : null,
    },
  };
  const response = await durableObject.fetch!(request as any);
  if (response.status != 101) {
    return [response.status];
  }
  const [server] = state.sockets.at(-1)!;
  const client = new MockClientSocket(durableObject, server, () =>
    state.sockets.splice(
      state.sockets.findIndex(([other]) => other == server),
      1,
    ),
  );
  server.peer = client;
  cleanups.push(() => client.close());
  return [101, client];
};

const openClient = async (
  durableObject: WsServerDurableObject,
  state: ReturnType<typeof createState>,
  url: string,
  store: MergeableStore = createMergeableStore(undefined, getNow),
): Promise<[MergeableStore, Synchronizer]> => {
  const [, socket] = await connect(durableObject, state, url);
  const synchronizer = await createWsSynchronizer(store, socket as any, 1);
  cleanups.push(() => synchronizer.destroy());
  const server = state.sockets.find(([other]) => other.peer == socket)![0];
  server.queue.forEach((payload) => socket!.receive(payload));
  await synchronizer.startSync();
  await pause();
  return [store, synchronizer];
};

const getRole = (request: {url: string}) =>
  new URL(request.url).searchParams.get('role');

const ROLES: {[role: string]: ClientAccess} = {
  staff: {context: {role: 'staff'}},
  customer: {context: {role: 'customer'}},
  viewer: {readOnly: true},
};

class RelayDurableObject extends WsServerDurableObject {}

class HubDurableObject extends WsServerDurableObject {
  errors: string[] = [];

  onIgnoredError(error: any) {
    this.errors.push(error.message);
  }

  authorize(_pathId: Id, request: any) {
    if (getRole(request) == 'broken') {
      throw new Error('broken');
    }
    return ROLES[getRole(request) ?? ''];
  }

  canWriteCell(
    _pathId: Id,
    tableId: Id,
    _rowId: Id,
    _cellId: Id,
    _cell: any,
    context: any,
  ) {
    return context?.role == 'staff' || tableId == 'orders';
  }

  canWriteValue(_pathId: Id, valueId: Id, _value: any, context: any) {
    return context?.role == 'staff' || valueId == 'lastVisit';
  }
}

class AsyncHubDurableObject extends WsServerDurableObject {
  async authorize(_pathId: Id, request: any) {
    await pause(10);
    return ROLES[getRole(request) ?? ''];
  }
}

const URL_BASE = 'https://example.com/shop';

test('relays between clients without authorization', async () => {
  const [durableObject, state] = await createDurableObject(RelayDurableObject);
  const [store1] = await openClient(durableObject, state, URL_BASE);
  const [store2] = await openClient(durableObject, state, URL_BASE);
  store1.setCell('pets', 'fido', 'species', 'dog');
  await pause();
  expect(store2.getTables()).toEqual({pets: {fido: {species: 'dog'}}});
  expect(durableObject.getClientIds()).toEqual(['key0', 'key1']);
});

describe('authorize', () => {
  test('refused clients receive a 403', async () => {
    const [durableObject, state] = await createDurableObject(HubDurableObject);
    expect(await connect(durableObject, state, URL_BASE)).toEqual([403]);
    expect(
      await connect(durableObject, state, URL_BASE + '?role=broken'),
    ).toEqual([403]);
    expect(durableObject.errors).toEqual([
      'tinybase:17:shop',
      'broken',
      'tinybase:17:shop',
    ]);
    expect(state.sockets).toEqual([]);
  });

  test('asynchronous authorization', async () => {
    const [durableObject, state] = await createDurableObject(
      AsyncHubDurableObject,
    );
    const [store1] = await openClient(
      durableObject,
      state,
      URL_BASE + '?role=staff',
    );
    const [store2] = await openClient(
      durableObject,
      state,
      URL_BASE + '?role=staff',
    );
    store1.setCell('pets', 'fido', 'species', 'dog');
    await pause();
    expect(store2.getTables()).toEqual({pets: {fido: {species: 'dog'}}});
  });

  test('read-only clients can read but not write', async () => {
    const [durableObject, state] = await createDurableObject(HubDurableObject);
    const [staffStore] = await openClient(
      durableObject,
      state,
      URL_BASE + '?role=staff',
    );
    staffStore.setCell('pets', 'fido', 'species', 'dog');
    const [viewerStore] = await openClient(
      durableObject,
      state,
      URL_BASE + '?role=viewer',
    );
    expect(viewerStore.getTables()).toEqual({pets: {fido: {species: 'dog'}}});

    viewerStore.setCell('pets', 'fido', 'species', 'cat');
    await pause();
    expect(staffStore.getTables()).toEqual({pets: {fido: {species: 'dog'}}});
    expect(viewerStore.getTables()).toEqual({pets: {fido: {species: 'dog'}}});
  });
});

describe('canWriteCell and canWriteValue', () => {
  test('only permitted cells and values are merged and relayed', async () => {
    const [durableObject, state] = await createDurableObject(HubDurableObject);
    const [staffStore] = await openClient(
      durableObject,
      state,
      URL_BASE + '?role=staff',
    );
    staffStore.setCell('pets', 'fido', 'price', 5).setValue('open', true);
    const [customerStore] = await openClient(
      durableObject,
      state,
      URL_BASE + '?role=customer',
    );

    customerStore.transaction(() =>
      customerStore
        .setCell('pets', 'fido', 'price', 1)
        .setCell('orders', 'order1', 'pet', 'fido')
        .setValue('open', false)
        .setValue('lastVisit', 'today'),
    );
    await pause();

    const expected = [
      {pets: {fido: {price: 5}}, orders: {order1: {pet: 'fido'}}},
      {open: true, lastVisit: 'today'},
    ];
    expect(staffStore.getContent()).toEqual(expected);
    expect(customerStore.getContent()).toEqual(expected);
  });

  test('refused writes change nothing for other clients', async () => {
    const [durableObject, state] = await createDurableObject(HubDurableObject);
    const [staffStore] = await openClient(
      durableObject,
      state,
      URL_BASE + '?role=staff',
    );
    staffStore.setCell('pets', 'fido', 'price', 5);
    const customerStore = createMergeableStore(
      'ahead',
      () => getNow() + 10_000,
    );
    await openClient(
      durableObject,
      state,
      URL_BASE + '?role=customer',
      customerStore,
    );
    const staffBefore = staffStore.getMergeableContent();

    customerStore.transaction(() =>
      customerStore
        .setCell('pets', 'fido', 'price', 1)
        .setCell('pets', 'felix', 'price', 2)
        .setValue('open', false),
    );
    await pause();
    expect(staffStore.getMergeableContent()).toEqual(staffBefore);
    expect(customerStore.getContent()).toEqual([
      {pets: {fido: {price: 5}}},
      {},
    ]);

    // These stamps are earlier than those the customer now holds.
    staffStore.setCell('pets', 'fido', 'price', 6).setValue('open', true);
    await pause();
    expect(customerStore.getContent()).toEqual([
      {pets: {fido: {price: 6}}},
      {open: true},
    ]);
  });

  test('access survives hibernation', async () => {
    const [durableObject, state] = await createDurableObject(HubDurableObject);
    const [staffStore] = await openClient(
      durableObject,
      state,
      URL_BASE + '?role=staff',
    );
    staffStore.setCell('pets', 'fido', 'price', 5);
    const [customerStore] = await openClient(
      durableObject,
      state,
      URL_BASE + '?role=customer',
    );

    // A new instance wakes with the same hibernated WebSockets, and its
    // in-memory MergeableStore fetches the data back from a client.
    const wokenDurableObject = new HubDurableObject(state as any, {});
    state.sockets.forEach(([server]) => {
      (server.peer as any).durableObject = wokenDurableObject;
    });
    await pause();

    customerStore.setCell('pets', 'fido', 'price', 1);
    await pause();
    expect(customerStore.getTables()).toEqual({pets: {fido: {price: 5}}});
    expect(staffStore.getTables()).toEqual({pets: {fido: {price: 5}}});
  });
});

test.each([
  ['relay', RelayDurableObject],
  ['hub', HubDurableObject],
])(
  'what wakes a hibernated Durable Object is not lost, %s',
  async (_, DurableObjectClass) => {
    class PersistedDurableObject extends DurableObjectClass {
      createPersister() {
        return createCustomPersister(
          createMergeableStore('server', getNow),
          async () => undefined,
          async () => {},
          () => 0,
          () => {},
          undefined,
          2,
        ) as Persister<Persists.MergeableStoreOnly>;
      }
    }
    const [durableObject, state] = await createDurableObject(
      PersistedDurableObject,
    );
    await connect(durableObject, state, URL_BASE + '?role=staff');

    // The message that wakes it is delivered as soon as it is unblocked, and
    // its client has gone before it can be asked for its changes again.
    let unblocked: Promise<void> | undefined;
    const wokenDurableObject = new PersistedDurableObject(
      {
        ...state,
        blockConcurrencyWhile: (action: () => Promise<void>) =>
          (unblocked = action()),
      } as any,
      {},
    );
    await unblocked;
    const [socket] = state.sockets[0];
    wokenDurableObject.webSocketMessage!(
      socket as any,
      '\n["~change00000",3,[[{},""],[{"open":[true,"' +
        createMergeableStore('client', getNow)
          .setValue('open', true)
          .getMergeableContent()[1][0].open[1] +
        '"]},""],1]]',
    );
    socket.peer!.close();
    await pause();
    expect(wokenDurableObject.getPersister()!.getStore().getValues()).toEqual({
      open: true,
    });
  },
);

test('clients cannot reach each other directly', async () => {
  const [durableObject, state] = await createDurableObject(HubDurableObject);
  const [store1] = await openClient(
    durableObject,
    state,
    URL_BASE + '?role=staff',
  );
  const received: string[] = [];
  const [, socket] = await connect(
    durableObject,
    state,
    URL_BASE + '?role=staff',
  );
  socket!.addEventListener('message', ({data}) => received.push(data));
  await pause();
  received.length = 0;
  state.sockets[1][0].peer!.send('key0\n["r1",1,""]');
  await pause();
  expect(received).toEqual([]);
  expect(store1.getTables()).toEqual({});
});

describe.each([
  ['relay', RelayDurableObject],
  ['hub', HubDurableObject],
])('a client that is being closed, %s', (_, DurableObjectClass) => {
  const url = URL_BASE + '?role=staff';

  test.each([0, 1, 2])(
    'does not stop changes reaching the others, client %d',
    async (closing) => {
      const [durableObject, state] =
        await createDurableObject(DurableObjectClass);
      const stores: MergeableStore[] = [];
      for (let client = 0; client < 3; client++) {
        stores.push((await openClient(durableObject, state, url))[0]);
      }
      const [closingStore] = stores.splice(closing, 1);
      state.sockets[closing][0].close();

      stores[0].setValue('open', true);
      await pause();
      stores[1].setValue('employees', 2);
      await pause();
      stores.forEach((store) =>
        expect(store.getValues()).toEqual({open: true, employees: 2}),
      );
      expect(closingStore.getValues()).toEqual({});
    },
  );

  test('includes one that sent something invalid', async () => {
    const [durableObject, state] =
      await createDurableObject(DurableObjectClass);
    const [store1] = await openClient(durableObject, state, url);
    const [, invalidSocket] = await connect(durableObject, state, url);
    const [store3] = await openClient(durableObject, state, url);
    invalidSocket!.send('\n["r1",99,""]');
    expect(state.sockets[1][0].readyState).toEqual(2);

    store1.setValue('open', true);
    await pause();
    store3.setValue('employees', 2);
    await pause();
    expect(store1.getValues()).toEqual({open: true, employees: 2});
    expect(store3.getValues()).toEqual({open: true, employees: 2});
  });

  test('keeps its id, and is on its path, until it answers', async () => {
    const calls: [Id, number][] = [];
    const [durableObject, state] = await createDurableObject(
      class extends DurableObjectClass {
        onPathId(pathId: Id, addedOrRemoved: number) {
          calls.push([pathId, addedOrRemoved]);
        }
      },
    );
    const [, socket1] = await connect(durableObject, state, url, 'same');
    const [, socket2] = await connect(durableObject, state, url);
    state.sockets[0][0].close();
    expect(await connect(durableObject, state, url, 'same')).toEqual([403]);

    socket2!.close();
    expect(calls).toEqual([['shop', 1]]);
    socket1!.close();
    expect(calls).toEqual([
      ['shop', 1],
      ['shop', -1],
    ]);
    expect((await connect(durableObject, state, url, 'same'))[0]).toBe(101);
  });
});

test('a client that is being closed can write nothing', async () => {
  const [durableObject, state] = await createDurableObject(HubDurableObject);
  const url = URL_BASE + '?role=staff';
  const [staffStore] = await openClient(durableObject, state, url);
  const [closingStore] = await openClient(durableObject, state, url);
  state.sockets[1][0].close();

  closingStore.setValue('open', true);
  await pause();
  expect(staffStore.getValues()).toEqual({});
  const [otherStore] = await openClient(durableObject, state, url);
  expect(otherStore.getValues()).toEqual({});
});

test.each([RelayDurableObject, HubDurableObject])(
  'a client that cannot be sent to does not stop the others',
  async (DurableObjectClass) => {
    const errors: string[] = [];
    const [durableObject, state] = await createDurableObject(
      class extends DurableObjectClass {
        onIgnoredError(error: any) {
          errors.push(error.message);
        }
      },
    );
    const url = URL_BASE + '?role=staff';
    const [store1] = await openClient(durableObject, state, url);
    await connect(durableObject, state, url);
    const [store3] = await openClient(durableObject, state, url);
    state.sockets[1][0].send = () => {
      throw new Error('broken');
    };

    store1.setValue('open', true);
    await pause();
    store3.setValue('employees', 2);
    await pause();
    expect(store1.getValues()).toEqual({open: true, employees: 2});
    expect(store3.getValues()).toEqual({open: true, employees: 2});
    expect(new Set(errors)).toEqual(new Set(['broken']));
  },
);

describe('getClientAccess', () => {
  test('is as each client was authorized', async () => {
    const [durableObject, state] = await createDurableObject(HubDurableObject);
    for (const role of ['staff', 'viewer']) {
      await connect(durableObject, state, URL_BASE + '?role=' + role, role);
    }
    expect(durableObject.getClientAccess('staff')).toEqual(ROLES.staff);
    expect(durableObject.getClientAccess('viewer')).toEqual(ROLES.viewer);
    expect(durableObject.getClientAccess('customer')).toBeUndefined();
    expect(durableObject.getClientAccess('shop')).toBeUndefined();

    const wokenDurableObject = new HubDurableObject(state as any, {});
    expect(wokenDurableObject.getClientAccess('staff')).toEqual(ROLES.staff);

    state.sockets[0][0].close();
    expect(durableObject.getClientAccess('staff')).toBeUndefined();
    expect(durableObject.getClientAccess('viewer')).toEqual(ROLES.viewer);
  });

  test('is unrestricted if clients are not authorized', async () => {
    const [durableObject, state] =
      await createDurableObject(RelayDurableObject);
    await connect(durableObject, state, URL_BASE, 'client');
    expect(durableObject.getClientAccess('client')).toEqual({});
    expect(durableObject.getClientAccess('other')).toBeUndefined();
    expect(durableObject.getClientAccess('shop')).toBeUndefined();

    // A subclass that does not authorize clients can use this for itself.
    state.sockets[0][0].serializeAttachment({mine: true});
    expect(durableObject.getClientAccess('client')).toEqual({});
  });

  test('does not affect what a client can do if it is overridden', async () => {
    const [durableObject, state] = await createDurableObject(
      class extends HubDurableObject {
        getClientAccess() {
          return ROLES.staff;
        }
      },
    );
    const [staffStore] = await openClient(
      durableObject,
      state,
      URL_BASE + '?role=staff',
    );
    const [viewerStore] = await openClient(
      durableObject,
      state,
      URL_BASE + '?role=viewer',
    );
    viewerStore.setValue('open', true);
    await pause();
    expect(staffStore.getValues()).toEqual({});
  });
});

describe.each([
  ['relay', RelayDurableObject],
  ['hub', HubDurableObject],
])('closeClient, %s', (_, DurableObjectClass) => {
  const url = URL_BASE + '?role=staff';

  test('closes only that client', async () => {
    const [durableObject, state] =
      await createDurableObject(DurableObjectClass);
    for (const key of ['client1', 'client2', 'client3']) {
      await connect(durableObject, state, url, key);
    }
    durableObject.closeClient('client1');
    durableObject.closeClient('client2', 4001, 'Logged out');
    expect(state.sockets.map(([{closed}]) => closed)).toEqual([
      [undefined, undefined],
      [4001, 'Logged out'],
      undefined,
    ]);

    durableObject.closeClient('client2', 4002);
    durableObject.closeClient('client4');
    durableObject.closeClient('shop');
    expect(state.sockets.map(([{closed}]) => closed)).toEqual([
      [undefined, undefined],
      [4001, 'Logged out'],
      undefined,
    ]);
  });

  test('closes a client once woken', async () => {
    const [, state] = await (async () => {
      const [durableObject, state] =
        await createDurableObject(DurableObjectClass);
      await connect(durableObject, state, url, 'client');
      return [durableObject, state] as const;
    })();
    const wokenDurableObject = new DurableObjectClass(state as any, {});
    wokenDurableObject.closeClient('client', 4001);
    expect(state.sockets[0][0].closed).toEqual([4001, undefined]);
  });

  test('leaves the client able to send nothing more', async () => {
    const [durableObject, state] =
      await createDurableObject(DurableObjectClass);
    const [store1] = await openClient(durableObject, state, url);
    const [closedStore] = await openClient(durableObject, state, url);
    const [store3] = await openClient(durableObject, state, url);
    const messages: Id[] = [];
    durableObject.onMessage = (fromClientId) => messages.push(fromClientId);
    const [store1Id, closedId] = durableObject.getClientIds();

    closedStore.setValue('employees', 2);
    await pause();
    expect(messages).toContain(closedId);

    messages.length = 0;
    durableObject.closeClient(closedId);
    closedStore.setValue('employees', 3);
    await pause();
    expect(messages).not.toContain(closedId);

    store1.setValue('open', true);
    await pause();
    expect(messages).toContain(store1Id);
    [store1, store3].forEach((store) =>
      expect(store.getValues()).toEqual({open: true, employees: 2}),
    );
    const [store4] = await openClient(durableObject, state, url);
    expect(store4.getValues()).toEqual({open: true, employees: 2});
  });
});

test('clients can be closed by the context they were given', async () => {
  const [durableObject, state] = await createDurableObject(
    class extends HubDurableObject {
      closeRole(role: string) {
        this.getClientIds().forEach((clientId) =>
          this.getClientAccess(clientId)?.context?.role == role
            ? this.closeClient(clientId, 4001, role)
            : 0,
        );
      }
    },
  );
  for (const role of ['customer', 'staff', 'viewer', 'customer']) {
    await connect(durableObject, state, URL_BASE + '?role=' + role);
  }
  durableObject.closeRole('customer');
  expect(state.sockets.map(([{closed}]) => closed)).toEqual([
    [4001, 'customer'],
    undefined,
    undefined,
    [4001, 'customer'],
  ]);
});

describe('getPersister', () => {
  const createTestPersister = (
    saved: any[] = [],
  ): Persister<Persists.MergeableStoreOnly> =>
    createCustomPersister(
      createMergeableStore('server', getNow),
      async () => saved.at(-1),
      async (getContent) => {
        saved.push(getContent());
      },
      () => 0,
      () => {},
      undefined,
      2,
    );

  test('is undefined if there is no persister', async () => {
    const [durableObject] = await createDurableObject(RelayDurableObject);
    expect(durableObject.getPersister()).toBeUndefined();
  });

  test.each([
    ['relay', RelayDurableObject, false],
    ['relay, asynchronous', RelayDurableObject, true],
    ['hub', HubDurableObject, false],
    ['hub, asynchronous', HubDurableObject, true],
  ])('is the one created, %s', async (_, DurableObjectClass, isAsync) => {
    const saved: any[] = [];
    const persister = createTestPersister(saved);
    const [durableObject, state] = await createDurableObject(
      class extends DurableObjectClass {
        createPersister(): any {
          return isAsync
            ? pause(1).then(() => persister)
            : (persister as Persister<Persists.MergeableStoreOnly>);
        }

        // Such a field is only initialized once the Durable Object has been
        // constructed, and so cannot be used to keep hold of the persister.
        field?: string = undefined;
      },
    );
    await pause();
    expect(durableObject.getPersister()).toBe(persister);

    const url = URL_BASE + '?role=staff';
    const [store1] = await openClient(durableObject, state, url);
    const [store2] = await openClient(durableObject, state, url);
    store1.setValue('open', true);
    await pause();
    const store = durableObject.getPersister()!.getStore();
    expect(store.getValues()).toEqual({open: true});

    store.setValue('employees', 2);
    await pause();
    [store1, store2].forEach((clientStore) =>
      expect(clientStore.getValues()).toEqual({open: true, employees: 2}),
    );
    expect(saved.at(-1)[1][0].employees[0]).toEqual(2);
  });

  test('is for the in-memory store if there is no other', async () => {
    const [durableObject, state] = await createDurableObject(HubDurableObject);
    // That store uses the real time, and so this one must too.
    const [staffStore] = await openClient(
      durableObject,
      state,
      URL_BASE + '?role=staff',
      createMergeableStore(),
    );
    const store = durableObject.getPersister()!.getStore();
    staffStore.setValue('open', true);
    await pause();
    expect(store.getValues()).toEqual({open: true});

    store.setValue('open', false);
    await pause();
    expect(staffStore.getValues()).toEqual({open: false});
  });

  test('is already there if loading fails', async () => {
    const persister = createCustomPersister(
      createMergeableStore('server', getNow),
      async () => {
        throw new Error('broken');
      },
      async () => {},
      () => 0,
      () => {},
      (error) => durableObjects[0]?.onIgnoredError(error),
      2,
    ) as Persister<Persists.MergeableStoreOnly>;
    const durableObjects: WsServerDurableObject[] = [];
    const errors: any[] = [];
    await createDurableObject(
      class extends RelayDurableObject {
        createPersister() {
          durableObjects.push(this);
          return persister;
        }

        onIgnoredError(error: any) {
          errors.push([error.message, this.getPersister()]);
        }
      },
    );
    expect(errors).toEqual([['broken', persister]]);
  });

  test('does not affect the server if it is overridden', async () => {
    const [durableObject, state] = await createDurableObject(
      class extends HubDurableObject {
        getPersister() {
          return undefined;
        }
      },
    );
    const url = URL_BASE + '?role=staff';
    const [store1] = await openClient(durableObject, state, url);
    const [store2] = await openClient(durableObject, state, url);
    store1.setValue('open', true);
    await pause();
    expect(store2.getValues()).toEqual({open: true});
  });
});

describe('client ids', () => {
  test.each([RelayDurableObject, HubDurableObject])(
    'unusable client ids are refused',
    async (DurableObjectClass) => {
      const [durableObject, state] =
        await createDurableObject(DurableObjectClass);
      const url = URL_BASE + '?role=staff';
      for (const key of ['S', 'M', '', 'a\nb']) {
        expect(await connect(durableObject, state, url, key)).toEqual([403]);
      }
      expect(state.sockets).toEqual([]);
    },
  );

  test.each([RelayDurableObject, HubDurableObject])(
    'a client id already in use is refused',
    async (DurableObjectClass) => {
      const [durableObject, state] =
        await createDurableObject(DurableObjectClass);
      const url = URL_BASE + '?role=staff';
      expect((await connect(durableObject, state, url, 'same'))[0]).toBe(101);
      expect(await connect(durableObject, state, url, 'same')).toEqual([403]);
      expect(durableObject.getClientIds()).toEqual(['same']);

      state.sockets[0][0].peer!.close();
      expect((await connect(durableObject, state, url, 'same'))[0]).toBe(101);
    },
  );

  test.each([RelayDurableObject, HubDurableObject])(
    'a client id that is also that of its path is refused',
    async (DurableObjectClass) => {
      const [durableObject, state] =
        await createDurableObject(DurableObjectClass);
      const url = URL_BASE + '?role=customer';
      expect(await connect(durableObject, state, url, 'shop')).toEqual([403]);
      expect(state.sockets).toEqual([]);

      expect((await connect(durableObject, state, url, 'mall'))[0]).toBe(101);
      expect(durableObject.getPathId()).toEqual('shop');
    },
  );

  // A Durable Object can be sent requests with more than one path.
  test.each([false, true])(
    'a client whose id is that of another path, closing: %s',
    async (closing) => {
      const [durableObject, state] =
        await createDurableObject(HubDurableObject);
      const [, socket] = await connect(
        durableObject,
        state,
        URL_BASE + '?role=customer',
        'mall',
      );
      const customerStore = createMergeableStore(undefined, getNow);
      const synchronizer = await createWsSynchronizer(
        customerStore,
        socket as any,
        1,
      );
      cleanups.push(() => synchronizer.destroy());
      await synchronizer.startSync();
      const [staffStore] = await openClient(
        durableObject,
        state,
        'https://example.com/mall?role=staff',
      );
      const received: string[] = [];
      state.sockets[1][0].peer!.addEventListener('message', ({data}) =>
        received.push(data),
      );
      if (closing) {
        state.sockets[0][0].close();
      }

      customerStore.setCell('pets', 'fido', 'price', 1);
      await synchronizer.load();
      await pause();
      expect(staffStore.getTables()).toEqual({});
      expect(received).toEqual([]);
    },
  );

  test('requests that are not WebSocket upgrades are turned away', async () => {
    const [durableObject, state] = await createDurableObject(HubDurableObject);
    const url = URL_BASE + '?role=staff';
    expect(await connect(durableObject, state, url, 'key', null)).toEqual([
      426,
    ]);
    expect(await connect(durableObject, state, url, null)).toEqual([426]);
    expect(state.sockets).toEqual([]);
  });

  test('a client is never taken for the server, whatever its id', async () => {
    const [durableObject, state] = await createDurableObject(HubDurableObject);
    const [staffStore] = await openClient(
      durableObject,
      state,
      URL_BASE + '?role=staff',
    );

    // Even were a read-only client somehow to hold the server's own id, what
    // it sends is filtered like anything else from a client.
    const impostor = new MockServerSocket();
    impostor.serializeAttachment({readOnly: true});
    state.acceptWebSocket(impostor, ['S', 'shop']);
    durableObject.webSocketMessage!(
      impostor as any,
      '\n["~impostor000",3,[[{}],[{"open":[true,"' + 'Nn1JUF-----7JQY8"]}],1]]',
    );
    await pause();
    expect(staffStore.getValues()).toEqual({});
  });

  test('a client without recorded access can write nothing', async () => {
    const [durableObject, state] = await createDurableObject(HubDurableObject);
    const [staffStore] = await openClient(
      durableObject,
      state,
      URL_BASE + '?role=staff',
    );
    const [otherStore] = await openClient(
      durableObject,
      state,
      URL_BASE + '?role=staff',
    );
    state.sockets[1][0].attachment = undefined;

    otherStore.setValue('open', true);
    await pause();
    expect(staffStore.getValues()).toEqual({});
  });
});
