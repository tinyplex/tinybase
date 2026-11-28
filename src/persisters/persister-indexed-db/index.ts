import type {Id} from '../../@types/common/index.d.ts';
import type {
  MergeableContent,
  MergeableStore,
} from '../../@types/mergeable-store/index.d.ts';
import type {
  PersisterListener,
  Persists,
} from '../../@types/persisters/index.d.ts';
import type {
  IndexedDbPersister,
  createIndexedDbPersister as createIndexedDbPersisterDecl,
} from '../../@types/persisters/persister-indexed-db/index.d.ts';
import type {Content, Store, Table} from '../../@types/store/index.d.ts';
import {
  arrayEvery,
  arrayForEach,
  arrayMap,
  arrayPush,
} from '../../common/array.ts';
import {
  ERROR_INDEXED_DB_OPEN,
  ERROR_INDEXED_DB_STORE,
  errorNew,
  tryCatch,
  tryCatchIgnore,
  tryCatchSync,
  tryFinallyAsync,
} from '../../common/error.ts';
import {jsonStringWithUndefined} from '../../common/json.ts';
import {IdObj, objHas, objNew, objToArray} from '../../common/obj.ts';
import {
  WINDOW,
  promiseAll,
  promiseNew,
  startInterval,
  stopInterval,
} from '../../common/other.ts';
import {M, T, V} from '../../common/strings.ts';
import {createCustomPersister} from '../common/create.ts';

const CONTENT_OBJECT_STORE_NAMES = [T, V];
const MERGEABLE_OBJECT_STORE_NAMES = [M];
const OBJECT_STORE_NAMES = [...CONTENT_OBJECT_STORE_NAMES, M];
const VERSION = 3;
const KEY_PATH = {keyPath: 'k'};

const objectStoreMatch = async (
  objectStore: IDBObjectStore,
  obj: IdObj<any>,
): Promise<void> => {
  const actions = objToArray(obj, (v, k) =>
    execObjectStore(objectStore, 'put', {k, v}),
  );
  arrayForEach(await execObjectStore(objectStore, 'getAllKeys'), (id: Id) =>
    objHas(obj, id)
      ? 0
      : arrayPush(actions, execObjectStore(objectStore, 'delete', id)),
  );
  await promiseAll(actions);
};

const execObjectStore = async (
  objectStore: IDBObjectStore,
  func: 'getAll' | 'getAllKeys' | 'delete' | 'put',
  arg?: any,
): Promise<any> =>
  promiseNew((resolve, reject) => {
    const request = objectStore[func](arg);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(errorNew(ERROR_INDEXED_DB_STORE, func));
  });

