import 'fake-indexeddb/auto';
import {openDB} from 'idb';
import {createMergeableStore, createStore} from 'tinybase';
import {createIndexedDbPersister} from 'tinybase/persisters/persister-indexed-db';
import {afterEach, describe, expect, test, vi} from 'vitest';
import {pause, waitFor} from '../common/other.ts';

const realIndexedDb = window.indexedDB;

const createLegacyDb = async (dbName: string) => {
  const db = await openDB(dbName, 2, {
    upgrade: (db) => {
      db.createObjectStore('t', {keyPath: 'k'});
      db.createObjectStore('v', {keyPath: 'k'});
    },
  });
  await db.put('t', {v: {fido: {species: 'dog'}}, k: 'pets'});
  await db.put('v', {v: true, k: 'open'});
  db.close();
};

test('loads a database created before mergeable support', async () => {
  const dbName = 'legacy' + Math.random();
  await createLegacyDb(dbName);

  const store = createStore();
  await createIndexedDbPersister(store, dbName).load();

  expect(store.getTables()).toEqual({pets: {fido: {species: 'dog'}}});
  expect(store.getValues()).toEqual({open: true});
});

test('upgrades an older database without losing its content', async () => {
  const dbName = 'legacy' + Math.random();
  await createLegacyDb(dbName);

  const store = createStore();
  const persister = createIndexedDbPersister(store, dbName);
  await persister.load();
  store.setCell('pets', 'felix', 'species', 'cat');
  await persister.save();

  const db = await openDB(dbName);
  expect(db.version).toBe(3);
  expect([...db.objectStoreNames]).toEqual(['m', 't', 'v']);
  expect((await db.getAll('t')).map(({k}) => k)).toEqual(['pets']);
  db.close();

  const store2 = createStore();
  await createIndexedDbPersister(store2, dbName).load();
  expect(store2.getTables()).toEqual({
    pets: {fido: {species: 'dog'}, felix: {species: 'cat'}},
  });
});

test('keeps mergeable content separate from Store content', async () => {
  const dbName = 'both' + Math.random();
  const store = createStore().setValue('species', 'dog');
  await createIndexedDbPersister(store, dbName).save();
  const mergeableStore = createMergeableStore().setValue('species', 'cat');
  await createIndexedDbPersister(mergeableStore, dbName).save();

  const store2 = createStore();
  await createIndexedDbPersister(store2, dbName).load();
  expect(store2.getValues()).toEqual({species: 'dog'});

  const mergeableStore2 = createMergeableStore();
  await createIndexedDbPersister(mergeableStore2, dbName).load();
  expect(mergeableStore2.getValues()).toEqual({species: 'cat'});
});

test('loads nothing when a database has no mergeable content', async () => {
  const dbName = 'legacy' + Math.random();
  await createLegacyDb(dbName);
  const ignoredError = vi.fn();

  const mergeableStore = createMergeableStore().setValue('species', 'cat');
  await createIndexedDbPersister(
    mergeableStore,
    dbName,
    1,
    ignoredError,
  ).load();

  expect(mergeableStore.getValues()).toEqual({species: 'cat'});
  expect(ignoredError).not.toHaveBeenCalled();
});

describe.each([
  ['Store', createStore],
  ['MergeableStore', createMergeableStore],
] as const)('%s', (_name, createStoreOrMergeableStore) => {
  test('loads initial content when nothing has been saved', async () => {
    const dbName = 'nothingSaved' + Math.random();
    const ignoredError = vi.fn();
    const store = createStoreOrMergeableStore();
    const persister = createIndexedDbPersister(
      store,
      dbName,
      0.01,
      ignoredError,
    );

    await persister.startAutoPersisting([{}, {species: 'dog'}]);
    expect(store.getValues()).toEqual({species: 'dog'});
    expect(persister.isAutoLoading()).toBe(true);
    await pause();
    expect(ignoredError).not.toHaveBeenCalled();

    const db = await openDB(dbName);
    expect(db.version).toBe(3);
    expect([...db.objectStoreNames]).toEqual(['m', 't', 'v']);
    db.close();

    const store2 = createStoreOrMergeableStore();
    await createIndexedDbPersister(store2, dbName).load();
    expect(store2.getValues()).toEqual({species: 'dog'});

    await persister.destroy();
  });

  test('autoLoads what is saved after nothing had been', async () => {
    const dbName = 'nothingSaved' + Math.random();
    const ignoredError = vi.fn();
    const store = createStoreOrMergeableStore();
    const persister = createIndexedDbPersister(
      store,
      dbName,
      0.01,
      ignoredError,
    );

    await persister.startAutoLoad();
    expect(persister.isAutoLoading()).toBe(true);
    await createIndexedDbPersister(
      createStoreOrMergeableStore().setValue('species', 'cat'),
      dbName,
    ).save();
    await waitFor(() => expect(store.getValues()).toEqual({species: 'cat'}));
    expect(ignoredError).not.toHaveBeenCalled();

    await persister.destroy();
  });
});

