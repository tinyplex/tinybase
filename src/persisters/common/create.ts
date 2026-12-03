import type {Id} from '../../@types/common/index.d.ts';
import type {
  MergeableChanges,
  MergeableContent,
  MergeableStore,
} from '../../@types/mergeable-store/index.d.ts';
import type {
  PersistedChanges,
  PersistedContent,
  PersistedStore,
  Persister,
  PersisterListener,
  PersisterStats,
  Persists as PersistsEnum,
  StatusListener,
} from '../../@types/persisters/index.d.ts';
import type {Changes, Content, Store} from '../../@types/store/index.d.ts';
import {
  arrayClear,
  arrayFilter,
  arrayIsEqual,
  arrayMap,
  arrayPush,
} from '../../common/array.ts';
import {
  ERROR_CONTENT,
  ERROR_MERGEABLE,
  ERROR_STORE_TYPE,
  errorNew,
  errorThrow,
  tryCatch,
  tryCatchIgnore,
  tryFinally,
  tryFinallyAsync,
} from '../../common/error.ts';
import {getListenerFunctions} from '../../common/listeners.ts';
import {mapEnsure, mapGet, mapNew, mapSet} from '../../common/map.ts';
import {objFreeze, objIsEmpty} from '../../common/obj.ts';
import {
  isArray,
  isEmpty,
  isUndefined,
  promiseNew,
  size,
} from '../../common/other.ts';
import {IdSet2} from '../../common/set.ts';
import {EMPTY_STRING} from '../../common/strings.ts';
import {ProtectedMergeableStore} from '../../mergeable-store/index.ts';
import {ProtectedStore} from '../../store/index.ts';

const enum StatusValues {
  Idle = 0,
  Loading = 1,
  Saving = 2,
}

export const Status = {
  Idle: StatusValues.Idle,
  Loading: StatusValues.Loading,
  Saving: StatusValues.Saving,
};

const enum PersistsValues {
  StoreOnly = 1,
  MergeableStoreOnly = 2,
  StoreOrMergeableStore = 3,
}

export const Persists = {
  StoreOnly: PersistsValues.StoreOnly,
  MergeableStoreOnly: PersistsValues.MergeableStoreOnly,
  StoreOrMergeableStore: PersistsValues.StoreOrMergeableStore,
};

type Action = () => any;
type ScheduledAction = [
  action: Action,
  complete: (() => void) | undefined,
  owner: object | undefined,
];

const scheduleRunning: Map<any, 0 | 1> = mapNew();
const scheduleActions: Map<any, ScheduledAction[]> = mapNew();
const scheduleReferences: Map<any, number> = mapNew();

const getStoreFunctions = (
  persist: PersistsEnum | any = PersistsValues.StoreOnly,
  store: PersistedStore<typeof persist>,
  isSynchronizer: 0 | 1,
):
  | [
      isMergeableStore: 0,
      getContent: () => Content,
      getChanges: () => Changes,
      hasChanges: (changes: Changes) => boolean,
      setDefaultContent: (content: Content | (() => Content)) => Store,
    ]
  | [
      isMergeableStore: 1,
      getContent: () => MergeableContent,
      getChanges: () => MergeableChanges<
        typeof isSynchronizer extends 1 ? false : true
      >,
      hasChanges: (changes: MergeableChanges) => boolean,
      setDefaultContent: (content: Content | (() => Content)) => MergeableStore,
    ] =>
  persist != PersistsValues.StoreOnly && store.isMergeable()
    ? [
        1,
        (store as ProtectedMergeableStore).__[1],
        () =>
          (store as ProtectedMergeableStore).__[2](
            !isSynchronizer,
          ) as MergeableChanges<typeof isSynchronizer extends 1 ? false : true>,
        ([[changedTables], [changedValues]]: MergeableChanges) =>
          !objIsEmpty(changedTables) || !objIsEmpty(changedValues),
        (store as MergeableStore).setDefaultContent,
      ]
    : persist != PersistsValues.MergeableStoreOnly
      ? [
          0,
          (store as ProtectedStore)._[7],
          (store as ProtectedStore)._[8],
          ([changedTables, changedValues]: Changes) =>
            !objIsEmpty(changedTables) || !objIsEmpty(changedValues),
          store.setContent,
        ]
      : errorThrow(ERROR_STORE_TYPE);

export const createCustomPersister = <
  ListenerHandle,
  Persist extends PersistsEnum = PersistsEnum.StoreOnly,
  IsSynchronizer extends 0 | 1 = 0,
