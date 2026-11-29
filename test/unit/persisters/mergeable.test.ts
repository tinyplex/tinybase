import type {
  Changes,
  Content,
  MergeableChanges,
  MergeableContent,
  MergeableStore,
} from 'tinybase';
import {createMergeableStore, createStore} from 'tinybase';
import type {Persister, PersisterListener} from 'tinybase/persisters';
import {createCustomPersister, Persists} from 'tinybase/persisters';
import {afterEach, beforeEach, describe, expect, test} from 'vitest';
import {getTimeFunctions, time} from '../common/mergeable.ts';
import {noop, waitFor, withServers} from '../common/other.ts';
import {MERGEABLE_VARIANTS} from './common/databases.ts';
import {
  getMockDatabases,
  mockCustomSynchronizer,
  mockDurableObjectStorage,
  mockFile,
  mockIndexedDb,
  mockLocalStorage,
  mockLocalSynchronizer,
  mockMergeableChangesListener,
  mockMergeableContentListener,
  mockMergeableNoContentListener,
  mockOpfs,
  mockSessionStorage,
} from './common/mocks.ts';
import {
  asyncNoop,
  GetLocationMethod,
  getPersistedContentWaiter,
  Persistable,
} from './common/other.ts';

const [reset, getNow, pause] = getTimeFunctions();

beforeEach(() => {
  reset();
});