const createIndexedDbMock = () => {
  const modes: IDBTransactionMode[] = [];
  const requests: any[] = [];
  const transaction: any = {
    objectStore: () => ({
      delete: () => getRequest(),
      getAll: () => getRequest([]),
      getAllKeys: () => getRequest([]),
      put: () => getRequest(),
    }),
  };
  const db: any = {
    close: vi.fn(),
    createObjectStore: vi.fn(),
    objectStoreNames: {contains: () => true},
    transaction: (_names: string[], mode: IDBTransactionMode) => {
      modes.push(mode);
      return transaction;
    },
  };
  const request: any = {result: db};
  const getRequest = (result?: any) => {
    const request: any = {result};
    requests.push(request);
    queueMicrotask(() => request.onsuccess?.());
    return request;
  };
  Object.defineProperty(window, 'indexedDB', {
    configurable: true,
    value: {open: vi.fn(() => request)},
  });
  return {db, modes, request, requests, transaction};
};

type ControlledRead = {
  request: any;
  requests: any[];
  transaction: any;
};

const createControlledIndexedDbMock = () => {
  const operations: ControlledRead[] = [];
  const waiters: ((operation: ControlledRead) => void)[] = [];
  const open = vi.fn(() => {
    const requests: any[] = [];
    const transaction: any = {
      objectStore: () => ({
        getAll: () => {
          const request: any = {};
          requests.push(request);
          return request;
        },
      }),
    };
    const db: any = {
      close: vi.fn(),
      objectStoreNames: {contains: () => true},
      transaction: () => transaction,
    };
    const request: any = {result: db};
    const operation = {request, requests, transaction};
    const index = operations.push(operation) - 1;
    waiters[index]?.(operation);
    return request;
  });
  Object.defineProperty(window, 'indexedDB', {
    configurable: true,
    value: {open},
  });
  const getOperation = async (index: number): Promise<ControlledRead> =>
    operations[index] ??
    (await new Promise((resolve) => (waiters[index] = resolve)));
  const finish = async (
    operation: ControlledRead,
    content: [{[id: string]: any}, {[id: string]: any}],
  ): Promise<void> => {
    operation.request.onsuccess();
    content.forEach((obj, index) => {
      operation.requests[index].result = Object.entries(obj).map(([k, v]) => ({
        k,
        v,
      }));
      operation.requests[index].onsuccess();
    });
    await Promise.resolve();
    operation.transaction.oncomplete();
    await Promise.resolve();
    await Promise.resolve();
  };
  return {finish, getOperation, open};
};

afterEach(() => {
  Object.defineProperty(window, 'indexedDB', {
    configurable: true,
    value: realIndexedDb,
  });
  vi.useRealTimers();
  vi.restoreAllMocks();
});

test('waits for IndexedDB write transactions to complete', async () => {
  const {modes, request, transaction} = createIndexedDbMock();
  const persister = createIndexedDbPersister(
    createStore().setValue('species', 'dog'),
    'pets',
  );
  let resolved = false;
  const saving = persister.save().then(() => (resolved = true));
  await pause(0);
  request.onupgradeneeded();
  request.onsuccess();
  await pause(0);

  expect(modes).toEqual(['readwrite']);
  expect(resolved).toBe(false);

  transaction.oncomplete();
  await saving;
  expect(resolved).toBe(true);
});

test('uses readonly IndexedDB transactions when loading', async () => {
  const {modes, request, transaction} = createIndexedDbMock();
  const persister = createIndexedDbPersister(createStore(), 'pets');
  const loading = persister.load();
  await pause(0);
  request.onsuccess();
  await pause(0);
  transaction.oncomplete();
  await loading;

  expect(modes).toEqual(['readonly']);
});

