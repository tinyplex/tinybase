// dist/persisters/persister-browser/index.js
var TINYBASE = "tinybase";
var EMPTY_STRING = "";
var STORAGE = "storage";
var UNDEFINED = "\uFFFC";
var promise = Promise;
var getIfNotFunction = (predicate) => (value, then, otherwise) => predicate(value) ? (
  /* istanbul ignore next */
  otherwise?.()
) : then(value);
var GLOBAL = globalThis;
var WINDOW = GLOBAL.window;
var addEventListener = (target, event, listener) => {
  target.addEventListener(event, listener);
  return () => target.removeEventListener(event, listener);
};
var isNullish = (thing) => thing == null;
var isUndefined = (thing) => thing === void 0;
var isNull = (thing) => thing === null;
var ifNotNullish = getIfNotFunction(isNullish);
var ifNotUndefined = getIfNotFunction(isUndefined);
var isArray = (thing) => Array.isArray(thing);
var size = (thing) => thing.length;
var isEmpty = (thing) => size(thing) == 0;
var test = (regex, subject) => regex.test(subject);
var promiseNew = (resolver) => new promise(resolver);
var ERROR_STORE_TYPE = 0;
var ERROR_CONTENT = 1;
var ERROR_MERGEABLE = 18;
var errorNew = (code, details) => new Error(
  TINYBASE + ":" + code + (isUndefined(details) ? EMPTY_STRING : (
    /* istanbul ignore next */
    ":" + details
  ))
);
var errorThrow = (code, details) => {
  throw errorNew(code, details);
};
var tryCatch = async (action, onError) => {
  try {
    return await action();
  } catch (error) {
    onError?.(error);
  }
};
var tryCatchIgnore = (action, onIgnoredError) => tryCatch(action, (error) => void tryCatch(() => onIgnoredError?.(error)));
var tryCatchSync = (action, onError) => {
  try {
    return action();
  } catch (error) {
    onError?.(error);
  }
};
var tryFinally = (action, finallyAction) => {
  try {
    return action();
  } finally {
    finallyAction();
  }
};
var tryFinallyAsync = async (action, finallyAction) => {
  try {
    return await action();
  } finally {
    await finallyAction();
  }
};
var arrayEvery = (array, cb) => array.every(cb);
var arrayIsEqual = (array1, array2) => size(array1) === size(array2) && arrayEvery(array1, (value1, index) => array2[index] === value1);
var arrayForEach = (array, cb) => array.forEach(cb);
var arrayMap = (array, cb) => array.map(cb);
var arrayFilter = (array, cb) => array.filter(cb);
var arrayClear = (array, to = size(array)) => array.splice(0, to);
var arrayPush = (array, ...values) => array.push(...values);
var arrayShift = (array) => array.shift();
var object = Object;
var getPrototypeOf = (obj) => object.getPrototypeOf(obj);
var isObject = (obj) => !isNullish(obj) && ifNotNullish(
  getPrototypeOf(obj),
  (objPrototype) => objPrototype == object.prototype || isNullish(getPrototypeOf(objPrototype)),
  /* istanbul ignore next */
  () => true
);
var objIds = object.keys;
var objFreeze = object.freeze;
var objSet = (obj, id, value) => {
  object.defineProperty(obj, id, {
    configurable: true,
    enumerable: true,
    value,
    writable: true
  });
  return value;
};
var objNew = (entries = []) => {
  const obj = object.create(null);
  arrayForEach(entries, ([id, value]) => objSet(obj, id, value));
  return obj;
};
var objForEach = (obj, cb) => arrayForEach(objIds(obj), (id) => cb(obj[id], id));
var objMap = (obj, cb) => {
  const mapped = objNew();
  objForEach(obj, (value, id) => objSet(mapped, id, cb(value, id)));
  return mapped;
};
var objSize = (obj) => size(objIds(obj));
var objIsEmpty = (obj) => isObject(obj) && objSize(obj) == 0;
var jsonString = JSON.stringify;
var jsonParse = JSON.parse;
var jsonStringWithUndefined = (obj) => jsonString(obj, (_key, value) => isUndefined(value) ? UNDEFINED : value);
var jsonParseWithUndefined = (str) => (
  // JSON.parse reviver removes properties with undefined values
  replaceUndefinedString(jsonParse(str))
);
var replaceUndefinedString = (obj) => obj === UNDEFINED ? void 0 : isArray(obj) ? arrayMap(obj, replaceUndefinedString) : isObject(obj) ? objMap(obj, replaceUndefinedString) : obj;
var collSize = (coll) => coll?.size ?? 0;
var collHas = (coll, keyOrValue) => coll?.has(keyOrValue) ?? false;
var collIsEmpty = (coll) => isUndefined(coll) || collSize(coll) == 0;
var collForEach = (coll, cb) => coll?.forEach(cb);
var collDel = (coll, keyOrValue) => coll?.delete(keyOrValue);
var map = Map;
var mapNew = (entries) => new map(entries);
var mapGet = (map2, key) => map2?.get(key);
var mapSet = (map2, key, value) => isUndefined(value) ? (collDel(map2, key), map2) : map2?.set(key, value);
var mapEnsure = (map2, key, getDefaultValue, hadExistingValue) => {
  let value = mapGet(map2, key);
  if (collHas(map2, key)) {
    hadExistingValue?.(value);
  } else {
    mapSet(map2, key, value = getDefaultValue());
  }
  return value;
};
var visitTree = (node, path, ensureLeaf, pruneLeaf, p = 0) => ifNotUndefined(
  (ensureLeaf ? mapEnsure : mapGet)(
    node,
    path[p],
    p > size(path) - 2 ? ensureLeaf : mapNew
  ),
  (nodeOrLeaf) => {
    if (p > size(path) - 2) {
      if (pruneLeaf?.(nodeOrLeaf)) {
        mapSet(node, path[p]);
      }
      return nodeOrLeaf;
    }
    const leaf = visitTree(nodeOrLeaf, path, ensureLeaf, pruneLeaf, p + 1);
    if (collIsEmpty(nodeOrLeaf)) {
      mapSet(node, path[p]);
    }
    return leaf;
  }
);
var INTEGER = /^\d+$/;
var getPoolFunctions = () => {
  const pool = [];
  let nextId = 0;
  return [
    (reuse) => (reuse ? arrayShift(pool) : null) ?? EMPTY_STRING + nextId++,
    (id) => {
      if (test(INTEGER, id) && size(pool) < 1e3) {
        arrayPush(pool, id);
      }
    }
  ];
};
var setNew = (entryOrEntries) => new Set(
  isArray(entryOrEntries) || isUndefined(entryOrEntries) ? entryOrEntries : [entryOrEntries]
);
var setAdd = (set, value) => set?.add(value);
var getWildcardedLeaves = (deepIdSet, path = [EMPTY_STRING]) => {
  const leaves = [];
  const deep = (node, p) => p == size(path) ? arrayPush(leaves, node) : isNull(path[p]) ? collForEach(node, (node2) => deep(node2, p + 1)) : arrayForEach([path[p], null], (id) => deep(mapGet(node, id), p + 1));
  deep(deepIdSet, 0);
  return leaves;
};
var getListenerFunctions = (getThing) => {
  let thing;
  const [getId, releaseId] = getPoolFunctions();
  const allListeners = mapNew();
  const addListener = (listener, idSetNode, path, pathGetters = [], extraArgsGetter = () => []) => {
    thing ??= getThing();
    const id = getId(1);
    mapSet(allListeners, id, [
      listener,
      idSetNode,
      path,
      pathGetters,
      extraArgsGetter
    ]);
    setAdd(visitTree(idSetNode, path ?? [EMPTY_STRING], setNew), id);
    return id;
  };
  const callListenersImpl = (continueAfterError, idSetNode, ids, extraArgs) => {
    let errorToThrow;
    let failed = false;
    arrayForEach(
      getWildcardedLeaves(idSetNode, ids),
      (set) => collForEach(set, (id) => {
        const callListener2 = () => mapGet(allListeners, id)[0](thing, ...ids ?? [], ...extraArgs);
        if (continueAfterError) {
          tryCatchSync(callListener2, (error) => {
            if (!failed) {
              errorToThrow = error;
            }
            failed = true;
          });
        } else {
          callListener2();
        }
      })
    );
    if (failed) {
      throw errorToThrow;
    }
  };
  const callListeners = (idSetNode, ids, ...extraArgs) => callListenersImpl(false, idSetNode, ids, extraArgs);
  const callListenersThenThrow = (idSetNode, ids, ...extraArgs) => callListenersImpl(true, idSetNode, ids, extraArgs);
  const delListener = (id) => ifNotUndefined(mapGet(allListeners, id), ([, idSetNode, idOrNulls]) => {
    visitTree(idSetNode, idOrNulls ?? [EMPTY_STRING], void 0, (idSet) => {
      collDel(idSet, id);
      return collIsEmpty(idSet) ? 1 : 0;
    });
    mapSet(allListeners, id);
    releaseId(id);
    return idOrNulls;
  });
  const callListener = (id) => ifNotUndefined(
    mapGet(allListeners, id),
    ([listener, , path = [], pathGetters, extraArgsGetter]) => {
      const callWithIds = (...ids) => {
        const index = size(ids);
        if (index == size(path)) {
          listener(thing, ...ids, ...extraArgsGetter(ids));
        } else if (isNull(path[index])) {
          arrayForEach(
            pathGetters[index]?.(...ids) ?? [],
            (id2) => callWithIds(...ids, id2)
          );
        } else {
          callWithIds(...ids, path[index]);
        }
      };
      callWithIds();
    }
  );
  return [
    addListener,
    callListeners,
    delListener,
    callListener,
    callListenersThenThrow
  ];
};
var scheduleRunning = mapNew();
var scheduleActions = mapNew();
var scheduleReferences = mapNew();
var getStoreFunctions = (persist = 1, store, isSynchronizer) => persist != 1 && store.isMergeable() ? [
  1,
  store.__[1],
  () => store.__[2](!isSynchronizer),
  ([[changedTables], [changedValues]]) => !objIsEmpty(changedTables) || !objIsEmpty(changedValues),
  store.setDefaultContent
] : persist != 2 ? [
  0,
  store._[7],
  store._[8],
  ([changedTables, changedValues]) => !objIsEmpty(changedTables) || !objIsEmpty(changedValues),
  store.setContent
] : errorThrow(ERROR_STORE_TYPE);
var createCustomPersister = (store, getPersisted, setPersisted, addPersisterListener, delPersisterListener, onIgnoredError, persist, extra = {}, isSynchronizer = 0, scheduleId = []) => {
  let status = 0;
  let loads = 0;
  let saves = 0;
  let autoLoadHandle;
  let autoLoadPromise;
  let autoLoadGeneration = 0;
  let pendingAutoLoads = 0;
  let pendingScheduledAutoLoads = 0;
  let autoLoadAfterSaveGeneration = 0;
  let autoSaveListenerId;
  let autoSaveGeneration = 0;
  let applying = 0;
  let saveSkipped = 0;
  let savesInFlight = 0;
  let saving;
  let destroyed = 0;
  let destroying;
  let activeAction;
  const scheduleOwner = {};
  const extraDestroy = extra.destroy;
  mapEnsure(scheduleRunning, scheduleId, () => 0);
  mapEnsure(scheduleActions, scheduleId, () => []);
  mapSet(
    scheduleReferences,
    scheduleId,
    (mapGet(scheduleReferences, scheduleId) ?? 0) + 1
  );
  const statusListeners = mapNew();
  const [
    isMergeableStore,
    getContent,
    getChanges,
    hasChanges,
    setDefaultContent
  ] = getStoreFunctions(persist, store, isSynchronizer);
  const [addListener, callListeners, delListenerImpl] = getListenerFunctions(
    () => persister
  );
  const setStatus = (newStatus) => {
    if (newStatus != status) {
      status = newStatus;
      callListeners(statusListeners, void 0, status);
    }
  };
  const run = async () => {
    if (!mapGet(scheduleRunning, scheduleId)) {
      mapSet(scheduleRunning, scheduleId, 1);
      const scheduledActions = mapGet(scheduleActions, scheduleId);
      let actionIndex = 0;
      await tryFinallyAsync(
        async () => {
          while (actionIndex < size(scheduledActions)) {
            const scheduledAction = scheduledActions[actionIndex++];
            scheduledAction[2] = void 0;
            await scheduledAction[0]();
          }
        },
        () => {
          arrayClear(scheduledActions, actionIndex);
          mapSet(scheduleRunning, scheduleId, 0);
          pruneSchedule();
        }
      );
      if (!isEmpty(scheduledActions)) {
        await run();
      }
    }
  };
  const pruneSchedule = () => {
    if (!mapGet(scheduleReferences, scheduleId) && !mapGet(scheduleRunning, scheduleId) && isEmpty(mapGet(scheduleActions, scheduleId) ?? [])) {
      mapSet(scheduleRunning, scheduleId);
      mapSet(scheduleActions, scheduleId);
      mapSet(scheduleReferences, scheduleId);
    }
  };
  const setContentOrChanges = (contentOrChanges) => whileApplying(() => {
    if (isMergeableStore && isArray(contentOrChanges?.[0])) {
      if (!(contentOrChanges?.[2] === 1 || !arrayIsEqual(store.getMergeableContentHashes(), [0, 0]) ? store.__[4] : store.__[3])(contentOrChanges, !isSynchronizer)) {
        onIgnoredError?.(errorNew(ERROR_MERGEABLE));
      }
    } else {
      (contentOrChanges?.[2] === 1 ? store._[10] : store._[9])(
        contentOrChanges
      );
    }
  });
  const whileApplying = (action) => {
    applying++;
    tryFinally(action, () => applying--);
  };
  const startAgain = (initialContent) => {
    setStatus(
      1
      /* Loading */
    );
    loads++;
    tryFinally(
      () => whileApplying(
        () => store.transaction(() => {
          if (isMergeableStore) {
            store.setMergeableContent([
              [{}, EMPTY_STRING, 0],
              [{}, EMPTY_STRING, 0]
            ]);
          } else {
            store.setContent([{}, {}]);
          }
          if (initialContent) {
            setDefaultContent(initialContent);
          }
        })
      ),
      () => setStatus(
        0
        /* Idle */
      )
    );
  };
  const saveAfterLoading = async () => {
    const wasSaveSkipped = saveSkipped;
    saveSkipped = 0;
    if (isAutoSaving() && (store.__?.[0]?.() || wasSaveSkipped)) {
      await save();
    }
  };
  const trackAutoLoadPromise = (newAutoLoadPromise) => tryFinallyAsync(
    () => autoLoadPromise = newAutoLoadPromise,
    () => {
      if (autoLoadPromise == newAutoLoadPromise) {
        autoLoadPromise = void 0;
      }
    }
  );
  const load = async (initialContent) => {
    while (status == 2) {
      await tryCatch(() => saving);
    }
    await tryFinallyAsync(
      async () => {
        setStatus(
          1
          /* Loading */
        );
        loads++;
        await schedule(
          () => tryCatch(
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
            }
          )
        );
      },
      () => setStatus(
        0
        /* Idle */
      )
    );
    await saveAfterLoading();
    return persister;
  };
  const runAutoLoadAfterSave = async () => {
    const generation = autoLoadAfterSaveGeneration;
    autoLoadAfterSaveGeneration = 0;
    if (generation && generation == autoLoadGeneration && !destroyed) {
      if (status == 2) {
        autoLoadAfterSaveGeneration = generation;
      } else {
        await load();
      }
    }
  };
  const startAutoLoad = async (initialContent) => {
    const generation = ++autoLoadGeneration;
    let initialLoadPending = true;
    await stopAutoLoad(true);
    if (generation == autoLoadGeneration && !destroyed) {
      const listenerPromise = tryCatch(async () => {
        const handle = await addPersisterListener(
          async (content, changes, deleted) => {
            if (generation == autoLoadGeneration && !destroyed) {
              if (deleted) {
                await schedule(() => startAgain(initialContent));
              } else if (changes || content) {
                const shouldSchedule = initialLoadPending || status == 2 || !!pendingScheduledAutoLoads;
                pendingAutoLoads++;
                if (shouldSchedule) {
                  pendingScheduledAutoLoads++;
                }
                await tryFinallyAsync(
                  async () => {
                    setStatus(
                      1
                      /* Loading */
                    );
                    loads++;
                    await (shouldSchedule ? schedule(() => setContentOrChanges(changes ?? content)) : tryFinally(
                      () => setContentOrChanges(changes ?? content),
                      () => setStatus(
                        0
                        /* Idle */
                      )
                    ));
                  },
                  () => {
                    if (shouldSchedule) {
                      pendingScheduledAutoLoads--;
                    }
                    if (!--pendingAutoLoads) {
                      setStatus(
                        0
                        /* Idle */
                      );
                    }
                  }
                );
                if (!pendingAutoLoads) {
                  await saveAfterLoading();
                }
              } else if (status == 2) {
                autoLoadAfterSaveGeneration = generation;
              } else {
                await load();
              }
            }
          }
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
          }
        );
      }
    }
    return persister;
  };
  const stopAutoLoad = async (keepGeneration = false) => {
    autoLoadAfterSaveGeneration = 0;
    if (!keepGeneration) {
      autoLoadGeneration++;
    }
    const listenerPromise = autoLoadPromise;
    const handle = autoLoadHandle;
    autoLoadHandle = void 0;
    await trackAutoLoadPromise(
      tryFinallyAsync(
        async () => {
          await listenerPromise;
        },
        async () => {
          if (!isUndefined(handle)) {
            await tryCatch(() => delPersisterListener(handle), onIgnoredError);
          }
        }
      )
    );
    return persister;
  };
  const isAutoLoading = () => !isUndefined(autoLoadHandle);
  const save = async (changes) => {
    if (status != 1) {
      const thisSave = saving = tryFinallyAsync(
        async () => {
          savesInFlight++;
          setStatus(
            2
            /* Saving */
          );
          saves++;
          await schedule(
            () => tryCatch(() => setPersisted(getContent, changes), onIgnoredError)
          );
        },
        () => {
          if (!--savesInFlight) {
            setStatus(
              0
              /* Idle */
            );
          }
        }
      );
      await tryFinallyAsync(() => thisSave, runAutoLoadAfterSave);
    }
    return persister;
  };
  const startAutoSave = async () => {
    const generation = ++autoSaveGeneration;
    await stopAutoSave(true);
    if (generation == autoSaveGeneration && !destroyed) {
      await save();
      if (generation == autoSaveGeneration && !destroyed) {
        autoSaveListenerId = store.addDidFinishTransactionListener(() => {
          if (generation == autoSaveGeneration && !destroyed) {
            const changes = getChanges();
            if (hasChanges(changes)) {
              if (status == 1 && !applying) {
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
  const stopAutoSave = async (keepGeneration = false) => {
    if (!keepGeneration) {
      autoSaveGeneration++;
    }
    const listenerId = autoSaveListenerId;
    autoSaveListenerId = void 0;
    saveSkipped = 0;
    if (!isUndefined(listenerId)) {
      store.delListener(listenerId);
    }
    return persister;
  };
  const isAutoSaving = () => !isUndefined(autoSaveListenerId);
  const startAutoPersisting = async (initialContent, startSaveFirst = false) => {
    const [call1, call2, stop1, stop2] = startSaveFirst ? [startAutoSave, startAutoLoad, stopAutoSave, stopAutoLoad] : [startAutoLoad, startAutoSave, stopAutoLoad, stopAutoSave];
    const start1 = call1(initialContent);
    const generation1 = startSaveFirst ? autoSaveGeneration : autoLoadGeneration;
    await start1;
    const start2 = call2(initialContent);
    const generation2 = startSaveFirst ? autoLoadGeneration : autoSaveGeneration;
    try {
      await start2;
    } catch (error) {
      if (generation2 == (startSaveFirst ? autoLoadGeneration : autoSaveGeneration)) {
        await tryCatchIgnore(stop2);
      }
      if (generation1 == (startSaveFirst ? autoSaveGeneration : autoLoadGeneration)) {
        await tryCatchIgnore(stop1);
      }
      throw error;
    }
    return persister;
  };
  const stopAutoPersisting = async (stopSaveFirst = false) => {
    const [call1, call2] = stopSaveFirst ? [stopAutoSave, stopAutoLoad] : [stopAutoLoad, stopAutoSave];
    await tryFinallyAsync(
      () => call1(),
      async () => {
        await call2();
      }
    );
    return persister;
  };
  const getStatus = () => status;
  const addStatusListener = (listener) => addListener(listener, statusListeners);
  const delListener = (listenerId) => {
    delListenerImpl(listenerId);
    return store;
  };
  const schedule = async (...actions) => {
    let failed = false;
    let firstError;
    const completion = promiseNew(
      (resolve) => !isEmpty(actions) ? arrayPush(
        mapGet(scheduleActions, scheduleId),
        ...arrayMap(actions, (action, index) => {
          const last = index == size(actions) - 1;
          return [
            async () => {
              let completeActiveAction;
              activeAction = promiseNew(
                (resolve2) => completeActiveAction = resolve2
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
                  activeAction = void 0;
                  completeActiveAction();
                }
              );
            },
            last ? resolve : void 0,
            scheduleOwner
          ];
        })
      ) : resolve()
    );
    await run();
    await completion;
    if (failed) {
      throw firstError;
    }
    return persister;
  };
  const getStore = () => store;
  const destroy = async () => {
    if (isUndefined(destroying)) {
      destroyed = 1;
      destroying = (async () => {
        const scheduledActions = mapGet(scheduleActions, scheduleId);
        const remainingActions = arrayFilter(
          scheduledActions,
          ([, complete, owner]) => {
            if (owner == scheduleOwner) {
              complete?.();
              return false;
            }
            return true;
          }
        );
        const actionToAwait = activeAction;
        arrayClear(scheduledActions);
        arrayPush(scheduledActions, ...remainingActions);
        await tryFinallyAsync(
          () => tryFinallyAsync(
            () => tryFinallyAsync(stopAutoPersisting, () => actionToAwait),
            () => extraDestroy?.()
          ),
          () => {
            const references = (mapGet(scheduleReferences, scheduleId) ?? 1) - 1;
            mapSet(scheduleReferences, scheduleId, references || void 0);
            pruneSchedule();
          }
        );
      })();
    }
    await destroying;
    return persister;
  };
  const getStats = () => ({ loads, saves });
  const persister = {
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
    destroy
  };
  return objFreeze(persister);
};
var createStoragePersister = (store, storageName, storage, onIgnoredError) => {
  const getPersisted = async () => ifNotNullish(storage.getItem(storageName), jsonParseWithUndefined);
  const setPersisted = async (getContent) => storage.setItem(storageName, jsonStringWithUndefined(getContent()));
  const addPersisterListener = (listener) => addEventListener(WINDOW, STORAGE, (event) => {
    if (event.storageArea === storage && (event.key === storageName || isNull(event.key))) {
      void tryCatchIgnore(
        () => isNull(event.newValue) && isNull(storage.getItem(storageName)) ? (
          // Deleted in another tab: start again, never save it back.
          listener(void 0, void 0, 1)
        ) : listener(jsonParseWithUndefined(event.newValue)),
        onIgnoredError
      );
    }
  });
  const delPersisterListener = (removeListener) => removeListener();
  return createCustomPersister(
    store,
    getPersisted,
    setPersisted,
    addPersisterListener,
    delPersisterListener,
    onIgnoredError,
    3,
    // StoreOrMergeableStore,
    { getStorageName: () => storageName }
  );
};
var createLocalPersister = (store, storageName, onIgnoredError) => createStoragePersister(store, storageName, localStorage, onIgnoredError);
var createSessionPersister = (store, storageName, onIgnoredError) => createStoragePersister(store, storageName, sessionStorage, onIgnoredError);
var createOpfsPersister = (store, handle, onIgnoredError) => {
  const getPersisted = async () => jsonParseWithUndefined(await (await handle.getFile()).text());
  const setPersisted = async (getContent) => {
    const writable = await handle.createWritable();
    let written = 0;
    await tryFinallyAsync(
      async () => {
        await writable.write(jsonStringWithUndefined(getContent()));
        written = 1;
      },
      async () => {
        if (written) {
          await writable.close();
        } else {
          await tryCatch(() => writable.abort());
        }
      }
    );
  };
  const addPersisterListener = async (listener) => {
    const observer = new FileSystemObserver(() => listener());
    await observer.observe(handle);
    return observer;
  };
  const delPersisterListener = (observer) => observer?.disconnect();
  return createCustomPersister(
    store,
    getPersisted,
    setPersisted,
    addPersisterListener,
    delPersisterListener,
    onIgnoredError,
    3,
    // StoreOrMergeableStore,
    { getHandle: () => handle }
  );
};
export {
  createLocalPersister,
  createOpfsPersister,
  createSessionPersister
};
