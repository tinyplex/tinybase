import {
  createMergeableStore,
  createStore,
  jsonStringWithUndefined,
} from 'tinybase';
import {
  createLocalPersister,
  createOpfsPersister,
  createSessionPersister,
} from 'tinybase/persisters/persister-browser';
import {describe, expect, test, vi} from 'vitest';

test('closes successful OPFS writes', async () => {
  const writable = {
    abort: vi.fn(),
    close: vi.fn(),
    write: vi.fn(),
  };
  const persister = createOpfsPersister(
    createStore().setValue('species', 'dog'),
    {createWritable: async () => writable} as any,
  );
  await persister.save();

  expect(writable.close).toHaveBeenCalledOnce();
  expect(writable.abort).not.toHaveBeenCalled();
});

test('aborts failed OPFS writes', async () => {
  const error = new Error('write failed');
  const ignoredError = vi.fn();
  const writable = {
    abort: vi.fn(),
    close: vi.fn(),
    write: vi.fn().mockRejectedValue(error),
  };
  const persister = createOpfsPersister(
    createStore().setValue('species', 'dog'),
    {createWritable: async () => writable} as any,
    ignoredError,
  );
  await persister.save();

  expect(writable.abort).toHaveBeenCalledOnce();
  expect(writable.close).not.toHaveBeenCalled();
  expect(ignoredError).toHaveBeenCalledWith(error);
});

test('reports malformed storage events', async () => {
  const storageName = 'malformed-storage-event';
  const ignoredError = vi.fn();
  const store = createStore().setValue('species', 'dog');
  const persister = createLocalPersister(store, storageName, ignoredError);

  await persister.startAutoLoad();
  ignoredError.mockClear();
  window.dispatchEvent(
    new StorageEvent('storage', {
      key: storageName,
      newValue: '{',
      storageArea: localStorage,
    }),
  );
  await Promise.resolve();

  expect(ignoredError).toHaveBeenCalledOnce();
  expect(ignoredError.mock.calls[0][0]).toBeInstanceOf(SyntaxError);
  expect(store.getValues()).toEqual({species: 'dog'});

  await persister.destroy();
});

test('contains storage ignored-error handler failures', async () => {
  const storageName = 'throwing-storage-error-handler';
  let fail = false;
  const ignoredError = vi.fn(() => {
    if (fail) {
      throw new Error('ignored-error handler failed');
    }
  });
  const persister = createLocalPersister(
    createStore(),
    storageName,
    ignoredError,
  );

  await persister.startAutoLoad();
  ignoredError.mockClear();
  fail = true;
  window.dispatchEvent(
    new StorageEvent('storage', {
      key: storageName,
      newValue: '{',
      storageArea: localStorage,
    }),
  );
  await Promise.resolve();

  expect(ignoredError).toHaveBeenCalledOnce();
  await persister.destroy();
});

