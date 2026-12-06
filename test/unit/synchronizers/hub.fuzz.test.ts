import {EventEmitter} from 'events';
import type {Id, MergeableChanges, MergeableStore} from 'tinybase';
import {createMergeableStore} from 'tinybase';
import {createCustomPersister} from 'tinybase/persisters';
import type {Synchronizer} from 'tinybase/synchronizers';
import {createWsSynchronizer} from 'tinybase/synchronizers/synchronizer-ws-client';
import {createWsServer} from 'tinybase/synchronizers/synchronizer-ws-server';
import {afterEach, beforeEach, expect, test, vi} from 'vitest';
import type {Random, Trace} from '../common/fuzz.ts';
import {check, code, expectSame, forEachSeed} from '../common/fuzz.ts';

const RUNS = 20;
const STEPS = 60;
// A longer hunt needs longer than a test is otherwise allowed.
const TIMEOUT = 20000 + Number(process.env.FUZZ_RUNS ?? 0) * 1000;
const REQUEST_TIMEOUT_SECONDS = 0.5;
const MAX_PACKETS_IN_ROUND = 1000;
const MAX_ROUNDS_TO_SETTLE = 20;
const TICK = 50;
const QUIET_MS = REQUEST_TIMEOUT_SECONDS * 2000 + 100;
const MAX_TICKS_TO_SETTLE = 2000;
const START_TIME = Date.UTC(2026, 0, 1);

const SERVER_CLOCK_OFFSET = 30000;
const CLIENTS: readonly (readonly [Id, 'staff' | 'customer', number])[] = [
  ['alice', 'staff', 0],
  ['bob', 'staff', 60000],
  ['carol', 'customer', -90000],
  ['dave', 'customer', 120000],
];

const TABLE_IDS = ['pets', 'orders'];
const ROW_IDS = ['fido', 'felix', 'cujo'];
const CELL_IDS = ['species', 'price', 'tags'];
const VALUE_IDS = ['open', 'employees'];
const THINGS = ['dog', 'cat', 1, 2, true, false, null, ['a', 'b'], {legs: 4}];

const canWrite = (role: string, tableId?: Id): boolean =>
  role == 'staff' || tableId == 'orders';

type Packet = [connection: number, toServer: boolean, payload: string];

type Client = {
  readonly clientId: Id;
  readonly role: string;
  readonly store: MergeableStore;
  readonly socket: ReturnType<typeof createClientSocket>;
  synchronizer?: Synchronizer;
  connection?: number;
};

const createClientSocket = (send: (payload: string) => void) => {
  const listeners: {[event: string]: ((event: any) => void)[]} = {};
  const socket = {
    OPEN: 1,
    CLOSED: 3,
    readyState: 1,
    bufferedAmount: 0,
    addEventListener: (event: string, listener: (event: any) => void) =>
      (listeners[event] ??= []).push(listener),
    removeEventListener: (event: string, listener: (event: any) => void) =>
      (listeners[event] = (listeners[event] ?? []).filter(
        (otherListener) => otherListener != listener,
      )),
    send: (payload: string) => (socket.readyState == 1 ? send(payload) : 0),
    close: () => {},
    dispatch: (event: string, arg: any = {}) =>
      [...(listeners[event] ?? [])].forEach((listener) => listener(arg)),
  };
  return socket;
};

const getWrite = (random: Random): [method: string, ...args: unknown[]] => {
  const tableId = random.pick(TABLE_IDS);
  const rowId = random.pick(ROW_IDS);
  const cellId = random.pick(CELL_IDS);
  const valueId = random.pick(VALUE_IDS);
  const getRow = () =>
    Object.fromEntries(
      random
        .shuffle(CELL_IDS)
        .slice(0, 1 + random.int(CELL_IDS.length))
        .map((cellId) => [cellId, random.pick(THINGS)]),
    );
  return random.weighted<() => [method: string, ...args: unknown[]]>([
    [8, () => ['setCell', tableId, rowId, cellId, random.pick(THINGS)]],
    [3, () => ['setRow', tableId, rowId, getRow()]],
    [2, () => ['setPartialRow', tableId, rowId, getRow()]],
    [3, () => ['delCell', tableId, rowId, cellId]],
    [2, () => ['delRow', tableId, rowId]],
    [1, () => ['delTable', tableId]],
    [3, () => ['setValue', valueId, random.pick(THINGS)]],
    [1, () => ['delValue', valueId]],
  ])();
};