test('reports IndexedDB transaction aborts', async () => {
  const {request, transaction} = createIndexedDbMock();
  const ignoredError = vi.fn();
  const persister = createIndexedDbPersister(
    createStore().setValue('species', 'dog'),
    'pets',
    1,
    ignoredError,
  );
  const saving = persister.save();
  await pause(0);
  request.onupgradeneeded();
  request.onsuccess();
  await pause(0);
  transaction.onabort();
  await saving;

  expect(ignoredError.mock.calls[0][0].message).toBe('tinybase:11');
});

test('reports failed IndexedDB opens when loading', async () => {
  const {request} = createIndexedDbMock();
  const ignoredError = vi.fn();
  const store = createStore();
  const persister = createIndexedDbPersister(store, 'pets', 1, ignoredError);
  const loading = persister.load([{}, {species: 'dog'}]);
  await pause(0);
  request.onerror();
  await loading;

  expect(ignoredError).toHaveBeenCalledOnce();
  expect(ignoredError.mock.calls[0][0].message).toBe('tinybase:12');
  expect(store.getValues()).toEqual({species: 'dog'});
});

test('reports blocked IndexedDB opens', async () => {
  const {request} = createIndexedDbMock();
  const ignoredError = vi.fn();
  const persister = createIndexedDbPersister(
    createStore(),
    'pets',
    1,
    ignoredError,
  );
  const saving = persister.save();
  await pause(0);
  request.onblocked();
  await saving;

  expect(ignoredError.mock.calls[0][0].message).toBe('tinybase:12');
});

test.each(['stopAutoLoad', 'destroy'] as const)(
  'drains IndexedDB polling on %s',
  async (stopMethod) => {
    vi.useFakeTimers();
    const {finish, getOperation, open} = createControlledIndexedDbMock();
    const ignoredError = vi.fn();
    const store = createStore();
    const persister = createIndexedDbPersister(
      store,
      'pets',
      0.01,
      ignoredError,
    );
    const content: [{[id: string]: any}, {[id: string]: any}] = [
      {},
      {species: 'dog'},
    ];
    const starting = persister.startAutoLoad();
    await finish(await getOperation(0), content);
    await finish(await getOperation(1), content);
    await starting;

    expect(store.getValue('species')).toBe('dog');
    await vi.advanceTimersByTimeAsync(10);
    const firstPoll = await getOperation(2);
    await vi.advanceTimersByTimeAsync(100);

    expect(open).toHaveBeenCalledTimes(3);
    await finish(firstPoll, content);
    await vi.advanceTimersByTimeAsync(10);
    const failedPoll = await getOperation(3);
    failedPoll.request.onerror();
    await vi.advanceTimersByTimeAsync(10);
    expect(ignoredError.mock.calls[0][0].message).toBe('tinybase:12');
    const lastPoll = await getOperation(4);
    const loads = persister.getStats().loads;
    let stopped = false;
    const stopping = persister[stopMethod]().then(() => (stopped = true));
    await Promise.resolve();
    expect(stopped).toBe(false);

    await finish(lastPoll, [{}, {species: 'cat'}]);
    await stopping;

    expect(store.getValue('species')).toBe('dog');
    expect(persister.getStats().loads).toBe(loads);
    expect(vi.getTimerCount()).toBe(0);
  },
);

test('contains IndexedDB ignored-error handler failures', async () => {
  vi.useFakeTimers();
  const {finish, getOperation} = createControlledIndexedDbMock();
  let resolveErrorReported!: () => void;
  const errorReported = new Promise<void>(
    (resolve) => (resolveErrorReported = resolve),
  );
  const ignoredError = vi.fn(() => {
    resolveErrorReported();
    throw new Error('ignored-error handler failed');
  });
  const persister = createIndexedDbPersister(
    createStore(),
    'pets',
    0.01,
    ignoredError,
  );
  const content: [{[id: string]: any}, {[id: string]: any}] = [
    {},
    {species: 'dog'},
  ];
  const starting = persister.startAutoLoad();
  await finish(await getOperation(0), content);
  await finish(await getOperation(1), content);
  await starting;

  vi.advanceTimersByTime(10);
  const failedPoll = await getOperation(2);
  failedPoll.request.onerror();
  await errorReported;
  expect(ignoredError).toHaveBeenCalledOnce();

  await persister.destroy();
});