describe.each([
  ['local', createLocalPersister, localStorage],
  ['session', createSessionPersister, sessionStorage],
] as const)('%s storage', (_name, createPersister, storage) => {
  describe.each([
    ['Store', createStore],
    ['MergeableStore', createMergeableStore],
  ] as const)('%s', (_storeName, createStoreOrMergeableStore) => {
    test('loads initial content when nothing has been saved', async () => {
      const storageName = 'nothing-saved' + Math.random();
      const ignoredError = vi.fn();
      const store = createStoreOrMergeableStore();
      const persister = createPersister(store, storageName, ignoredError);

      await persister.startAutoPersisting([{}, {species: 'dog'}]);

      expect(ignoredError).not.toHaveBeenCalled();
      expect(store.getValues()).toEqual({species: 'dog'});
      expect(storage.getItem(storageName)).not.toBeNull();
      await persister.destroy();
      storage.removeItem(storageName);
    });

    test('reports corrupt content', async () => {
      const storageName = 'corrupt' + Math.random();
      storage.setItem(storageName, '{');
      const ignoredError = vi.fn();
      const store = createStoreOrMergeableStore();
      const persister = createPersister(store, storageName, ignoredError);

      await persister.startAutoPersisting([{}, {species: 'dog'}]);

      expect(ignoredError).toHaveBeenCalledOnce();
      expect(ignoredError.mock.calls[0][0]).toBeInstanceOf(SyntaxError);
      expect(store.getValues()).toEqual({species: 'dog'});
      await persister.destroy();
      storage.removeItem(storageName);
    });

    describe('when another tab deletes what was saved', () => {
      // Waits for whatever the Persister has scheduled, such as saving.
      const settle = async (persister: {
        schedule: (...actions: (() => Promise<void>)[]) => Promise<unknown>;
      }) => {
        await new Promise((resolve) => setTimeout(resolve, 0));
        await persister.schedule(async () => {});
      };

      const savedElsewhere = (
        storageName: string,
        newValue: string | null,
        key: string | null = storageName,
      ) => {
        if (key == null) {
          storage.clear();
        } else if (newValue == null) {
          storage.removeItem(storageName);
        } else {
          storage.setItem(storageName, newValue);
        }
        window.dispatchEvent(
          new StorageEvent('storage', {key, newValue, storageArea: storage}),
        );
      };

      test.each([
        ['removed', 'deleted' as string | null],
        ['cleared with everything else', null],
      ])(
        'starts again from nothing when it is %s, and saves nothing back',
        async (_how, key) => {
          const storageName = 'deleted' + Math.random();
          const store = createStoreOrMergeableStore();
          const persister = createPersister(store, storageName);
          await persister.startAutoPersisting();
          store.setValue('species', 'dog');
          await settle(persister);

          savedElsewhere(storageName, null, key == null ? null : storageName);
          await settle(persister);
          expect(store.getValues()).toEqual({});
          expect(storage.getItem(storageName)).toBeNull();

          // What that tab saves next is then loaded as it is.
          const fresh = createStoreOrMergeableStore().setValue('color', 'red');
          savedElsewhere(
            storageName,
            jsonStringWithUndefined(
              'getMergeableContent' in fresh
                ? (fresh as any).getMergeableContent()
                : fresh.getContent(),
            ),
          );
          await settle(persister);
          expect(store.getValues()).toEqual({color: 'red'});
          await persister.destroy();
          storage.removeItem(storageName);
        },
      );

      test.each([
        ['removed', 'replaced' as string | null],
        ['cleared with everything else', null],
      ])(
        'is replaced, not merged, by what is saved at once after it is %s',
        async (_how, key) => {
          const storageName = 'replaced' + Math.random();
          const store = createStoreOrMergeableStore();
          const persister = createPersister(store, storageName);
          await persister.startAutoPersisting();
          store.setValue('species', 'dog');
          await settle(persister);

          // Both happen before this tab hears of either.
          const fresh = createStoreOrMergeableStore().setValue('color', 'red');
          const newValue = jsonStringWithUndefined(
            'getMergeableContent' in fresh
              ? (fresh as any).getMergeableContent()
              : fresh.getContent(),
          );
          const oldValue = storage.getItem(storageName);
          if (key == null) {
            storage.clear();
          } else {
            storage.removeItem(storageName);
          }
          storage.setItem(storageName, newValue);
          window.dispatchEvent(
            new StorageEvent(
              'storage',
              key == null
                ? {key: null, storageArea: storage}
                : {key: storageName, oldValue, storageArea: storage},
            ),
          );
          window.dispatchEvent(
            new StorageEvent('storage', {
              key: storageName,
              newValue,
              storageArea: storage,
            }),
          );
          await settle(persister);
          expect(store.getValues()).toEqual({color: 'red'});
          expect(storage.getItem(storageName)).toBe(newValue);
          await persister.destroy();
          storage.removeItem(storageName);
        },
      );

      test('starts again from any initial content', async () => {
        const storageName = 'deleted-initial' + Math.random();
        const store = createStoreOrMergeableStore();
        const persister = createPersister(store, storageName);
        await persister.startAutoPersisting([{}, {species: 'cat'}]);
        store.setValue('species', 'dog').setValue('color', 'brown');
        await settle(persister);

        savedElsewhere(storageName, null);
        await settle(persister);
        expect(store.getValues()).toEqual({species: 'cat'});
        expect(storage.getItem(storageName)).toBeNull();

        // Then a change here is saved as usual.
        store.setValue('color', 'white');
        await settle(persister);
        expect(storage.getItem(storageName)).toMatch(/white/);
        await persister.destroy();
        storage.removeItem(storageName);
      });

      test('ignores another item being deleted', async () => {
        const storageName = 'kept' + Math.random();
        const store = createStoreOrMergeableStore();
        const persister = createPersister(store, storageName);
        await persister.startAutoPersisting();
        store.setValue('species', 'dog');
        await settle(persister);

        savedElsewhere('other' + Math.random(), null, 'other');
        await settle(persister);
        expect(store.getValues()).toEqual({species: 'dog'});
        await persister.destroy();
        storage.removeItem(storageName);
      });
    });

    test('reports content that is not an array', async () => {
      const storageName = 'not-array' + Math.random();
      storage.setItem(storageName, 'null');
      const ignoredError = vi.fn();
      const store = createStoreOrMergeableStore();
      const persister = createPersister(store, storageName, ignoredError);

      await persister.startAutoPersisting([{}, {species: 'dog'}]);

      expect(ignoredError).toHaveBeenCalledOnce();
      expect(ignoredError.mock.calls[0][0].message).toBe('tinybase:1:null');
      expect(store.getValues()).toEqual({species: 'dog'});
      await persister.destroy();
      storage.removeItem(storageName);
    });
  });
});