export const createIndexedDbPersister = ((
  store: Store | MergeableStore,
  dbName: string,
  autoLoadIntervalSeconds = 1,
  onIgnoredError?: (error: any) => void,
): IndexedDbPersister => {
  const forObjectStores = async (
    objectStoreNames: string[],
    forObjectStore: (objectStore: IDBObjectStore, arg: any) => Promise<any>,
    params: any[] = [],
    create: 0 | 1 = 0,
    mode: IDBTransactionMode = 'readonly',
  ): Promise<any[] | undefined> =>
    promiseNew((resolve, reject) => {
      const request = (WINDOW ? WINDOW.indexedDB : indexedDB).open(
        dbName,
        create ? VERSION : undefined,
      );
      let blocked = 0;
      request.onupgradeneeded = () =>
        create &&
        arrayForEach(OBJECT_STORE_NAMES, (objectStoreName) =>
          tryCatchSync(() =>
            request.result.createObjectStore(objectStoreName, KEY_PATH),
          ),
        );
      request.onblocked = () => {
        blocked = 1;
        reject(errorNew(ERROR_INDEXED_DB_OPEN));
      };
      request.onsuccess = () =>
        blocked
          ? request.result.close()
          : tryCatch(
              async () => {
                request.result.onversionchange = () => request.result.close();
                // A load opens the database without a version, which never
                // creates the object stores; only a save does. So until one
                // has, there is nothing to load, rather than an error.
                if (
                  !create &&
                  !arrayEvery(objectStoreNames, (objectStoreName) =>
                    request.result.objectStoreNames.contains(objectStoreName),
                  )
                ) {
                  request.result.close();
                  return resolve(undefined);
                }
                const transaction = request.result.transaction(
                  objectStoreNames,
                  mode,
                );
                const transactionComplete = promiseNew<void>(
                  (resolve, reject) => {
                    transaction.oncomplete = () => resolve();
                    transaction.onerror = transaction.onabort = () =>
                      reject(errorNew(ERROR_INDEXED_DB_STORE));
                  },
                );
                const [result] = await promiseAll([
                  promiseAll(
                    arrayMap(objectStoreNames, (objectStoreName, index) =>
                      forObjectStore(
                        transaction.objectStore(objectStoreName),
                        params[index],
                      ),
                    ),
                  ),
                  transactionComplete,
                ]);
                request.result.close();
                resolve(result as any[]);
              },
              (error) => {
                request.result.close();
                reject(error);
              },
            );
      request.onerror = () => reject(errorNew(ERROR_INDEXED_DB_OPEN));
    });

  const getObjectStoreEntries = async (
    objectStore: IDBObjectStore,
  ): Promise<IdObj<any>> =>
    objNew(
      arrayMap(
        await execObjectStore(objectStore, 'getAll'),
        ({k, v}: {k: Id; v: Table}) => [k, v],
      ),
    );

  const getPersisted = async (): Promise<
    Content | MergeableContent | undefined
  > => {
    if (!store.isMergeable()) {
      return (await forObjectStores(
        CONTENT_OBJECT_STORE_NAMES,
        getObjectStoreEntries,
      )) as Content | undefined;
    }
    const [mergeable] = (await forObjectStores(
      MERGEABLE_OBJECT_STORE_NAMES,
      getObjectStoreEntries,
    )) ?? [{}];
    return objHas(mergeable, T)
      ? ([mergeable[T], mergeable[V]] as MergeableContent)
      : undefined;
  };

  const setPersisted = async (
    getContent: () => Content | MergeableContent,
  ): Promise<void> => {
    const content = getContent();
    await (store.isMergeable()
      ? forObjectStores(
          MERGEABLE_OBJECT_STORE_NAMES,
          (objectStore, mergeable) => objectStoreMatch(objectStore, mergeable),
          [{[T]: content[0], [V]: content[1]}],
          1,
          'readwrite',
        )
      : forObjectStores(
          CONTENT_OBJECT_STORE_NAMES,
          (objectStore, tablesOrValues) =>
            objectStoreMatch(objectStore, tablesOrValues),
          content,
          1,
          'readwrite',
        ));
  };

  const addPersisterListener = (
    listener: PersisterListener<Persists.StoreOrMergeableStore>,
  ): Promise<() => Promise<void>> =>
    getPersisted().then((content) => {
      let active = 1;
      let lastContent = jsonStringWithUndefined(content);
      let pollPromise: Promise<void> | undefined;
      const interval = startInterval(() => {
        if (active && !pollPromise) {
          const newPollPromise = tryFinallyAsync(
            () =>
              tryCatchIgnore(async () => {
                const content = await getPersisted();
                if (active) {
                  const nextContent = jsonStringWithUndefined(content);
                  if (nextContent != lastContent) {
                    lastContent = nextContent;
                    await listener(content);
                  }
                }
              }, onIgnoredError),
            () => {
              if (pollPromise == newPollPromise) {
                pollPromise = undefined;
              }
            },
          );
          pollPromise = newPollPromise;
        }
      }, autoLoadIntervalSeconds);
      return async () => {
        active = 0;
        stopInterval(interval);
        await pollPromise;
      };
    });

  const delPersisterListener = async (
    stopListening: () => Promise<void>,
  ): Promise<void> => await stopListening();

  return createCustomPersister(
    store,
    getPersisted,
    setPersisted,
    addPersisterListener,
    delPersisterListener,
    onIgnoredError,
    3, // StoreOrMergeableStore,
    {getDbName: () => dbName},
  ) as IndexedDbPersister;
}) as typeof createIndexedDbPersisterDecl;