describe.each(
  withServers
    ? getMockDatabases(MERGEABLE_VARIANTS)
    : [
        ['mockMergeableNoContentListener', mockMergeableNoContentListener],
        ['mockMergeableContentListener', mockMergeableContentListener],
        ['mockMergeableChangesListener', mockMergeableChangesListener],
        ['file', mockFile],
        ['opfs', mockOpfs],
        ['localStorage', mockLocalStorage],
        ['sessionStorage', mockSessionStorage],
        ['indexedDb', mockIndexedDb],
        ['durableObjectStorage', mockDurableObjectStorage],
        ['localSynchronizer', mockLocalSynchronizer],
        ['customSynchronizer', mockCustomSynchronizer],
        ...getMockDatabases(MERGEABLE_VARIANTS),
      ],
)('Persists to/from %s', (name: string, persistable: Persistable<any>) => {
  const expectPersistedContent = getPersistedContentWaiter(persistable);
  let location: string;
  let getLocationMethod: GetLocationMethod<any> | undefined;
  let store: MergeableStore;
  let persister: Persister;

  beforeEach(async () => {
    if (persistable.beforeEach != null) {
      persistable.beforeEach();
    }
    store = createMergeableStore('s1', getNow);
    location = await persistable.getLocation();
    getLocationMethod = persistable.getLocationMethod;
    persister = await persistable.getPersister(store, location);
  });

  afterEach(async () => {
    await persister.destroy();
    if (persistable.afterEach != null) {
      persistable.afterEach(location);
    }
  });

  // ---

  test('gets store', () => {
    expect(persister.getStore()).toEqual(store);
  });

  test('gets second parameter', () => {
    if (getLocationMethod) {
      expect((persister as any)[getLocationMethod[0]]()).toEqual(
        getLocationMethod[1](location),
      );
    }
  });

  test('saves', async () => {
    store.setContent([{t1: {r1: {c1: 1}}}, {v1: 1}]);
    expect(store.getMergeableContent()).toMatchSnapshot();
    await persister.save();
    expect(await persistable.get(location)).toMatchSnapshot();
    expect(persister.getStats()).toEqual({loads: 0, saves: 1});
  });

  test('autoSaves', async () => {
    store.setTables({t1: {r1: {c1: 1}}}).setValues({v1: 1});
    expect(persister.isAutoSaving()).toEqual(false);
    await persister.startAutoSave();
    expect(persister.isAutoSaving()).toEqual(true);
    expect(await persistable.get(location)).toMatchSnapshot('initial');
    expect(persister.getStats()).toEqual({loads: 0, saves: 1});

    store.setTables({t1: {r1: {c1: 1, c2: 2}}});
    await pause(persistable.autoLoadPause);
    expect(
      await expectPersistedContent(location, store.getMergeableContent()),
    ).toMatchSnapshot('setTables');
    if (persistable.getChanges) {
      expect(persistable.getChanges()).toMatchSnapshot('setTables changes');
    }
    expect(persister.getStats()).toEqual({loads: 0, saves: 2});

    store.setValues({v1: 1, v2: 2});
    await pause(persistable.autoLoadPause);
    expect(
      await expectPersistedContent(location, store.getMergeableContent()),
    ).toMatchSnapshot('setValues');
    if (persistable.getChanges) {
      expect(persistable.getChanges()).toMatchSnapshot('setValues changes');
    }
    expect(persister.getStats()).toEqual({loads: 0, saves: 3});

    store.delCell('t1', 'r1', 'c2');
    await pause(persistable.autoLoadPause);
    expect(
      await expectPersistedContent(location, store.getMergeableContent()),
    ).toMatchSnapshot('delCell');
    if (persistable.getChanges) {
      expect(persistable.getChanges()).toMatchSnapshot('delCell changes');
    }
    expect(persister.getStats()).toEqual({loads: 0, saves: 4});

    store.delValue('v2');
    await pause(persistable.autoLoadPause);
    expect(
      await expectPersistedContent(location, store.getMergeableContent()),
    ).toMatchSnapshot('delValue');
    if (persistable.getChanges) {
      expect(persistable.getChanges()).toMatchSnapshot('delValue changes');
    }
    expect(persister.getStats()).toEqual({loads: 0, saves: 5});

    await persister.stopAutoSave();
    expect(persister.isAutoSaving()).toEqual(false);
  });

  test('autoSaves merged stamps that change no content', async () => {
    store.setTables({t1: {r1: {c1: 1}}}).setValues({v1: 1});
    await persister.startAutoSave();
    await pause(persistable.autoLoadPause);
    expect(persister.getStats()).toEqual({loads: 0, saves: 1});

    const otherStore = createMergeableStore('s2', getNow);
    otherStore.setTables({t1: {r1: {c1: 1}}}).setValues({v1: 1});
    store.applyMergeableChanges(otherStore.getMergeableContent());
    await pause(persistable.autoLoadPause);
    await expectPersistedContent(location, store.getMergeableContent());
    expect(persister.getStats()).toEqual({loads: 0, saves: 2});

    otherStore.setCell('t1', 'r1', 'c2', 2).delCell('t1', 'r1', 'c2', true);
    otherStore.setValue('v2', 2).delValue('v2');
    store.applyMergeableChanges(otherStore.getMergeableContent());
    await pause(persistable.autoLoadPause);
    await expectPersistedContent(location, store.getMergeableContent());
    expect(persister.getStats()).toEqual({loads: 0, saves: 3});
    expect(store.getContent()).toEqual([{t1: {r1: {c1: 1}}}, {v1: 1}]);
  });

  test('autoSaves without race', async () => {
    if (name == 'file') {
      store.setTables({t1: {r1: {c1: 1}}});
      await persister.startAutoSave();
      expect(await persistable.get(location)).toMatchSnapshot();
      expect(persister.getStats()).toEqual({loads: 0, saves: 1});
      store.setTables({t1: {r1: {c1: 2}}});
      store.setTables({t1: {r1: {c1: 3}}});
      await pause(50);
      expect(
        await expectPersistedContent(location, store.getMergeableContent()),
      ).toMatchSnapshot();
      expect(persister.getStats()).toEqual({loads: 0, saves: 3});
    }
  });

  test('loads', async () => {
    await persistable.set(location, [
      [
        {
          t1: [
            {r1: [{c1: [1, time(0, 0), 4065945599]}, '', 1279994494]},
            '',
            1293085726,
          ],
        },
        '',
        4033596827,
      ],
      [{v1: [1, time(0, 0), 4065945599]}, '', 2304392760],
    ]);
    await persister.load();
    pause(2);
    expect(store.getTables()).toEqual({t1: {r1: {c1: 1}}});
    expect(store.getValues()).toEqual({v1: 1});
    expect(store.getMergeableContent()).toMatchSnapshot();
    expect(persister.getStats()).toEqual({loads: 1, saves: 0});
  });

  test('keeps what changes while loading', async () => {
    await persistable.set(location, [
      [
        {
          t1: [
            {r1: [{c1: [1, time(0, 0), 1003668370]}, '', 550994372]},
            '',
            1072852846,
          ],
        },
        '',
        1771939739,
      ],
      [{}, '', 0],
    ]);
    const loading = persister.load();
    store.setCell('t1', 'r2', 'c1', 2);
    await loading;
    expect(store.getTables()).toEqual({t1: {r1: {c1: 1}, r2: {c1: 2}}});

    await persister.load();
    const loadingAgain = persister.load();
    store.delRow('t1', 'r1');
    await loadingAgain;
    expect(store.getTables()).toEqual({t1: {r2: {c1: 2}}});
  });

  test('does not load from empty', async () => {
    store.setTables({t1: {r1: {c1: 1}}});
    await persister.load();
    expect(store.getTables()).toEqual({t1: {r1: {c1: 1}}});
    expect(persister.getStats()).toEqual({loads: 1, saves: 0});
  });

  test('loads default when empty', async () => {
    store.setTables({t1: {r1: {c1: 1}}});
    await persister.load([{t1: {r1: {c1: 2}}}, {v1: 1}]);
    expect(store.getTables()).toEqual({t1: {r1: {c1: 2}}});
    expect(store.getValues()).toEqual({v1: 1});
    expect(persister.getStats()).toEqual({loads: 1, saves: 0});
  });

  test('does not load from corrupt', async () => {
    store.setTables({t1: {r1: {c1: 1}}});
    persistable.write(location, '{');
    await persister.load();
    expect(store.getTables()).toEqual({t1: {r1: {c1: 1}}});
    expect(persister.getStats()).toEqual({loads: 1, saves: 0});
  });

  test('autoLoads', async () => {
    if (persistable.testAutoLoad) {
      await persistable.set(location, [
        [
          {
            t1: [
              {r1: [{c1: [1, time(1, 0), 4065945599]}, '', 1279994494]},
              '',
              1293085726,
            ],
          },
          '',
          4033596827,
        ],
        [{}, '', 0],
      ]);
      await pause(0);
      expect(persister.isAutoLoading()).toEqual(false);
      await persister.startAutoLoad();
      expect(persister.isAutoLoading()).toEqual(true);
      await pause(0);
      await waitFor(() =>
        expect(store.getTables()).toEqual({t1: {r1: {c1: 1}}}),
      );
      expect(store.getMergeableContent()).toMatchSnapshot();
      expect(persister.getStats()).toEqual({loads: 1, saves: 0});

      await persistable.set(location, [
        [
          {
            t1: [
              {r1: [{c1: [2, time(2, 0), 2669080357]}, '', 274319047]},
              '',
              4089057354,
            ],
          },
          '',
          3386696034,
        ],
        [{}, '', 0],
      ]);

      await pause(persistable.autoLoadPause);
      await waitFor(() =>
        expect(store.getTables()).toEqual({t1: {r1: {c1: 2}}}),
      );
      expect(store.getMergeableContent()).toMatchSnapshot();
      // A single change can be observed in transient states by a polling
      // persister, so an exact load count cannot be guaranteed.
      expect(persister.getStats().loads).toBeGreaterThanOrEqual(2);
      expect(persister.getStats().saves).toEqual(0);

      await persistable.set(location, [
        [
          {
            t1: [
              {r1: [{c1: [3, time(3, 0), 3252714811]}, '', 1416411412]},
              '',
              3704904231,
            ],
          },
          '',
          4008152259,
        ],
        [{}, '', 0],
      ]);
      await pause(persistable.autoLoadPause);
      await waitFor(() =>
        expect(store.getTables()).toEqual({t1: {r1: {c1: 3}}}),
      );
      expect(store.getMergeableContent()).toMatchSnapshot();
      expect(persister.getStats().loads).toBeGreaterThanOrEqual(3);
      expect(persister.getStats().saves).toEqual(0);
      await persister.stopAutoLoad();
      expect(persister.isAutoLoading()).toEqual(false);
      const loadsWhenStopped = persister.getStats().loads;

      await persistable.set(location, [
        [
          {
            t1: [
              {r1: [{c1: [3, time(4, 0), 3252714811]}, '', 1416411412]},
              '',
              3704904231,
            ],
          },
          '',
          4008152259,
        ],
        [{}, '', 0],
      ]);
      await pause(persistable.autoLoadPause);
      expect(store.getTables()).toEqual({t1: {r1: {c1: 3}}});
      expect(store.getMergeableContent()).toMatchSnapshot();
      expect(persister.getStats()).toEqual({loads: loadsWhenStopped, saves: 0});
    }
  });

  test('autoSave & autoLoad: roundtrip', async () => {
    if (persistable.testAutoLoad) {
      await persister.startAutoSave();
      store.setTables({
        t1: {r1: {c1: 1, c2: 2}, r2: {c2: 2}},
        t2: {r2: {c2: 2}},
      });
      store.setValues({v1: 1, v2: 2});
      store.delTable('t2');
      store.delRow('t1', 'r2');
      store.delCell('t1', 'r1', 'c2');
      store.delValue('v2');
      await pause();
      expect(store.getContent()).toEqual([{t1: {r1: {c1: 1}}}, {v1: 1}]);
      const was = store.getMergeableContent();
      expect(was).toMatchSnapshot();
      expect(await expectPersistedContent(location, was)).toMatchSnapshot();
      await persister.stopAutoSave();
      await persister.save();
      store.setMergeableContent([
        [{}, '', 0],
        [{}, '', 0],
      ]);
      await pause();
      expect(store.getContent()).toEqual([{}, {}]);
      expect(await persistable.get(location)).toMatchSnapshot();
      await persister.startAutoLoad();
      await pause(0);
      expect(store.getContent()).toEqual([{t1: {r1: {c1: 1}}}, {v1: 1}]);
      expect(store.getMergeableContent()).toEqual(was);
    }
  });

  test('autoSave & autoLoad: no load when saving', async () => {
    if (name == 'file') {
      await persister.startAutoPersisting([{t1: {r1: {c1: 1}}}, {}]);
      await pause(0);
      expect(persister.getStats()).toEqual({loads: 1, saves: 1});
      store.setTables({t1: {r1: {c1: 2}}});
      await pause(0);
      await waitFor(() =>
        expect(persister.getStats()).toEqual({loads: 1, saves: 2}),
      );
    }
  });

  test('autoSave & autoLoad: no save when loading', async () => {
    if (name == 'file') {
      await persister.startAutoPersisting([{t1: {r1: {c1: 1}}}, {}]);
      await pause(0);
      expect(persister.getStats()).toEqual({loads: 1, saves: 1});
      await persistable.set(location, [{t1: {r1: {c1: 2}}}, {}]);
      await pause(persistable.autoLoadPause);
      await waitFor(() =>
        expect(persister.getStats()).toEqual({loads: 2, saves: 1}),
      );
    }
  });

  test('does not delete when autoLoaded is deleted', async () => {
    if (persistable.testAutoLoad) {
      await persistable.set(location, [
        [
          {
            t1: [
              {r1: [{c1: [1, time(0, 0), 4065945599]}, '', 1279994494]},
              '',
              1293085726,
            ],
          },
          '',
          4033596827,
        ],
        [{}, '', 0],
      ]);
      await persister.startAutoLoad();
      expect(store.getTables()).toEqual({t1: {r1: {c1: 1}}});
      await persistable.del(location);
      await pause(persistable.autoLoadPause);
      expect(store.getTables()).toEqual({t1: {r1: {c1: 1}}});
    }
  });

  test('does not delete when autoLoaded is corrupted', async () => {
    if (persistable.testAutoLoad) {
      await persistable.set(location, [
        [
          {
            t1: [
              {r1: [{c1: [1, time(0, 0), 4065945599]}, '', 1279994494]},
              '',
              1293085726,
            ],
          },
          '',
          4033596827,
        ],
        [{}, '', 0],
      ]);
      await persister.startAutoLoad();
      expect(store.getTables()).toEqual({t1: {r1: {c1: 1}}});
      persistable.write(location, '{');
      await pause(persistable.autoLoadPause);
      expect(store.getTables()).toEqual({t1: {r1: {c1: 1}}});
    }
  });

  test('does not load from non-existent', async () => {
    if (persistable.testMissing) {
      store.setTables({t1: {r1: {c1: 1}}});
      await (await persistable.getPersister(store, '_')).load();
      expect(store.getTables()).toEqual({t1: {r1: {c1: 1}}});
    }
  });

  test('does not load from possibly invalid', async () => {
    if (name == 'file') {
      store.setTables({t1: {r1: {c1: 1}}});
      await (await persistable.getPersister(store, '.')).load();
      expect(store.getTables()).toEqual({t1: {r1: {c1: 1}}});
    }
  });

  test('does not error on save to possibly invalid', async () => {
    if (name == 'file') {
      store.setTables({t1: {r1: {c1: 1}}});
      await (await persistable.getPersister(store, '.')).save();
      expect(store.getTables()).toEqual({t1: {r1: {c1: 1}}});
    }
  });
});