// The part of a client's changes that it was allowed to make.
const getPermitted = (
  [[tables, ...tablesHlc], [values, ...valuesHlc]]: MergeableChanges,
  role: string,
): MergeableChanges =>
  [
    [
      Object.fromEntries(
        Object.entries(tables).filter(([tableId]) => canWrite(role, tableId)),
      ),
      ...tablesHlc,
    ],
    [canWrite(role) ? values : {}, ...valuesHlc],
    1,
  ] as any;

const fuzz = async (random: Random, trace: Trace): Promise<void> => {
  vi.setSystemTime(START_TIME);
  const packets: Packet[] = [];
  const serverSockets = new Map<number, EventEmitter & {readyState: number}>();
  const allChanges: [string, MergeableChanges][] = [];
  const clientErrors: string[] = [];
  const serverErrors: string[] = [];
  const working = new Map<string, Promise<unknown>>();
  let nextConnection = 0;

  const work = (label: string, promise: Promise<unknown>): void => {
    working.set(label, promise);
    void promise.finally(() => working.delete(label));
  };

  const serverStore = createMergeableStore(
    'server',
    () => Date.now() + SERVER_CLOCK_OFFSET,
  );
  const serverReplica = createMergeableStore(
    'serverReplica',
    () => Date.now() + 240000,
  );
  serverStore.addDidFinishTransactionListener(() =>
    serverReplica.applyMergeableChanges(
      serverStore.getTransactionMergeableChanges(),
    ),
  );
  const webSocketServer = new EventEmitter() as any;
  webSocketServer.close = (callback: () => void) => callback();
  const wsServer = createWsServer(webSocketServer, {
    authorize: (_pathId, request) => ({
      context: {
        role: new URL(request.url as string, 'http://h').searchParams.get('as'),
      },
    }),
    canWriteCell: (_pathId, tableId, _rowId, _cellId, _cell, context) =>
      canWrite(context?.role, tableId),
    canWriteValue: (_pathId, _valueId, _value, context) =>
      canWrite(context?.role),
    createPersisterForPath: () =>
      createCustomPersister(
        serverStore,
        async () => undefined,
        async () => {},
        () => 0,
        () => {},
        undefined,
        2,
      ),
    onIgnoredError: (error) => serverErrors.push(error.message),
    requestTimeoutSeconds: REQUEST_TIMEOUT_SECONDS,
  });

  const clients: Client[] = CLIENTS.map(([clientId, role, clockOffset]) => {
    const store = createMergeableStore(
      clientId,
      () => Date.now() + clockOffset,
    );
    store.addDidFinishTransactionListener(() =>
      allChanges.push([
        role,
        structuredClone(store.getTransactionMergeableChanges()),
      ]),
    );
    const client: Client = {
      clientId,
      role,
      store,
      socket: createClientSocket((payload) =>
        packets.push([client.connection as number, true, payload]),
      ),
    };
    return client;
  });

  const connect = (client: Client): void => {
    const connection = nextConnection++;
    const serverSocket = Object.assign(new EventEmitter(), {
      OPEN: 1,
      CLOSED: 3,
      readyState: 1,
      bufferedAmount: 0,
      protocol: '',
      send: (payload: string) =>
        serverSocket.readyState == 1
          ? packets.push([connection, false, payload])
          : 0,
      close: () => disconnect(client),
    });
    serverSockets.set(connection, serverSocket);
    client.connection = connection;
    client.socket.readyState = 1;
    webSocketServer.emit('connection', serverSocket, {
      headers: {'sec-websocket-key': `${client.clientId}${connection}`},
      url: `/shop?as=${client.role}`,
    });
  };

  const disconnect = (client: Client): void => {
    const connection = client.connection;
    if (connection !== undefined) {
      client.connection = undefined;
      for (let index = packets.length - 1; index >= 0; index--) {
        if (packets[index][0] == connection) {
          packets.splice(index, 1);
        }
      }
      const serverSocket = serverSockets.get(connection);
      serverSockets.delete(connection);
      client.socket.readyState = 3;
      client.socket.dispatch('close');
      if (serverSocket) {
        serverSocket.readyState = 3;
        serverSocket.emit('close');
      }
    }
  };

  const deliver = async (count: number): Promise<void> => {
    for (let delivered = 0; delivered < count && packets.length > 0;) {
      const [connection, toServer] = random.pick(packets);
      const index = packets.findIndex(
        (packet) => packet[0] == connection && packet[1] == toServer,
      );
      const [[, , payload]] = packets.splice(index, 1);
      if (toServer) {
        serverSockets.get(connection)?.emit('message', payload);
      } else {
        clients
          .find((client) => client.connection == connection)
          ?.socket.dispatch('message', {data: payload});
      }
      delivered++;
      await vi.advanceTimersByTimeAsync(1);
    }
  };

  const pass = async (ms: number): Promise<void> => {
    for (let passed = 0; passed < ms; passed += TICK) {
      await deliver(MAX_PACKETS_IN_ROUND);
      await vi.advanceTimersByTimeAsync(Math.min(TICK, ms - passed));
    }
    await deliver(MAX_PACKETS_IN_ROUND);
  };

  const settle = async (): Promise<void> => {
    for (let quiet = 0, ticks = 0; quiet < QUIET_MS; ticks++) {
      if (ticks == MAX_TICKS_TO_SETTLE) {
        throw new Error('The network never settles');
      }
      const sent = packets.length;
      await pass(TICK);
      quiet = sent == 0 && packets.length == 0 ? quiet + TICK : 0;
    }
  };

  const complete = async (promise: Promise<unknown>): Promise<void> => {
    let completed = false;
    void promise.finally(() => (completed = true));
    for (let rounds = 0; !completed; rounds++) {
      if (rounds == MAX_ROUNDS_TO_SETTLE) {
        throw new Error('Never completes: ' + [...working.keys()].join(', '));
      }
      await settle();
    }
    await promise;
  };

  for (const client of clients) {
    trace(`${client.clientId} connects and starts synchronizing`);
    connect(client);
    const synchronizer = await createWsSynchronizer(
      client.store,
      client.socket as any,
      REQUEST_TIMEOUT_SECONDS,
      undefined,
      undefined,
      (error) => clientErrors.push(error.message),
    );
    client.synchronizer = synchronizer;
    client.socket.addEventListener('open', () =>
      work(
        `${client.clientId} loading and saving ${client.connection}`,
        synchronizer.load().then(() => synchronizer.save()),
      ),
    );
    work(`${client.clientId} starting`, synchronizer.startSync());
  }
  await complete(Promise.all(working.values()));

  const goOnline = (client: Client): void => {
    trace(`${client.clientId} reconnects, and loads and then saves`);
    connect(client);
    client.socket.dispatch('open');
  };

  for (let step = 0; step < STEPS; step++) {
    const client = random.pick(clients);
    await random.weighted<() => unknown>([
      [
        10,
        () => {
          const [method, ...args] = getWrite(random);
          trace(`${client.clientId}.${method}(${args.map(code).join(', ')});`);
          (client.store as any)[method](...structuredClone(args));
        },
      ],
      [
        6,
        () => {
          const count = 1 + random.int(6);
          trace(`the network delivers up to ${count} packets`);
          return deliver(count);
        },
      ],
      [
        1,
        () => {
          if (client.connection === undefined) {
            goOnline(client);
          } else {
            trace(`${client.clientId} disconnects`);
            disconnect(client);
          }
        },
      ],
      [
        1,
        () => {
          trace('the network settles');
          return settle();
        },
      ],
      [
        2,
        () => {
          const ms = random.pick([1, 10, 1000, 60000]);
          trace(`${ms}ms pass`);
          return pass(ms);
        },
      ],
    ])();
  }

  await settle();
  clients.filter((client) => client.connection === undefined).forEach(goOnline);
  await complete(Promise.all(working.values()));
  await settle();

  clients.forEach(({clientId, role, store}) => {
    expectSame(
      store.getContent(),
      serverStore.getContent(),
      `content of ${clientId} and the server`,
    );
    if (role == 'staff') {
      expectSame(
        store.getMergeableContent(),
        serverStore.getMergeableContent(),
        `stamps of ${clientId} and the server`,
      );
    }
  });

  expectSame(
    serverReplica.getMergeableContent(),
    serverStore.getMergeableContent(),
    'content, stamps and hashes of the server, and of its changes',
  );

  const merged = createMergeableStore('merged', () => Date.now() + 240000);
  random
    .shuffle(allChanges)
    .forEach(([role, changes]) =>
      merged.applyMergeableChanges(getPermitted(changes, role)),
    );
  expectSame(
    serverStore.getContent(),
    merged.getContent(),
    'content of the server and of every permitted change merged',
  );

  check(() =>
    expect(
      [...clientErrors, ...serverErrors].filter(
        (error) => !error.startsWith('tinybase:3:') && error != 'tinybase:5',
      ),
    ).toEqual([]),
  );

  await complete(
    Promise.all(clients.map(({synchronizer}) => synchronizer?.destroy())),
  );
  await wsServer.destroy();
};

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

test(
  'clients converge on the server, which has every permitted change',
  async () => {
    await forEachSeed(RUNS, fuzz);
  },
  TIMEOUT,
);