>(
  store: PersistedStore<Persist>,
  getPersisted: () => Promise<PersistedContent<Persist> | undefined>,
  setPersisted: (
    getContent: () => PersistedContent<Persist>,
    changes?: PersistedChanges<
      Persist,
      IsSynchronizer extends 1 ? false : true
    >,
  ) => Promise<void>,
  addPersisterListener: (
    listener: PersisterListener<Persist>,
  ) => ListenerHandle | Promise<ListenerHandle>,
  delPersisterListener: (
    listenerHandle: ListenerHandle,
  ) => void | Promise<void>,
  onIgnoredError?: (error: any) => void,
  persist?: Persist,
  // undocumented:
  extra: {[methodName: string]: (...params: any[]) => any} = {},
  isSynchronizer: IsSynchronizer = 0 as IsSynchronizer,
  scheduleId = [],
): Persister<Persist> => {
  let status: StatusValues = StatusValues.Idle;
  let loads = 0;
  let saves = 0;
  let autoLoadHandle: ListenerHandle | undefined;
  let autoLoadPromise: Promise<void> | undefined;
  let autoLoadGeneration = 0;
  let pendingAutoLoads = 0;
  let pendingScheduledAutoLoads = 0;
  let autoLoadAfterSaveGeneration = 0;
  let autoSaveListenerId: Id | undefined;
  let autoSaveGeneration = 0;
  let applying = 0;
  let saveSkipped = 0;
  let savesInFlight = 0;
  let saving: Promise<void> | undefined;
  let destroyed = 0;
  let destroying: Promise<void> | undefined;
  let activeAction: Promise<void> | undefined;
  const scheduleOwner = {};
  const extraDestroy = extra.destroy;

  mapEnsure(scheduleRunning, scheduleId, () => 0);
  mapEnsure(scheduleActions, scheduleId, () => []);
  mapSet(
    scheduleReferences,
    scheduleId,
    (mapGet(scheduleReferences, scheduleId) ?? 0) + 1,
  );

  const statusListeners: IdSet2 = mapNew();

  const [
    isMergeableStore,
    getContent,
    getChanges,
    hasChanges,
    setDefaultContent,
  ] = getStoreFunctions(persist, store, isSynchronizer);

  const [addListener, callListeners, delListenerImpl] = getListenerFunctions(
    () => persister,
  );

  const setStatus = (newStatus: StatusValues): void => {
    if (newStatus != status) {
      status = newStatus;
      callListeners(statusListeners, undefined, status);
    }
  };

  const run = async (): Promise<void> => {
    /*! istanbul ignore else */
    if (!mapGet(scheduleRunning, scheduleId)) {
      mapSet(scheduleRunning, scheduleId, 1);
      const scheduledActions = mapGet(
        scheduleActions,
        scheduleId,
      ) as ScheduledAction[];
      let actionIndex = 0;
      await tryFinallyAsync(
        async () => {
          while (actionIndex < size(scheduledActions)) {
            const scheduledAction = scheduledActions[actionIndex++];
            scheduledAction[2] = undefined;
            await scheduledAction[0]();
          }
        },
        () => {
          arrayClear(scheduledActions, actionIndex);
          mapSet(scheduleRunning, scheduleId, 0);
          pruneSchedule();
        },
      );
      // An action that is scheduled just as the last one finishes arrives too
      // late to be run with it, and would otherwise wait for the next.
      if (!isEmpty(scheduledActions)) {
        await run();
      }
    }
  };

  const pruneSchedule = (): void => {
    if (
      !mapGet(scheduleReferences, scheduleId) &&
      !mapGet(scheduleRunning, scheduleId) &&
      isEmpty(mapGet(scheduleActions, scheduleId) ?? [])
    ) {
      mapSet(scheduleRunning, scheduleId);
      mapSet(scheduleActions, scheduleId);
      mapSet(scheduleReferences, scheduleId);
    }
  };

  const setContentOrChanges = (
    contentOrChanges:
      Content | Changes | MergeableContent | MergeableChanges | undefined,
  ): void =>
    whileApplying(() => {
      if (isMergeableStore && isArray(contentOrChanges?.[0])) {
        // What a Persister kept is trusted, but not what a peer has sent.
        // Content replaces what the Store has only if it has nothing, even
        // deletions. Otherwise it is merged, keeping what changed meanwhile.
        if (
          !(
            contentOrChanges?.[2] === 1 ||
              !arrayIsEqual(
                (store as MergeableStore).getMergeableContentHashes(),
                [0, 0],
              )
              ? (store as ProtectedMergeableStore).__[4]
              : (store as ProtectedMergeableStore).__[3]
          )(
            contentOrChanges as MergeableContent & MergeableChanges,
            !isSynchronizer,
          )
        ) {
          onIgnoredError?.(errorNew(ERROR_MERGEABLE));
        }
      } else {
        (contentOrChanges?.[2] === 1
          ? (store as ProtectedStore)._[10]
          : (store as ProtectedStore)._[9])(
          contentOrChanges as Content & Changes,
        );
      }
    });

  // Applying what has been loaded changes the Store, but is not to be saved
  // again. A change made at any other time while loading is, once loaded.
  const whileApplying = (action: () => void): void => {
    applying++;
    tryFinally(action, () => applying--);
  };

  // What was persisted has been deleted, as when another tab clears its
  // storage. Loading would leave the Store as it was, for its next save to
  // bring back, so it starts again from nothing, or from the initial content,
  // as if nothing had been persisted. That is not saved: the next change is.
  const startAgain = (initialContent?: Content | (() => Content)): void => {
    setStatus(StatusValues.Loading);
    loads++;
    tryFinally(
      () =>
        whileApplying(() =>
          store.transaction(() => {
            if (isMergeableStore) {
              (store as MergeableStore).setMergeableContent([
                [{}, EMPTY_STRING, 0],
                [{}, EMPTY_STRING, 0],
              ]);
            } else {
              (store as Store).setContent([{}, {}]);
            }
            if (initialContent) {
              setDefaultContent(initialContent);
            }
          }),
        ),
      () => setStatus(StatusValues.Idle),
    );
  };

  const saveAfterLoading = async (): Promise<void> => {
    const wasSaveSkipped = saveSkipped;
    saveSkipped = 0;
    if (
      isAutoSaving() &&
      ((store as ProtectedMergeableStore).__?.[0]?.() || wasSaveSkipped)
    ) {
      await save();
    }
  };

  // --

  const trackAutoLoadPromise = (
    newAutoLoadPromise: Promise<void>,
  ): Promise<void> =>
    tryFinallyAsync(
      () => (autoLoadPromise = newAutoLoadPromise),
      () => {
        if (autoLoadPromise == newAutoLoadPromise) {
          autoLoadPromise = undefined;
        }
      },
    );

  const load = async (
    initialContent?: Content | (() => Content),
  ): Promise<Persister> => {
    // A load that is asked for while saving is not skipped, but waits for the
    // saving to finish.
    while (status == StatusValues.Saving) {
      await tryCatch(() => saving);
    }
    await tryFinallyAsync(
      async () => {
        setStatus(StatusValues.Loading);
        loads++;
        await schedule(() =>
          tryCatch(
            async () => {
              const content = await getPersisted();
              if (isArray(content)) {
                setContentOrChanges(content);
              } else if (isUndefined(content) && initialContent) {
                whileApplying(() => setDefaultContent(initialContent));
              } else if (!isUndefined(content)) {
                errorThrow(ERROR_CONTENT, content);
              }
            },
            (error) => {
              onIgnoredError?.(error);
              if (initialContent) {
                whileApplying(() => setDefaultContent(initialContent));
              }
            },
          ),
        );
      },
      () => setStatus(StatusValues.Idle),
    );
    await saveAfterLoading();
    return persister;
  };

  const runAutoLoadAfterSave = async (): Promise<void> => {
    const generation = autoLoadAfterSaveGeneration;
    autoLoadAfterSaveGeneration = 0;
    if (generation && generation == autoLoadGeneration && !destroyed) {
      if (status == StatusValues.Saving) {
        autoLoadAfterSaveGeneration = generation;
      } else {
        await load();
      }
    }
  };

  const startAutoLoad = async (
    initialContent?: Content | (() => Content),
  ): Promise<Persister<Persist>> => {
    const generation = ++autoLoadGeneration;
    let initialLoadPending = true;
    await stopAutoLoad(true);
    if (generation == autoLoadGeneration && !destroyed) {
      const listenerPromise = tryCatch(async () => {
        const handle = await addPersisterListener(
          async (
            content,
            changes,
            // Undocumented: what was persisted has been deleted.
            deleted?: 1,
          ) => {
            if (generation == autoLoadGeneration && !destroyed) {
              if (deleted) {
                await schedule(() => startAgain(initialContent));
                // What has been saved since, perhaps before this was heard
                // of, replaces what was deleted rather than merging with it.
                await load();
              } else if (changes || content) {
                const shouldSchedule =
                  initialLoadPending ||
                  status == StatusValues.Saving ||
                  !!pendingScheduledAutoLoads;
                pendingAutoLoads++;
                if (shouldSchedule) {
                  pendingScheduledAutoLoads++;
                }
                await tryFinallyAsync(
                  async () => {
                    setStatus(StatusValues.Loading);
                    loads++;
                    await (shouldSchedule
                      ? schedule(() => setContentOrChanges(changes ?? content))
                      : tryFinally(
                          () => setContentOrChanges(changes ?? content),
                          () => setStatus(StatusValues.Idle),
                        ));
                  },
                  () => {
                    if (shouldSchedule) {
                      pendingScheduledAutoLoads--;
                    }
                    if (!--pendingAutoLoads) {
                      setStatus(StatusValues.Idle);
                    }
                  },
                );
                if (!pendingAutoLoads) {
                  await saveAfterLoading();
                }
              } else if (status == StatusValues.Saving) {
                autoLoadAfterSaveGeneration = generation;
              } else {
                await load();
              }
            }
          },
        );
        if (generation == autoLoadGeneration && !destroyed) {
          autoLoadHandle = handle;
        } else if (!isUndefined(handle)) {
          await delPersisterListener(handle);
        }
      }, onIgnoredError);
      await trackAutoLoadPromise(listenerPromise);
      if (generation == autoLoadGeneration && !destroyed) {
        await tryFinallyAsync(
          () => load(initialContent),
          () => {
            initialLoadPending = false;
          },
        );
      }
    }
    return persister;
  };

  const stopAutoLoad = async (
    keepGeneration = false,
  ): Promise<Persister<Persist>> => {
    autoLoadAfterSaveGeneration = 0;
    if (!keepGeneration) {
      autoLoadGeneration++;
    }
    const listenerPromise = autoLoadPromise;
    const handle = autoLoadHandle;
    autoLoadHandle = undefined;
    await trackAutoLoadPromise(
      tryFinallyAsync(
        async () => {
          await listenerPromise;
        },
        async () => {
          if (!isUndefined(handle)) {
            await tryCatch(() => delPersisterListener(handle), onIgnoredError);
          }
        },
      ),
    );
    return persister;
  };

  const isAutoLoading = () => !isUndefined(autoLoadHandle);

  const save = async (
    changes?: PersistedChanges<
      Persist,
      IsSynchronizer extends 1 ? false : true
    >,
  ): Promise<Persister<Persist>> => {
    /*! istanbul ignore else */
    if (status != StatusValues.Loading) {
      // Saves can overlap, and it is still saving until the last has finished.
      const thisSave = (saving = tryFinallyAsync(
        async () => {
          savesInFlight++;
          setStatus(StatusValues.Saving);
          saves++;
          await schedule(() =>
            tryCatch(
              () => setPersisted(getContent as any, changes),
              onIgnoredError,
            ),
          );
        },
        () => {
          if (!--savesInFlight) {
            setStatus(StatusValues.Idle);
          }
        },
      ));
      await tryFinallyAsync(() => thisSave, runAutoLoadAfterSave);
    }
    return persister;
  };

  const startAutoSave = async (): Promise<Persister<Persist>> => {
    const generation = ++autoSaveGeneration;
    await stopAutoSave(true);
    if (generation == autoSaveGeneration && !destroyed) {
      await save();
      if (generation == autoSaveGeneration && !destroyed) {
        autoSaveListenerId = store.addDidFinishTransactionListener(() => {
          if (generation == autoSaveGeneration && !destroyed) {
            const changes = getChanges() as any;
            if (hasChanges(changes)) {
              if (status == StatusValues.Loading && !applying) {
                saveSkipped = 1;
              }
              void tryCatch(() => save(changes));
            }
          }
        });
      }
    }
    return persister;
  };

  const stopAutoSave = async (
    keepGeneration = false,
  ): Promise<Persister<Persist>> => {
    if (!keepGeneration) {
      autoSaveGeneration++;
    }
    const listenerId = autoSaveListenerId;
    autoSaveListenerId = undefined;
    saveSkipped = 0;
    if (!isUndefined(listenerId)) {
      store.delListener(listenerId);
    }
    return persister;
  };

  const isAutoSaving = () => !isUndefined(autoSaveListenerId);

  const startAutoPersisting = async (
    initialContent?: Content | (() => Content),
    startSaveFirst = false,
  ): Promise<Persister<Persist>> => {
    const [call1, call2, stop1, stop2] = startSaveFirst
      ? [startAutoSave, startAutoLoad, stopAutoSave, stopAutoLoad]
      : [startAutoLoad, startAutoSave, stopAutoLoad, stopAutoSave];
    const start1 = call1(initialContent);
    const generation1 = startSaveFirst
      ? autoSaveGeneration
      : autoLoadGeneration;
    await start1;
    const start2 = call2(initialContent);
    const generation2 = startSaveFirst
      ? autoLoadGeneration
      : autoSaveGeneration;
    try {
      await start2;
    } catch (error) {
      if (
        generation2 ==
        (startSaveFirst ? autoLoadGeneration : autoSaveGeneration)
      ) {
        await tryCatchIgnore(stop2);
      }
      if (
        generation1 ==
        (startSaveFirst ? autoSaveGeneration : autoLoadGeneration)
      ) {
        await tryCatchIgnore(stop1);
      }
      throw error;
    }
    return persister;
  };

  const stopAutoPersisting = async (
    stopSaveFirst = false,
  ): Promise<Persister<Persist>> => {
    const [call1, call2] = stopSaveFirst
      ? [stopAutoSave, stopAutoLoad]
      : [stopAutoLoad, stopAutoSave];
    await tryFinallyAsync(
      () => call1(),
      async () => {
        await call2();
      },
    );
    return persister;
  };

  const getStatus = (): StatusValues => status;

  const addStatusListener = (listener: StatusListener): Id =>
    addListener(listener, statusListeners);

  const delListener = (listenerId: Id): Store => {
    delListenerImpl(listenerId);
    return store;
  };

  const schedule = async (...actions: Action[]): Promise<Persister> => {
    let failed = false;
    let firstError: any;
    const completion = promiseNew<void>((resolve) =>
      !isEmpty(actions)
        ? arrayPush(
            mapGet(scheduleActions, scheduleId) as ScheduledAction[],
            ...arrayMap(actions, (action, index): ScheduledAction => {
              const last = index == size(actions) - 1;
              return [
                async () => {
                  let completeActiveAction!: () => void;
                  activeAction = promiseNew(
                    (resolve) => (completeActiveAction = resolve),
                  );
                  await tryFinallyAsync(
                    async () => {
                      try {
                        await tryCatch(action, onIgnoredError);
                      } catch (error) {
                        if (!failed) {
                          failed = true;
                          firstError = error;
                        }
                      }
                      if (last) {
                        resolve();
                      }
                    },
                    () => {
                      activeAction = undefined;
                      completeActiveAction();
                    },
                  );
                },
                last ? resolve : undefined,
                scheduleOwner,
              ];
            }),
          )
        : resolve(),
    );
    await run();
    await completion;
    if (failed) {
      throw firstError;
    }
    return persister;
  };

  const getStore = (): Store => store;

  const destroy = async (): Promise<Persister<Persist>> => {
    if (isUndefined(destroying)) {
      destroyed = 1;
      destroying = (async () => {
        const scheduledActions = mapGet(
          scheduleActions,
          scheduleId,
        ) as ScheduledAction[];
        const remainingActions = arrayFilter(
          scheduledActions,
          ([, complete, owner]) => {
            if (owner == scheduleOwner) {
              complete?.();
              return false;
            }
            return true;
          },
        );
        const actionToAwait = activeAction;
        arrayClear(scheduledActions);
        arrayPush(scheduledActions, ...remainingActions);
        await tryFinallyAsync(
          () =>
            tryFinallyAsync(
              () => tryFinallyAsync(stopAutoPersisting, () => actionToAwait),
              () => extraDestroy?.(),
            ),
          () => {
            const references =
              (mapGet(scheduleReferences, scheduleId) ?? 1) - 1;
            mapSet(scheduleReferences, scheduleId, references || undefined);
            pruneSchedule();
          },
        );
      })();
    }
    await destroying;
    return persister;
  };

  const getStats = (): PersisterStats => ({loads, saves});

  const persister: any = {
    load,
    startAutoLoad,
    stopAutoLoad,
    isAutoLoading,

    save,
    startAutoSave,
    stopAutoSave,
    isAutoSaving,

    startAutoPersisting,
    stopAutoPersisting,

    getStatus,
    addStatusListener,
    delListener,

    schedule,
    getStore,
    getStats,
    ...extra,
    destroy,
  };

  return objFreeze(persister as Persister<Persist>);
};