// These touch no database, so they run in the project that also has the
// mock persistables above, rather than again in the one for servers.
if (!withServers) {
  test('Supported, Store', async () => {
    const store = createStore();
    let persisted = '';
    const persister = createCustomPersister(
      store,
      async () => [{t1: {r1: {c1: 1}}}, {v1: 1}],
      async (getContent: () => any) => {
        persisted = JSON.stringify(getContent());
      },
      noop,
      noop,
      noop,
      3,
    );
    await persister.load();
    await persister.save();
    await persister.destroy();
    expect(persisted).toEqual('[{"t1":{"r1":{"c1":1}}},{"v1":1}]');
  });

  test('Not supported, MergeableStore', async () => {
    const store = createMergeableStore('s1', getNow);
    let persisted = '';
    const persister = createCustomPersister(
      store,
      async () => [{t1: {r1: {c1: 1}}}, {v1: 1}],
      async (getContent: () => any) => {
        persisted = JSON.stringify(getContent());
      },
      noop,
      noop,
    );
    await persister.load();
    await persister.save();
    await persister.destroy();
    expect(persisted).toEqual('[{"t1":{"r1":{"c1":1}}},{"v1":1}]');
  });

  describe('Supported, MergeableStore', () => {
    test('does not error when custom persister has no content', async () => {
      const ignoredErrors: any[] = [];
      const store = createMergeableStore('s1', getNow);
      store.setTables({t1: {r1: {c1: 1}}});
      const persister = createCustomPersister(
        store,
        asyncNoop,
        asyncNoop,
        noop,
        noop,
        (error) => ignoredErrors.push(error),
        Persists.MergeableStoreOnly,
      );
      await persister.load();
      await persister.destroy();
      expect(store.getTables()).toEqual({t1: {r1: {c1: 1}}});
      expect(ignoredErrors).toEqual([]);
    });

    test('Content in setPersisted', async () => {
      const store = createMergeableStore('s1', getNow);
      const content: MergeableContent = [
        [
          {
            t1: [
              {r1: [{c1: [1, time(0, 0), 4065945599]}, '', 1279994494]},
              '',
              1293085726,
            ],
          },
          '',
          4033596827,
        ],
        [{v1: [1, time(0, 0), 4065945599]}, '', 2304392760],
      ];
      let persisted = '';
      const persister = createCustomPersister(
        store,
        async () => content,
        async (getContent: () => MergeableContent) => {
          persisted = JSON.stringify(getContent());
        },
        noop,
        noop,
        noop,
        Persists.MergeableStoreOnly,
      );
      await persister.load();
      await persister.save();
      await persister.destroy();
      expect(persisted).toMatchSnapshot();
    });

    test('Changes in setPersisted', async () => {
      const store = createMergeableStore('s1', getNow);
      const persisted: string[] = [];
      const persister = createCustomPersister(
        store,
        async () => [{}, {}],
        async (
          _getContent: () => Content | MergeableContent,
          changes?: Changes | MergeableChanges,
        ) => {
          if (changes != undefined) {
            persisted.push(JSON.stringify(changes));
          }
        },
        noop,
        noop,
        noop,
        3,
      );
      await persister.startAutoSave();
      store.setCell('t1', 'r1', 'c1', 1);
      store.setValue('v1', 1);
      await pause(1);
      await persister.destroy();
      expect(persisted).toMatchSnapshot();
    });

    test('applies loaded changes synchronously without re-saving', async () => {
      const store = createMergeableStore('target', getNow);
      const getChanges = (
        storeId: string,
        tableId: string,
        rowId: string,
        cellId: string,
        cell: number,
      ): MergeableChanges => {
        const source = createMergeableStore(storeId, getNow).startTransaction();
        source.setCell(tableId, rowId, cellId, cell);
        const changes = source.getTransactionMergeableChanges();
        source.finishTransaction();
        return changes;
      };
      const changes1 = getChanges('source1', 't1', 'r1', 'c1', 1);
      const changes2 = getChanges('source2', 't2', 'r2', 'c2', 2);
      const changes3 = getChanges('source3', 't3', 'r3', 'c3', 3);
      let listener: PersisterListener<Persists.MergeableStoreOnly> = noop;
      let saves = 0;
      const persister = (createCustomPersister as any)(
        store,
        asyncNoop,
        async () => {
          saves++;
        },
        (newListener: typeof listener) => (listener = newListener),
        noop,
        noop,
        Persists.MergeableStoreOnly,
        {},
        1,
      ) as Persister;
      await persister.startAutoPersisting();
      saves = 0;

      const loading1 = listener(undefined, changes1);
      const loading2 = listener(undefined, changes2);
      const loading3 = listener(undefined, changes3);

      expect(store.getTables()).toEqual({
        t1: {r1: {c1: 1}},
        t2: {r2: {c2: 2}},
        t3: {r3: {c3: 3}},
      });
      await Promise.all([loading1, loading2, loading3]);
      expect(saves).toBe(0);
      await persister.destroy();
    });

    test('loading from legacy', async () => {
      const store = createMergeableStore('s1', getNow);
      let persisted = '';
      const persister = createCustomPersister(
        store,
        async () => [{t1: {r1: {c1: 1}}}, {v1: 1}],
        async (getContent: () => any) => {
          persisted = JSON.stringify(getContent());
        },
        noop,
        noop,
        noop,
        3,
      );
      await persister.load();
      await persister.save();
      await persister.destroy();
      expect(persisted).toMatchSnapshot();
    });
  });

  describe('Clocks', () => {
    const getPersister = (
      store: MergeableStore,
      storage: {content?: any},
      errors: Error[] = [],
    ) =>
      createCustomPersister(
        store,
        async () => storage.content,
        async (getContent: () => any) => {
          storage.content = JSON.parse(JSON.stringify(getContent()));
        },
        noop,
        noop,
        (error) => errors.push(error),
        Persists.MergeableStoreOnly,
      );

    test('keeps content that is ahead of a clock put back', async () => {
      const storage = {};
      const errors: Error[] = [];
      let ahead = 3600000;
      const getSkewedNow = () => getNow() + ahead;

      const store1 = createMergeableStore('s1', getSkewedNow);
      const persister1 = getPersister(store1, storage, errors);
      await persister1.startAutoPersisting();
      store1.setCell('t1', 'r1', 'c1', 1);
      await pause();
      await persister1.destroy();

      ahead = 0;
      const store2 = createMergeableStore('s1', getSkewedNow);
      const persister2 = getPersister(store2, storage, errors);
      await persister2.startAutoPersisting();
      expect(store2.getTables()).toEqual({t1: {r1: {c1: 1}}});
      store2.setCell('t1', 'r2', 'c1', 2);
      await pause();
      await persister2.destroy();

      const store3 = createMergeableStore('s1', getSkewedNow);
      const persister3 = getPersister(store3, storage, errors);
      await persister3.load();
      await persister3.destroy();
      expect(store3.getTables()).toEqual({t1: {r1: {c1: 1}, r2: {c1: 2}}});
      expect(errors).toEqual([]);
    });

    test('reports content that the store refuses', async () => {
      const errors: Error[] = [];
      const store = createMergeableStore('s1', getNow);
      const persister = getPersister(
        store,
        {
          content: [
            [{t1: 1}, '', 0],
            [{}, '', 0],
          ],
        },
        errors,
      );
      await persister.load();
      await persister.destroy();
      expect(store.getContent()).toEqual([{}, {}]);
      expect(errors.map(({message}) => message)).toEqual(['tinybase:18']);
    });
  });

  test('Not supported, Store', async () => {
    expect(() =>
      createCustomPersister(
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        createStore(),
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        async () => [{t1: {r1: {c1: 1}}}, {v1: 1}],
        asyncNoop,
        noop,
        noop,
        noop,
        Persists.MergeableStoreOnly,
      ),
    ).toThrow();
  });
}
