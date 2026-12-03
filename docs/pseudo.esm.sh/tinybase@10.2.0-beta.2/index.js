// dist/index.js
var getTypeOf = (thing) => typeof thing;
var TINYBASE = "tinybase";
var EMPTY_STRING = "";
var STRING = getTypeOf(EMPTY_STRING);
var BOOLEAN = getTypeOf(true);
var NUMBER = getTypeOf(0);
var FUNCTION = getTypeOf(getTypeOf);
var OBJECT = "object";
var ARRAY = "array";
var TYPE = "type";
var ENUM = "enum";
var DEFAULT = "default";
var ALLOW_NULL = "allowNull";
var NULL = "null";
var SUM = "sum";
var AVG = "avg";
var MIN = "min";
var MAX = "max";
var LISTENER = "Listener";
var RESULT = "Result";
var GET = "get";
var SET = "set";
var ADD = "add";
var DEL = "del";
var HAS = "Has";
var IDS = "Ids";
var TABLE = "Table";
var TABLES = TABLE + "s";
var TABLE_IDS = TABLE + IDS;
var ROW = "Row";
var ROW_COUNT = ROW + "Count";
var ROW_IDS = ROW + IDS;
var SORTED_ROW_IDS = "Sorted" + ROW + IDS;
var CELL = "Cell";
var CELL_IDS = CELL + IDS;
var VALUE = "Value";
var VALUES = VALUE + "s";
var VALUE_IDS = VALUE + IDS;
var TRANSACTION = "Transaction";
var REQUIRED = "required";
var UNDEFINED = "\uFFFC";
var JSON_PREFIX = "\uFFFD";
var id = (key) => EMPTY_STRING + key;
var strStartsWith = (str, prefix) => str.startsWith(prefix);
var strEndsWith = (str, suffix) => str.endsWith(suffix);
var strSplit = (str, separator = EMPTY_STRING, limit) => str.split(separator, limit);
var math = Math;
var getIfNotFunction = (predicate) => (value, then, otherwise) => predicate(value) ? (
  /* istanbul ignore next */
  otherwise?.()
) : then(value);
var GLOBAL = globalThis;
var mathMax = math.max;
var mathMin = math.min;
var mathFloor = math.floor;
var mathRandom = math.random;
var infinity = Infinity;
var isFiniteNumber = isFinite;
var isInstanceOf = (thing, cls) => thing instanceof cls;
var isNullish = (thing) => thing == null;
var isUndefined = (thing) => thing === void 0;
var isNull = (thing) => thing === null;
var isTrue = (thing) => thing === true;
var isFalse = (thing) => thing === false;
var ifNotNullish = getIfNotFunction(isNullish);
var ifNotUndefined = getIfNotFunction(isUndefined);
var isTypeStringOrBoolean = (type) => type == STRING || type == BOOLEAN;
var isString = (thing) => getTypeOf(thing) == STRING;
var isNumber = (thing) => getTypeOf(thing) == NUMBER;
var isFunction = (thing) => getTypeOf(thing) == FUNCTION;
var isArray = (thing) => Array.isArray(thing);
var slice = (arrayOrString, start, end) => arrayOrString.slice(start, end);
var size = (thing) => thing.length;
var isEmpty = (thing) => size(thing) == 0;
var test = (regex, subject) => regex.test(subject);
var getUndefined = () => void 0;
var getArg = (value) => value;
var structuredClone = GLOBAL.structuredClone;
var arrayHas = (array, value) => array.includes(value);
var arrayEvery = (array, cb) => array.every(cb);
var arrayIsEqual = (array1, array2) => size(array1) === size(array2) && arrayEvery(array1, (value1, index) => array2[index] === value1);
var arrayIsSorted = (array, sorter) => arrayEvery(
  array,
  (value, index) => index == 0 || sorter(array[index - 1], value) <= 0
);
var arraySort = (array, sorter) => array.sort(sorter);
var arrayForEach = (array, cb) => array.forEach(cb);
var arrayMap = (array, cb) => array.map(cb);
var arraySum = (array) => arrayReduce(array, (i, j) => i + j, 0);
var arrayMax = (array) => arrayReduce(array, (maximum, value) => mathMax(maximum, value), -infinity);
var arrayMin = (array) => arrayReduce(array, (minimum, value) => mathMin(minimum, value), infinity);
var arrayReduce = (array, cb, initial) => array.reduce(cb, initial);
var arrayFilter = (array, cb) => array.filter(cb);
var arrayClear = (array, to = size(array)) => array.splice(0, to);
var arrayPush = (array, ...values) => array.push(...values);
var arrayPop = (array) => array.pop();
var arrayUnshift = (array, ...values) => array.unshift(...values);
var arrayShift = (array) => array.shift();
var object = Object;
var getPrototypeOf = (obj) => object.getPrototypeOf(obj);
var objFrozen = object.isFrozen;
var objEntries = object.entries;
var isObject = (obj) => !isNullish(obj) && ifNotNullish(
  getPrototypeOf(obj),
  (objPrototype) => objPrototype == object.prototype || isNullish(getPrototypeOf(objPrototype)),
  /* istanbul ignore next */
  () => true
);
var objIds = object.keys;
var objFreeze = object.freeze;
var objHas = (obj, id2) => object.hasOwn(obj, id2);
var objGet = (obj, id2) => ifNotUndefined(
  obj,
  (obj2) => ifNotUndefined(object.getOwnPropertyDescriptor(obj2, id2), () => obj2[id2])
);
var objSet = (obj, id2, value) => {
  object.defineProperty(obj, id2, {
    configurable: true,
    enumerable: true,
    value,
    writable: true
  });
  return value;
};
var objNew = (entries = []) => {
  const obj = object.create(null);
  arrayForEach(entries, ([id2, value]) => objSet(obj, id2, value));
  return obj;
};
var objDel = (obj, id2) => {
  delete obj[id2];
  return obj;
};
var objForEach = (obj, cb) => arrayForEach(objIds(obj), (id2) => cb(obj[id2], id2));
var objEvery = (obj, cb) => {
  for (const id2 in obj) {
    if (objHas(obj, id2) && !cb(obj[id2], id2)) {
      return false;
    }
  }
  return true;
};
var objMap = (obj, cb) => {
  const mapped = objNew();
  objForEach(obj, (value, id2) => objSet(mapped, id2, cb(value, id2)));
  return mapped;
};
var objMap2 = (obj, cb) => objMap(obj, (obj2) => objMap(obj2, cb));
var objMap3 = (obj, cb) => objMap(obj, (obj2) => objMap2(obj2, cb));
var objSize = (obj) => size(objIds(obj));
var objIsEmpty = (obj) => isObject(obj) && objSize(obj) == 0;
var objIsEqual = (obj1, obj2, isEqual = (value1, value2) => value1 === value2) => objSize(obj1) === objSize(obj2) && objEvery(
  obj1,
  (value1, index) => objHas(obj2, index) ? isObject(value1) ? (
    /* istanbul ignore next */
    isObject(obj2[index]) ? objIsEqual(obj2[index], value1, isEqual) : false
  ) : isEqual(value1, obj2[index]) : false
);
var objEnsure = (obj, id2, getDefaultValue) => {
  if (!objHas(obj, id2)) {
    objSet(obj, id2, getDefaultValue());
  }
  return obj[id2];
};
var objValidate = (obj, validateChild, onInvalidObj) => {
  if (isNullish(obj) || !isObject(obj) || objIsEmpty(obj) || objFrozen(obj)) {
    onInvalidObj?.();
    return false;
  }
  objForEach(obj, (child, id2) => {
    if (!validateChild(child, id2)) {
      objDel(obj, id2);
    }
  });
  return !objIsEmpty(obj);
};
var jsonString = JSON.stringify;
var jsonParse = JSON.parse;
var jsonStringWithMap = (obj) => jsonString(
  obj,
  (_key, value) => isInstanceOf(value, Map) ? objNew([...value]) : value
);
var jsonStringWithUndefined = (obj) => jsonString(obj, (_key, value) => isUndefined(value) ? UNDEFINED : value);
var jsonParseWithUndefined = (str) => (
  // JSON.parse reviver removes properties with undefined values
  replaceUndefinedString(jsonParse(str))
);
var replaceUndefinedString = (obj) => obj === UNDEFINED ? void 0 : isArray(obj) ? arrayMap(obj, replaceUndefinedString) : isObject(obj) ? objMap(obj, replaceUndefinedString) : obj;
var getCellOrValueType = (cellOrValue) => {
  if (isNull(cellOrValue)) {
    return NULL;
  }
  if (isArray(cellOrValue)) {
    return ARRAY;
  }
  if (isObject(cellOrValue)) {
    return OBJECT;
  }
  const type = getTypeOf(cellOrValue);
  return isTypeStringOrBoolean(type) || type == NUMBER && isFiniteNumber(cellOrValue) ? type : void 0;
};
var isCellOrValueOrUndefined = (cellOrValue) => isUndefined(cellOrValue) || !isUndefined(getCellOrValueType(cellOrValue));
var isJsonType = (type) => type == OBJECT || type == ARRAY;
var isCellOrValueSchemaType = (type) => isTypeStringOrBoolean(type) || type == NUMBER || isJsonType(type);
var isCellOrValueSchemaTypes = (types) => isArray(types) ? !isUndefined(types[0]) && arrayEvery(types, isCellOrValueSchemaType) : isCellOrValueSchemaType(types);
var cellOrValueSchemaTypeIncludes = (types, type) => isArray(types) ? arrayHas(types, type) : types == type;
var encodeIfJson = (value) => isObject(value) || isArray(value) ? JSON_PREFIX + jsonString(value) : value;
var isEncodedJson = (value) => isString(value) && value[0] == JSON_PREFIX;
var isReservedString = (value, encoded = 0) => value === UNDEFINED || !encoded && isEncodedJson(value);
var decodeIfJson = (raw, _id, encoded) => !encoded && isEncodedJson(raw) ? jsonParse(slice(raw, 1)) : raw;
var collSizeN = (collSizer) => (coll) => {
  let total = 0;
  for (const child of coll.values()) {
    total += collSizer(child);
  }
  return total;
};
var collSize = (coll) => coll?.size ?? 0;
var collSize2 = collSizeN(collSize);
var collSize3 = collSizeN(collSize2);
var collSize4 = collSizeN(collSize3);
var collHas = (coll, keyOrValue) => coll?.has(keyOrValue) ?? false;
var collIsEmpty = (coll) => isUndefined(coll) || collSize(coll) == 0;
var collValues = (coll) => [...coll?.values() ?? []];
var collEvery = (coll, cb) => {
  for (const [key, value] of coll?.entries() ?? []) {
    if (!cb(value, key)) {
      return false;
    }
  }
  return true;
};
var collClear = (coll) => coll.clear();
var collForEach = (coll, cb) => coll?.forEach(cb);
var collDel = (coll, keyOrValue) => coll?.delete(keyOrValue);
var ERROR_HLC = 13;
var ERROR_QUERY_SELECT_ALL_CYCLE = 16;
var errorNew = (code, details) => new Error(
  TINYBASE + ":" + code + (isUndefined(details) ? EMPTY_STRING : (
    /* istanbul ignore next */
    ":" + details
  ))
);
var errorThrow = (code, details) => {
  throw errorNew(code, details);
};
var tryReturn = (tryF, catchReturn) => {
  try {
    return tryF();
  } catch {
    return catchReturn;
  }
};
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
var map = Map;
var mapNew = (entries) => new map(entries);
var weakMapNew = () => /* @__PURE__ */ new WeakMap();
var mapKeys = (map2) => [...map2?.keys() ?? []];
var mapGet = (map2, key) => map2?.get(key);
var mapForEach = (map2, cb) => collForEach(map2, (value, key) => cb(key, value));
var mapMap = (coll, cb) => {
  const mapped = [];
  mapForEach(coll, (key, value) => arrayPush(mapped, cb(value, key)));
  return mapped;
};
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
var mapMatch = (map2, obj, set, del = mapSet) => {
  objForEach(obj, (value, id2) => set(map2, id2, value));
  mapForEach(map2, (id2) => objHas(obj, id2) ? 0 : del(map2, id2));
  return map2;
};
var mapToObj = (map2, valueMapper, excludeMapValue, excludeObjValue) => {
  const obj = objNew();
  collForEach(map2, (mapValue, id2) => {
    if (!excludeMapValue?.(mapValue, id2)) {
      const objValue = valueMapper ? valueMapper(mapValue, id2) : mapValue;
      if (!excludeObjValue?.(objValue)) {
        objSet(obj, id2, objValue);
      }
    }
  });
  return obj;
};
var mapToObj2 = (map2, valueMapper, excludeMapValue) => mapToObj(
  map2,
  (childMap) => mapToObj(childMap, valueMapper, excludeMapValue),
  collIsEmpty,
  objIsEmpty
);
var mapToObj3 = (map2, valueMapper, excludeMapValue) => mapToObj(
  map2,
  (childMap) => mapToObj2(childMap, valueMapper, excludeMapValue),
  collIsEmpty,
  objIsEmpty
);
var mapClone = (map2, mapValue) => {
  const map22 = mapNew();
  collForEach(map2, (value, key) => map22.set(key, mapValue?.(value) ?? value));
  return map22;
};
var mapClone2 = (map2) => mapClone(map2, mapClone);
var mapClone3 = (map2) => mapClone(map2, mapClone2);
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
var setNew = (entryOrEntries) => new Set(
  isArray(entryOrEntries) || isUndefined(entryOrEntries) ? entryOrEntries : [entryOrEntries]
);
var setAdd = (set, value) => set?.add(value);
var sortKeyIsEqual = (sortKey1, sortKey2) => sortKey1 === sortKey2 || (isObject(sortKey1) || isArray(sortKey1)) && jsonString(sortKey1) === jsonString(sortKey2);
var getDefinableFunctions = (store, getDefaultThing, validateRowValue, addListener, callListeners) => {
  const hasRow = store.hasRow;
  const tableIds = mapNew();
  const things = mapNew();
  const thingIdListeners = mapNew();
  const allRowValues = mapNew();
  const allSortKeys = mapNew();
  const storeListenerIds = mapNew();
  const getStore = () => store;
  const getThingIds = () => mapKeys(tableIds);
  const forEachThing = (cb) => mapForEach(things, cb);
  const hasThing = (id2) => collHas(things, id2);
  const getTableId = (id2) => mapGet(tableIds, id2);
  const getThing = (id2) => mapGet(things, id2);
  const setThing = (id2, thing) => mapSet(things, id2, thing);
  const addStoreListeners = (id2, ...listenerIds) => {
    const set = mapEnsure(storeListenerIds, id2, setNew);
    arrayForEach(listenerIds, (listenerId) => setAdd(set, listenerId));
  };
  const delStoreListeners = (id2) => ifNotUndefined(mapGet(storeListenerIds, id2), (allListenerIds) => {
    collForEach(allListenerIds, (listenerId) => {
      store.delListener(listenerId);
      collDel(allListenerIds, listenerId);
    });
    mapSet(storeListenerIds, id2);
  });
  const setDefinition = (id2, tableId) => {
    const hadDefinition = collHas(tableIds, id2);
    mapSet(tableIds, id2, tableId);
    if (!hadDefinition) {
      mapSet(things, id2, getDefaultThing());
      mapSet(allRowValues, id2, mapNew());
      mapSet(allSortKeys, id2, mapNew());
      tryCatchSync(
        () => callListeners(thingIdListeners),
        (error) => {
          mapSet(tableIds, id2);
          mapSet(things, id2);
          mapSet(allRowValues, id2);
          mapSet(allSortKeys, id2);
          throw error;
        }
      );
    }
  };
  const setDefinitionAndListen = (id2, tableId, onChanged, getRowValue, getSortKey) => {
    setDefinition(id2, tableId);
    const changedRowValues = mapNew();
    const changedSortKeys = mapNew();
    const rowValues = mapGet(allRowValues, id2);
    const sortKeys = mapGet(allSortKeys, id2);
    if (isUndefined(getSortKey)) {
      collClear(sortKeys);
    }
    const processRow = (rowId) => {
      const getCell = (cellId) => store.getCell(tableId, rowId, cellId);
      const oldRowValue = mapGet(rowValues, rowId);
      const newRowValue = hasRow(tableId, rowId) ? validateRowValue(getRowValue(getCell, rowId)) : void 0;
      if (!(oldRowValue === newRowValue || isArray(oldRowValue) && isArray(newRowValue) && arrayIsEqual(oldRowValue, newRowValue))) {
        mapSet(changedRowValues, rowId, [oldRowValue, newRowValue]);
      }
      if (!isUndefined(getSortKey)) {
        const oldSortKey = mapGet(sortKeys, rowId);
        const newSortKey = hasRow(tableId, rowId) ? getSortKey(getCell, rowId) : void 0;
        if (!sortKeyIsEqual(oldSortKey, newSortKey)) {
          mapSet(changedSortKeys, rowId, [newSortKey]);
        }
      }
    };
    const processTable = (force) => {
      onChanged(
        () => {
          collForEach(
            changedRowValues,
            ([, newRowValue], rowId) => mapSet(rowValues, rowId, newRowValue)
          );
          collForEach(
            changedSortKeys,
            ([newSortKey], rowId) => mapSet(sortKeys, rowId, newSortKey)
          );
        },
        changedRowValues,
        changedSortKeys,
        rowValues,
        sortKeys,
        force
      );
      collClear(changedRowValues);
      collClear(changedSortKeys);
    };
    const processAll = () => {
      mapForEach(rowValues, processRow);
      if (store.hasTable(tableId)) {
        arrayForEach(store.getRowIds(tableId), (rowId) => {
          if (!collHas(rowValues, rowId)) {
            processRow(rowId);
          }
        });
      }
      processTable(true);
    };
    processAll();
    delStoreListeners(id2);
    addStoreListeners(
      id2,
      store.addRowListener(
        tableId,
        null,
        (_store, _tableId, rowId) => processRow(rowId)
      ),
      store.addTableListener(tableId, () => processTable())
    );
    const listenerIds = mapGet(storeListenerIds, id2);
    store._[11](
      () => mapGet(storeListenerIds, id2) === listenerIds ? processAll() : 0
    );
  };
  const delDefinition = (id2) => {
    if (collHas(tableIds, id2)) {
      mapSet(tableIds, id2);
      mapSet(things, id2);
      mapSet(allRowValues, id2);
      mapSet(allSortKeys, id2);
      delStoreListeners(id2);
      callListeners(thingIdListeners);
    }
  };
  const addThingIdsListener = (listener) => addListener(listener, thingIdListeners);
  const destroy = () => mapForEach(storeListenerIds, delDefinition);
  return [
    getStore,
    getThingIds,
    forEachThing,
    hasThing,
    getTableId,
    getThing,
    setThing,
    setDefinition,
    setDefinitionAndListen,
    delDefinition,
    addThingIdsListener,
    destroy
  ];
};
var getRowCellFunction = (getRowCell, defaultCellValue) => isString(getRowCell) ? (getCell) => getCell(getRowCell) : getRowCell ?? (() => defaultCellValue ?? EMPTY_STRING);
var getCreateFunction = (getFunction, initFunction) => {
  const thingsByStore = weakMapNew();
  return (store) => {
    if (!thingsByStore.has(store)) {
      const thing2 = getFunction(store, () => {
        if (thingsByStore.get(store) === thing2) {
          thingsByStore.delete(store);
          return true;
        }
        return false;
      });
      thingsByStore.set(store, thing2);
    }
    const thing = thingsByStore.get(store);
    initFunction?.(thing);
    return thing;
  };
};
var INTEGER = /^\d+$/;
var getPoolFunctions = () => {
  const pool = [];
  let nextId = 0;
  return [
    (reuse) => (reuse ? arrayShift(pool) : null) ?? EMPTY_STRING + nextId++,
    (id2) => {
      if (test(INTEGER, id2) && size(pool) < 1e3) {
        arrayPush(pool, id2);
      }
    }
  ];
};
var getWildcardedLeaves = (deepIdSet, path = [EMPTY_STRING]) => {
  const leaves = [];
  const deep = (node, p) => p == size(path) ? arrayPush(leaves, node) : isNull(path[p]) ? collForEach(node, (node2) => deep(node2, p + 1)) : arrayForEach([path[p], null], (id2) => deep(mapGet(node, id2), p + 1));
  deep(deepIdSet, 0);
  return leaves;
};
var getListenerFunctions = (getThing) => {
  let thing;
  const [getId, releaseId] = getPoolFunctions();
  const allListeners = mapNew();
  const addListener = (listener, idSetNode, path, pathGetters = [], extraArgsGetter = () => []) => {
    thing ??= getThing();
    const id2 = getId(1);
    mapSet(allListeners, id2, [
      listener,
      idSetNode,
      path,
      pathGetters,
      extraArgsGetter
    ]);
    setAdd(visitTree(idSetNode, path ?? [EMPTY_STRING], setNew), id2);
    return id2;
  };
  const callListenersImpl = (continueAfterError, idSetNode, ids, extraArgs) => {
    let errorToThrow;
    let failed = false;
    arrayForEach(
      getWildcardedLeaves(idSetNode, ids),
      (set) => collForEach(set, (id2) => {
        const callListener2 = () => mapGet(allListeners, id2)[0](thing, ...ids ?? [], ...extraArgs);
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
  const delListener = (id2) => ifNotUndefined(mapGet(allListeners, id2), ([, idSetNode, idOrNulls]) => {
    visitTree(idSetNode, idOrNulls ?? [EMPTY_STRING], void 0, (idSet) => {
      collDel(idSet, id2);
      return collIsEmpty(idSet) ? 1 : 0;
    });
    mapSet(allListeners, id2);
    releaseId(id2);
    return idOrNulls;
  });
  const callListener = (id2) => ifNotUndefined(
    mapGet(allListeners, id2),
    ([listener, , path = [], pathGetters, extraArgsGetter]) => {
      const callWithIds = (...ids) => {
        const index = size(ids);
        if (index == size(path)) {
          listener(thing, ...ids, ...extraArgsGetter(ids));
        } else if (isNull(path[index])) {
          arrayForEach(
            pathGetters[index]?.(...ids) ?? [],
            (id22) => callWithIds(...ids, id22)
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
var cellOrValueIsEqual = (value1, value2) => value1 === value2 || !isUndefined(value1) && !isUndefined(value2) && encodeIfJson(value1) === encodeIfJson(value2);
var createCheckpoints = getCreateFunction(
  (store) => {
    let backwardIdsSize = 100;
    let currentId;
    let cellsDelta = mapNew();
    let valuesDelta = mapNew();
    let listening = 1;
    let listeningToStore = 0;
    let nextCheckpointId;
    let checkpointsChanged;
    let idsBeforeStoreChanges;
    let storeChangingInTransaction = false;
    const checkpointIdsListeners = mapNew();
    const checkpointListeners = mapNew();
    const [addListener, callListeners, delListenerImpl] = getListenerFunctions(
      () => checkpoints
    );
    const deltas = mapNew();
    const visitedCells = mapNew();
    const visitedValues = mapNew();
    const labels = mapNew();
    const backwardIds = [];
    const forwardIds = [];
    const updateStore = (oldOrNew, checkpointId) => {
      listening = 0;
      tryFinally(
        () => store.transaction(() => {
          const [cellsDelta2, valuesDelta2] = mapGet(deltas, checkpointId);
          collForEach(
            cellsDelta2,
            (table, tableId) => collForEach(
              table,
              (row, rowId) => collForEach(row, (oldNew, cellId) => {
                const cell = oldNew[oldOrNew];
                mapSet(
                  mapEnsure(
                    mapEnsure(visitedCells, tableId, mapNew),
                    rowId,
                    mapNew
                  ),
                  cellId,
                  [cell]
                );
                store._[5](tableId, rowId, cellId, cell, true);
              })
            )
          );
          collForEach(valuesDelta2, (oldNew, valueId) => {
            const value = oldNew[oldOrNew];
            mapSet(visitedValues, valueId, [value]);
            store._[6](valueId, value, true);
          });
          store._[11](() => {
            collClear(visitedCells);
            collClear(visitedValues);
          });
        }),
        () => listening = 1
      );
    };
    const clearCheckpointId = (checkpointId) => {
      mapSet(deltas, checkpointId);
      mapSet(labels, checkpointId);
      callListeners(checkpointListeners, [checkpointId]);
    };
    const clearCheckpointIds = (checkpointIds, to) => arrayForEach(
      arrayClear(checkpointIds, to ?? size(checkpointIds)),
      clearCheckpointId
    );
    const trimBackwardsIds = () => {
      if (size(backwardIds) > backwardIdsSize) {
        clearCheckpointIds(backwardIds, size(backwardIds) - backwardIdsSize);
        checkpointsChanged = 1;
      }
    };
    const storeChanged = () => ifNotUndefined(currentId, (checkpointId) => {
      arrayPush(backwardIds, checkpointId);
      currentId = void 0;
      checkpointsChanged = 1;
      trimBackwardsIds();
      clearCheckpointIds(forwardIds);
    });
    const storeUnchanged = () => {
      if (!isEmpty(backwardIds)) {
        currentId = arrayPop(backwardIds);
        checkpointsChanged = 1;
      }
    };
    let cellListenerId;
    let valueListenerId;
    const addCheckpointImpl = (label = EMPTY_STRING) => {
      if (isUndefined(currentId)) {
        currentId = EMPTY_STRING + nextCheckpointId++;
        mapSet(deltas, currentId, [cellsDelta, valuesDelta]);
        setCheckpoint(currentId, label);
        cellsDelta = mapNew();
        valuesDelta = mapNew();
        checkpointsChanged = 1;
      }
      return currentId;
    };
    const goBackwardImpl = () => {
      if (!isEmpty(backwardIds)) {
        const checkpointId = addCheckpointImpl();
        arrayUnshift(forwardIds, checkpointId);
        currentId = arrayPop(backwardIds);
        checkpointsChanged = 1;
        updateStore(0, checkpointId);
      }
    };
    const goForwardImpl = () => {
      if (!isEmpty(forwardIds)) {
        arrayPush(backwardIds, currentId);
        currentId = arrayShift(forwardIds);
        checkpointsChanged = 1;
        updateStore(1, currentId);
      }
    };
    const callListenersIfChanged = () => {
      if (checkpointsChanged) {
        callListeners(checkpointIdsListeners);
        checkpointsChanged = 0;
      }
    };
    const storeChanging = () => {
      if (isUndefined(idsBeforeStoreChanges)) {
        idsBeforeStoreChanges = getCheckpointIds();
        storeChangingInTransaction = store._[11](storeChangesFinished);
      }
    };
    const storeChangeHeard = () => storeChangingInTransaction ? void 0 : storeChangesFinished();
    const storeChangesFinished = () => {
      const [backwardIdsBefore, currentIdBefore, forwardIdsBefore] = idsBeforeStoreChanges;
      idsBeforeStoreChanges = void 0;
      if (arrayIsEqual(backwardIdsBefore, backwardIds) && currentIdBefore === currentId && arrayIsEqual(forwardIdsBefore, forwardIds)) {
        checkpointsChanged = 0;
      }
      callListenersIfChanged();
    };
    const setSize = (size2) => {
      backwardIdsSize = size2;
      trimBackwardsIds();
      callListenersIfChanged();
      return checkpoints;
    };
    const addCheckpoint = (label) => {
      const id2 = addCheckpointImpl(label);
      callListenersIfChanged();
      return id2;
    };
    const setCheckpoint = (checkpointId, label = EMPTY_STRING) => {
      if (hasCheckpoint(checkpointId) && mapGet(labels, checkpointId) !== label) {
        mapSet(labels, checkpointId, label);
        callListeners(checkpointListeners, [checkpointId]);
      }
      return checkpoints;
    };
    const getStore = () => store;
    const getCheckpointIds = () => [
      [...backwardIds],
      currentId,
      [...forwardIds]
    ];
    const forEachCheckpoint = (checkpointCallback) => mapForEach(labels, checkpointCallback);
    const hasCheckpoint = (checkpointId) => collHas(deltas, checkpointId);
    const getCheckpoint = (checkpointId) => mapGet(labels, checkpointId);
    const goBackward = () => {
      goBackwardImpl();
      callListenersIfChanged();
      return checkpoints;
    };
    const goForward = () => {
      goForwardImpl();
      callListenersIfChanged();
      return checkpoints;
    };
    const goTo = (checkpointId) => {
      const action = arrayHas(backwardIds, checkpointId) ? goBackwardImpl : arrayHas(forwardIds, checkpointId) ? goForwardImpl : void 0;
      while (!isUndefined(action) && checkpointId != currentId) {
        action();
      }
      callListenersIfChanged();
      return checkpoints;
    };
    const addCheckpointIdsListener = (listener) => addListener(listener, checkpointIdsListeners);
    const addCheckpointListener = (checkpointId, listener) => addListener(listener, checkpointListeners, [checkpointId]);
    const delListener = (listenerId) => {
      delListenerImpl(listenerId);
      return checkpoints;
    };
    const clear = () => {
      clearCheckpointIds(backwardIds);
      clearCheckpointIds(forwardIds);
      if (!isUndefined(currentId)) {
        clearCheckpointId(currentId);
      }
      currentId = void 0;
      nextCheckpointId = 0;
      addCheckpoint();
      return checkpoints;
    };
    const clearForward = () => {
      if (!isEmpty(forwardIds)) {
        clearCheckpointIds(forwardIds);
        callListeners(checkpointIdsListeners);
      }
      return checkpoints;
    };
    const destroy = () => {
      if (listeningToStore) {
        listeningToStore = 0;
        store.delListener(cellListenerId);
        store.delListener(valueListenerId);
      }
    };
    const getListenerStats = () => ({
      checkpointIds: collSize2(checkpointIdsListeners),
      checkpoint: collSize2(checkpointListeners)
    });
    const _registerListeners = () => {
      if (!listeningToStore) {
        listeningToStore = 1;
        cellListenerId = store.addCellListener(
          null,
          null,
          null,
          (_store, tableId, rowId, cellId, newCell, oldCell) => {
            const visited = mapGet(
              mapGet(mapGet(visitedCells, tableId), rowId),
              cellId
            );
            if (listening && !(visited && cellOrValueIsEqual(visited[0], newCell))) {
              storeChanging();
              storeChanged();
              const table = mapEnsure(cellsDelta, tableId, mapNew);
              const row = mapEnsure(table, rowId, mapNew);
              const oldNew = mapEnsure(row, cellId, () => [
                visited ? visited[0] : oldCell,
                void 0
              ]);
              oldNew[1] = newCell;
              if (cellOrValueIsEqual(oldNew[0], newCell) && collIsEmpty(mapSet(row, cellId)) && collIsEmpty(mapSet(table, rowId)) && collIsEmpty(mapSet(cellsDelta, tableId)) && collIsEmpty(valuesDelta)) {
                storeUnchanged();
              }
              storeChangeHeard();
            }
          }
        );
        valueListenerId = store.addValueListener(
          null,
          (_store, valueId, newValue, oldValue) => {
            const visited = mapGet(visitedValues, valueId);
            if (listening && !(visited && cellOrValueIsEqual(visited[0], newValue))) {
              storeChanging();
              storeChanged();
              const oldNew = mapEnsure(valuesDelta, valueId, () => [
                visited ? visited[0] : oldValue,
                void 0
              ]);
              oldNew[1] = newValue;
              if (cellOrValueIsEqual(oldNew[0], newValue) && collIsEmpty(mapSet(valuesDelta, valueId)) && collIsEmpty(cellsDelta)) {
                storeUnchanged();
              }
              storeChangeHeard();
            }
          }
        );
      }
    };
    const checkpoints = {
      setSize,
      addCheckpoint,
      setCheckpoint,
      getStore,
      getCheckpointIds,
      forEachCheckpoint,
      hasCheckpoint,
      getCheckpoint,
      goBackward,
      goForward,
      goTo,
      addCheckpointIdsListener,
      addCheckpointListener,
      delListener,
      clear,
      clearForward,
      destroy,
      getListenerStats,
      _registerListeners
    };
    return objFreeze(checkpoints.clear());
  },
  (checkpoints) => checkpoints._registerListeners()
);
var MASK6 = 63;
var ENCODE = strSplit(
  "-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz"
);
var DECODE = mapNew(arrayMap(ENCODE, (char, index) => [char, index]));
var encode = (num) => ENCODE[num & MASK6];
var decode = (str, pos) => mapGet(DECODE, str[pos]) ?? 0;
var getRandomValues = GLOBAL.crypto ? (array) => GLOBAL.crypto.getRandomValues(array) : (
  /* istanbul ignore next */
  (array) => arrayMap(array, () => mathFloor(mathRandom() * 256))
);
var getUniqueId = (length = 16) => arrayReduce(
  getRandomValues(new Uint8Array(length)),
  (uniqueId, number) => uniqueId + encode(number),
  EMPTY_STRING
);
var textEncoder = new GLOBAL.TextEncoder();
var getHash = (string) => {
  let hash = 2166136261;
  arrayForEach(textEncoder.encode(string), (char) => {
    hash ^= char;
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  });
  return hash >>> 0;
};
var addOrRemoveHash = (hash1, hash2) => (hash1 ^ hash2) >>> 0;
var getValuesHash = (valueHashes) => arrayReduce(
  objEntries(valueHashes),
  (valuesHash, [valueId, valueHash]) => addOrRemoveHash(
    valuesHash,
    getValueInValuesHash(valueId, valueHash) ^ getValueInValuesHash(valueId, 0)
    // legacy v5; remove in v7
  ),
  0
  // legacy v5; valuesHlc in v7?
);
var getValueInValuesHash = (valueId, valueHash) => getHash(valueId + ":" + valueHash);
var getValueHash = (value, valueHlc) => getHash(jsonStringWithMap(value ?? null) + ":" + valueHlc);
var getCellHash = getValueHash;
var getCellInRowHash = getValueInValuesHash;
var getRowHash = getValuesHash;
var getRowInTableHash = getValueInValuesHash;
var getTableHash = (rowHashes) => (
  // alias to getValuesHash in v7
  arrayReduce(
    objEntries(rowHashes),
    (valuesHash, [rowId, rowHash]) => addOrRemoveHash(valuesHash, getValueInValuesHash(rowId, rowHash)),
    0
    // legacy v5; rowHlc in v7?
  )
);
var getTableInTablesHash = getValueInValuesHash;
var getTablesHash = getTableHash;
var MAX_CLOCK_SKEW_SECONDS = 300;
var SHIFT36 = 2 ** 36;
var SHIFT30 = 2 ** 30;
var SHIFT24 = 2 ** 24;
var SHIFT18 = 2 ** 18;
var SHIFT12 = 2 ** 12;
var SHIFT6 = 2 ** 6;
var HLC = /^[-0-9A-Z_a-z]{16}$/;
var getClientIdFromUniqueId = (uniqueId) => {
  const clientHash30 = getHash(uniqueId);
  return encode(clientHash30 / SHIFT24) + encode(clientHash30 / SHIFT18) + encode(clientHash30 / SHIFT12) + encode(clientHash30 / SHIFT6) + encode(clientHash30);
};
var decodeHlcTime = (hlc) => decode(hlc, 0) * SHIFT36 + decode(hlc, 1) * SHIFT30 + decode(hlc, 2) * SHIFT24 + decode(hlc, 3) * SHIFT18 + decode(hlc, 4) * SHIFT12 + decode(hlc, 5) * SHIFT6 + decode(hlc, 6);
var isHlc = (hlc, maxLogicalTime) => hlc == EMPTY_STRING || isString(hlc) && test(HLC, hlc) && decodeHlcTime(hlc) <= maxLogicalTime;
var getHlcFunctions = (uniqueId, getNow = Date.now, maxClockSkewSeconds = MAX_CLOCK_SKEW_SECONDS) => {
  let lastLogicalTime = 0;
  let lastCounter = -1;
  const thisClientId = ifNotUndefined(
    uniqueId,
    getClientIdFromUniqueId,
    () => getUniqueId(5)
  );
  const getNextHlc = () => {
    seenHlc();
    if (++lastCounter == SHIFT24) {
      lastLogicalTime++;
      lastCounter = 0;
    }
    return encodeHlc(lastLogicalTime, lastCounter);
  };
  const seenHlc = (hlc) => {
    const now = getNow();
    if (!isUndefined(hlc) && !isHlc(hlc, now + maxClockSkewSeconds * 1e3)) {
      return;
    }
    const previousLogicalTime = lastLogicalTime;
    const [remoteLogicalTime, remoteCounter] = isUndefined(hlc) || hlc == EMPTY_STRING ? [0, 0] : decodeHlc(hlc);
    lastLogicalTime = mathMax(previousLogicalTime, remoteLogicalTime, now);
    lastCounter = lastLogicalTime == previousLogicalTime ? lastLogicalTime == remoteLogicalTime ? mathMax(lastCounter, remoteCounter) : lastCounter : lastLogicalTime == remoteLogicalTime ? remoteCounter : -1;
  };
  const encodeHlc = (logicalTime42, counter24, clientId) => encode(logicalTime42 / SHIFT36) + encode(logicalTime42 / SHIFT30) + encode(logicalTime42 / SHIFT24) + encode(logicalTime42 / SHIFT18) + encode(logicalTime42 / SHIFT12) + encode(logicalTime42 / SHIFT6) + encode(logicalTime42) + encode(counter24 / SHIFT18) + encode(counter24 / SHIFT12) + encode(counter24 / SHIFT6) + encode(counter24) + (isUndefined(clientId) ? thisClientId : getClientIdFromUniqueId(clientId));
  const decodeHlc = (hlc16) => [
    decodeHlcTime(hlc16),
    decode(hlc16, 7) * SHIFT18 + decode(hlc16, 8) * SHIFT12 + decode(hlc16, 9) * SHIFT6 + decode(hlc16, 10),
    slice(hlc16, 11)
  ];
  const getLastLogicalTime = () => lastLogicalTime;
  const getLastCounter = () => lastCounter;
  const getClientId = () => thisClientId;
  return [
    getNextHlc,
    seenHlc,
    encodeHlc,
    decodeHlc,
    getLastLogicalTime,
    getLastCounter,
    getClientId
  ];
};
var defaultSorter = (sortKey1, sortKey2) => (sortKey1 ?? 0) < (sortKey2 ?? 0) ? -1 : 1;
var createIndexes = getCreateFunction((store) => {
  const hasIndexListeners = mapNew();
  const sliceIdsListeners = mapNew();
  const hasSliceListeners = mapNew();
  const sliceRowIdsListeners = mapNew();
  const [addListener, callListeners, delListenerImpl] = getListenerFunctions(
    () => indexes
  );
  const [
    getStore,
    getIndexIds,
    forEachIndexImpl,
    hasIndex,
    getTableId,
    getIndex,
    setIndex,
    ,
    setDefinitionAndListen,
    delDefinition,
    addIndexIdsListener,
    destroy
  ] = getDefinableFunctions(
    store,
    mapNew,
    (value) => isUndefined(value) ? EMPTY_STRING : isArray(value) ? arrayMap(value, id) : id(value),
    addListener,
    callListeners
  );
  const hasSlice = (indexId, sliceId) => collHas(getIndex(indexId), sliceId);
  const setIndexDefinition = (indexId, tableId, getSliceIdOrIds, getSortKey, sliceIdSorter, rowIdSorter = defaultSorter) => {
    const hadIndex = hasIndex(indexId);
    const getSliceIdOrIdsFunction = getRowCellFunction(getSliceIdOrIds);
    const sliceIdArraySorter = isUndefined(sliceIdSorter) ? void 0 : ([id1], [id2]) => sliceIdSorter(id1, id2);
    setDefinitionAndListen(
      indexId,
      tableId,
      (change, changedSliceIds, changedSortKeys, sliceIdOrIdsByRowId, sortKeys, force) => {
        let sliceIdsChanged = 0;
        const changedSlices = setNew();
        const hadSlices = mapNew();
        const unsortedSlices = setNew();
        const index = getIndex(indexId);
        const setHadSlice = (sliceId) => {
          if (!collHas(hadSlices, sliceId)) {
            mapSet(hadSlices, sliceId, collHas(index, sliceId));
          }
        };
        collForEach(
          changedSliceIds,
          ([oldSliceIdOrIds, newSliceIdOrIds], rowId) => {
            const oldSliceIds = setNew(oldSliceIdOrIds);
            const newSliceIds = setNew(newSliceIdOrIds);
            collForEach(
              oldSliceIds,
              (oldSliceId) => collDel(newSliceIds, oldSliceId) ? collDel(oldSliceIds, oldSliceId) : 0
            );
            collForEach(oldSliceIds, (oldSliceId) => {
              setHadSlice(oldSliceId);
              setAdd(changedSlices, oldSliceId);
              collDel(mapGet(index, oldSliceId), rowId);
            });
            collForEach(newSliceIds, (newSliceId) => {
              setHadSlice(newSliceId);
              setAdd(changedSlices, newSliceId);
              if (!collHas(index, newSliceId)) {
                mapSet(index, newSliceId, setNew());
                sliceIdsChanged = 1;
              }
              setAdd(mapGet(index, newSliceId), rowId);
              if (!isUndefined(getSortKey)) {
                setAdd(unsortedSlices, newSliceId);
              }
            });
          }
        );
        collForEach(
          changedSlices,
          (sliceId) => ifNotUndefined(mapGet(index, sliceId), (slice2) => {
            if (collIsEmpty(slice2)) {
              mapSet(index, sliceId);
              sliceIdsChanged = 1;
            }
          })
        );
        change();
        if (!collIsEmpty(sortKeys)) {
          if (force) {
            mapForEach(index, (sliceId) => setAdd(unsortedSlices, sliceId));
          } else {
            mapForEach(
              changedSortKeys,
              (rowId) => ifNotUndefined(
                mapGet(sliceIdOrIdsByRowId, rowId),
                (sliceIdOrIds) => arrayForEach(
                  isArray(sliceIdOrIds) ? sliceIdOrIds : [sliceIdOrIds],
                  (sliceId) => setAdd(unsortedSlices, sliceId)
                )
              )
            );
          }
          collForEach(unsortedSlices, (sliceId) => {
            const rowIdArraySorter = (rowId1, rowId2) => rowIdSorter(
              mapGet(sortKeys, rowId1),
              mapGet(sortKeys, rowId2),
              sliceId
            );
            const sliceArray = [...mapGet(index, sliceId)];
            if (!arrayIsSorted(sliceArray, rowIdArraySorter)) {
              const sortedArray = arraySort([...sliceArray], rowIdArraySorter);
              if (!arrayIsEqual(sliceArray, sortedArray)) {
                mapSet(index, sliceId, setNew(sortedArray));
                setAdd(changedSlices, sliceId);
              }
            }
          });
        }
        if (sliceIdsChanged || force) {
          if (!isUndefined(sliceIdArraySorter)) {
            const indexArray = [...index];
            if (!arrayIsSorted(indexArray, sliceIdArraySorter)) {
              setIndex(
                indexId,
                mapNew(arraySort(indexArray, sliceIdArraySorter))
              );
              sliceIdsChanged = 1;
            }
          }
        }
        if (sliceIdsChanged) {
          callListeners(sliceIdsListeners, [indexId]);
        }
        mapForEach(hadSlices, (sliceId, hadSlice) => {
          const hasSliceNow = collHas(index, sliceId);
          if (hadSlice != hasSliceNow) {
            callListeners(hasSliceListeners, [indexId, sliceId], hasSliceNow);
          }
        });
        collForEach(
          changedSlices,
          (sliceId) => callListeners(sliceRowIdsListeners, [indexId, sliceId])
        );
      },
      (getCell, rowId) => {
        const sliceIdOrIds = getSliceIdOrIdsFunction(getCell, rowId);
        return isString(getSliceIdOrIds) && !isUndefined(sliceIdOrIds) ? encodeIfJson(sliceIdOrIds) : sliceIdOrIds;
      },
      ifNotUndefined(getSortKey, getRowCellFunction)
    );
    if (!hadIndex) {
      callListeners(hasIndexListeners, [indexId], true);
    }
    return indexes;
  };
  const forEachIndex = (indexCallback) => forEachIndexImpl(
    (indexId, slices) => indexCallback(
      indexId,
      (sliceCallback) => forEachSliceImpl(indexId, sliceCallback, slices)
    )
  );
  const forEachSlice = (indexId, sliceCallback) => forEachSliceImpl(indexId, sliceCallback, getIndex(indexId));
  const forEachSliceImpl = (indexId, sliceCallback, slices) => {
    const tableId = getTableId(indexId);
    collForEach(
      slices,
      (rowIds, sliceId) => sliceCallback(
        sliceId,
        (rowCallback) => collForEach(
          rowIds,
          (rowId) => rowCallback(
            rowId,
            (cellCallback) => store.forEachCell(tableId, rowId, cellCallback)
          )
        )
      )
    );
  };
  const delIndexDefinition = (indexId) => {
    const index = getIndex(indexId);
    const hadIndex = hasIndex(indexId);
    const sliceIds = hadIndex ? mapKeys(index) : [];
    delDefinition(indexId);
    if (hadIndex) {
      callListeners(hasIndexListeners, [indexId], false);
      if (!isEmpty(sliceIds)) {
        callListeners(sliceIdsListeners, [indexId]);
        arrayForEach(sliceIds, (sliceId) => {
          callListeners(hasSliceListeners, [indexId, sliceId], false);
          callListeners(sliceRowIdsListeners, [indexId, sliceId]);
        });
      }
    }
    return indexes;
  };
  const getSliceIds = (indexId) => mapKeys(getIndex(indexId));
  const getSliceRowIds = (indexId, sliceId) => collValues(mapGet(getIndex(indexId), sliceId));
  const addSliceIdsListener = (indexId, listener) => addListener(listener, sliceIdsListeners, [indexId]);
  const addHasIndexListener = (indexId, listener) => addListener(listener, hasIndexListeners, [indexId]);
  const addHasSliceListener = (indexId, sliceId, listener) => addListener(listener, hasSliceListeners, [indexId, sliceId]);
  const addSliceRowIdsListener = (indexId, sliceId, listener) => addListener(listener, sliceRowIdsListeners, [indexId, sliceId]);
  const delListener = (listenerId) => {
    delListenerImpl(listenerId);
    return indexes;
  };
  const getListenerStats = () => ({
    sliceIds: collSize2(sliceIdsListeners),
    sliceRowIds: collSize3(sliceRowIdsListeners)
  });
  const indexes = {
    setIndexDefinition,
    delIndexDefinition,
    getStore,
    getIndexIds,
    forEachIndex,
    forEachSlice,
    hasIndex,
    hasSlice,
    getTableId,
    getSliceIds,
    getSliceRowIds,
    addIndexIdsListener,
    addHasIndexListener,
    addSliceIdsListener,
    addHasSliceListener,
    addSliceRowIdsListener,
    delListener,
    destroy,
    getListenerStats
  };
  return objFreeze(indexes);
});
var stampClone = ([value, hlc]) => stampNew(value, hlc);
var stampNew = (value, hlc) => hlc ? [value, hlc] : [value];
var stampNewWithHash = (value, hlc, hash) => [value, hlc, hash];
var getStampHash = (stamp) => stamp[2];
var replaceHlcHash = (oldHlc, newHlc) => newHlc > oldHlc ? (oldHlc ? getHash(oldHlc) : 0) ^ getHash(newHlc) : 0;
var getLatestHlc = (hlc1, hlc2) => (
  /* istanbul ignore next */
  ((hlc1 ?? EMPTY_STRING) > (hlc2 ?? EMPTY_STRING) ? hlc1 : hlc2) ?? EMPTY_STRING
);
var stampUpdate = (stamp, hlc, hash) => {
  if (hlc > stamp[1]) {
    stamp[1] = hlc;
  }
  stamp[2] = hash >>> 0;
};
var stampNewObj = (hlc = EMPTY_STRING) => stampNew(objNew(), hlc);
var stampNewMap = (hlc = EMPTY_STRING) => [mapNew(), hlc, 0];
var stampMapToObjWithHash = ([map2, hlc, hash], mapper) => [
  mapToObj(map2, mapper),
  hlc,
  hash
];
var stampMapToObjWithoutHash = ([map2, hlc], mapper = stampClone) => stampNew(mapToObj(map2, mapper), hlc);
var stampValidate = (stamp, validateThing) => isArray(stamp) && size(stamp) == 3 && isString(stamp[1]) && isNumber(stamp[2]) && isFiniteNumber(stamp[2]) && validateThing(stamp[0]);
var pairNew = (value) => [value, value];
var pairCollSize2 = (pair, func = collSize2) => func(pair[0]) + func(pair[1]);
var pairNewMap = () => [mapNew(), mapNew()];
var pairClone = (array) => [...array];
var pairIsEqual = ([entry1, entry2]) => entry1 === entry2;
var cloneSchema = (schema) => isArray(schema) ? arrayMap(schema, cloneSchema) : isObject(schema) ? objMap(schema, cloneSchema) : schema;
var decodeSchema = (schema) => objMap(
  schema,
  (value, id2) => id2 == DEFAULT ? decodeIfJson(value) : value
);
var idsChanged = (changedIds, id2, addedOrRemoved) => mapSet(
  changedIds,
  id2,
  mapGet(changedIds, id2) == -addedOrRemoved ? void 0 : addedOrRemoved
);
var contentOrChangesIsEqual = ([tables1, values1], [tables2, values2]) => objIsEqual(tables1, tables2) && objIsEqual(values1, values2);
var createStore = () => {
  let hasTablesSchema;
  let hasValuesSchema;
  let hadTables = false;
  let hadValues = false;
  let oldTablesSchema;
  let oldValuesSchema;
  let rollbackRequested = 0;
  let transactions = 0;
  const afterTransactionCallbacks = [];
  let middleware = [];
  let internalListeners = [];
  let acceptingEncodedData = 0;
  let mutating = 0;
  const changedTableIds = mapNew();
  const changedTableCellIds = mapNew();
  const changedRowCount = mapNew();
  const changedRowIds = mapNew();
  const changedCellIds = mapNew();
  const changedCells = mapNew();
  const defaultedCells = mapNew();
  const changedValueIds = mapNew();
  const changedValues = mapNew();
  const defaultedValues = setNew();
  const invalidCells = mapNew();
  const invalidValues = mapNew();
  const tablesSchemaMap = mapNew();
  const tablesSchemaRowCache = mapNew();
  const valuesSchemaMap = mapNew();
  const valuesDefaulted = mapNew();
  const valuesNonDefaulted = setNew();
  const valuesRequiredNonDefaulted = setNew();
  const tablePoolFunctions = mapNew();
  const tableCellIds = mapNew();
  const tablesMap = mapNew();
  const valuesMap = mapNew();
  const hasTablesListeners = pairNewMap();
  const tablesListeners = pairNewMap();
  const tableIdsListeners = pairNewMap();
  const hasTableListeners = pairNewMap();
  const tableListeners = pairNewMap();
  const tableCellIdsListeners = pairNewMap();
  const hasTableCellListeners = pairNewMap();
  const rowCountListeners = pairNewMap();
  const rowIdsListeners = pairNewMap();
  const sortedRowIdsListeners = pairNewMap();
  const hasRowListeners = pairNewMap();
  const rowListeners = pairNewMap();
  const cellIdsListeners = pairNewMap();
  const hasCellListeners = pairNewMap();
  const cellListeners = pairNewMap();
  const invalidCellListeners = pairNewMap();
  const invalidValueListeners = pairNewMap();
  const hasValuesListeners = pairNewMap();
  const valuesListeners = pairNewMap();
  const valueIdsListeners = pairNewMap();
  const hasValueListeners = pairNewMap();
  const valueListeners = pairNewMap();
  const startTransactionListeners = mapNew();
  const finishTransactionListeners = pairNewMap();
  const [
    addListener,
    callListeners,
    delListenerImpl,
    callListenerImpl,
    callListenersThenThrow
  ] = getListenerFunctions(() => store);
  const whileMutating = (action) => {
    const wasMutating = mutating;
    mutating = 1;
    return tryFinally(action, () => mutating = wasMutating);
  };
  const whileAcceptingEncodedData = (action) => {
    const wasAcceptingEncodedData = acceptingEncodedData;
    acceptingEncodedData = 1;
    return tryFinally(
      action,
      () => acceptingEncodedData = wasAcceptingEncodedData
    );
  };
  const ifTransformed = (snapshot, getResult, then, isEqual = Object.is) => ifNotUndefined(
    getResult(),
    (result) => snapshot === result || isEqual(snapshot, result) ? then(result) : whileMutating(() => then(result))
  );
  const validateTablesSchema = (tableSchema) => objValidate(
    tableSchema,
    (tableSchema2) => objValidate(tableSchema2, validateCellOrValueSchema)
  );
  const validateValuesSchema = (valuesSchema) => objValidate(valuesSchema, validateCellOrValueSchema);
  const validateCellOrValueSchema = (schema) => {
    if (!objValidate(
      schema,
      (_child, id2) => arrayHas([TYPE, ENUM, DEFAULT, ALLOW_NULL, REQUIRED], id2)
    )) {
      return false;
    }
    const type = schema[TYPE];
    const enumValues = schema[ENUM];
    if (isUndefined(enumValues) ? !isCellOrValueSchemaTypes(type) : !isUndefined(type) || !isArray(enumValues) || isUndefined(enumValues[0]) || !arrayEvery(enumValues, (enumValue) => {
      const enumType = getCellOrValueType(enumValue);
      return !isNull(enumValue) && !isUndefined(enumType) && !isJsonType(enumType) && !isReservedString(enumValue);
    })) {
      return false;
    }
    const defaultValue = schema[DEFAULT];
    if (isNull(defaultValue) && !schema[ALLOW_NULL]) {
      return false;
    }
    if (!isNull(defaultValue)) {
      if ((isUndefined(enumValues) ? !cellOrValueSchemaTypeIncludes(
        type,
        getCellOrValueType(defaultValue)
      ) : !arrayHas(enumValues, defaultValue)) || isReservedString(defaultValue)) {
        objDel(schema, DEFAULT);
      } else {
        ifNotUndefined(
          tryReturn(() => encodeIfJson(defaultValue)),
          (defaultValue2) => schema[DEFAULT] = defaultValue2,
          () => objDel(schema, DEFAULT)
        );
      }
    }
    return true;
  };
  const encodeValid = (cellOrValue, invalid) => ifNotUndefined(
    tryReturn(() => encodeIfJson(cellOrValue)),
    (cellOrValue2) => cellOrValue2,
    invalid
  );
  const cloneRow = (row) => isObject(row) ? objMap(row, getArg) : row;
  const cloneTable = (table) => isObject(table) ? objMap(table, cloneRow) : table;
  const cloneTables = (tables) => isObject(tables) ? objMap(tables, cloneTable) : tables;
  const cloneValues = (values) => isObject(values) ? objMap(values, getArg) : values;
  const isValidEncodedJson = (cellOrValue, types) => acceptingEncodedData == 1 && isEncodedJson(cellOrValue) && tryReturn(() => {
    const encodedType = getCellOrValueType(decodeIfJson(cellOrValue));
    return isJsonType(encodedType) && (isUndefined(types) || cellOrValueSchemaTypeIncludes(types, encodedType));
  }, false) == true;
  const validateContent = isArray;
  const validateTables = (tables) => objValidate(tables, validateTable, cellInvalid);
  const validateTable = (table, tableId) => (!hasTablesSchema || collHas(tablesSchemaMap, tableId) || /* istanbul ignore next */
  cellInvalid(tableId)) && objValidate(
    table,
    (row, rowId) => validateRow(tableId, rowId, row),
    () => cellInvalid(tableId)
  );
  const validateRow = (tableId, rowId, row, skipDefaults) => {
    const rowWithDefaults = skipDefaults ? row : addDefaultsToRow(row, tableId, rowId);
    return objValidate(
      rowWithDefaults,
      (cell, cellId) => ifNotUndefined(
        getValidatedCell(tableId, rowId, cellId, cell),
        (validCell) => {
          objSet(row, cellId, validCell);
          return true;
        },
        () => false
      ),
      () => cellInvalid(tableId, rowId)
    ) && (skipDefaults ? true : collEvery(
      mapGet(tablesSchemaRowCache, tableId)?.[2],
      (cellId) => objHas(rowWithDefaults, cellId)
    ));
  };
  const getValidatedCell = (tableId, rowId, cellId, cell) => hasTablesSchema ? ifNotUndefined(
    mapGet(mapGet(tablesSchemaMap, tableId), cellId),
    (cellSchema) => isNull(cell) ? cellSchema[ALLOW_NULL] ? cell : cellInvalid(tableId, rowId, cellId, cell, cellSchema[DEFAULT]) : isReservedString(cell, acceptingEncodedData) ? cellInvalid(tableId, rowId, cellId, cell, cellSchema[DEFAULT]) : isEncodedJson(cell) ? isUndefined(cellSchema[ENUM]) && isValidEncodedJson(cell, cellSchema[TYPE]) ? cell : cellInvalid(
      tableId,
      rowId,
      cellId,
      cell,
      cellSchema[DEFAULT]
    ) : isUndefined(cellSchema[ENUM]) ? cellOrValueSchemaTypeIncludes(
      cellSchema[TYPE],
      getCellOrValueType(cell)
    ) ? encodeValid(
      cell,
      () => cellInvalid(
        tableId,
        rowId,
        cellId,
        cell,
        cellSchema[DEFAULT]
      )
    ) : cellInvalid(
      tableId,
      rowId,
      cellId,
      cell,
      cellSchema[DEFAULT]
    ) : arrayHas(cellSchema[ENUM], cell) ? cell : cellInvalid(
      tableId,
      rowId,
      cellId,
      cell,
      cellSchema[DEFAULT]
    ),
    () => cellInvalid(tableId, rowId, cellId, cell)
  ) : isUndefined(getCellOrValueType(cell)) || isReservedString(cell, acceptingEncodedData) || isEncodedJson(cell) && !isValidEncodedJson(cell) ? cellInvalid(tableId, rowId, cellId, cell) : encodeValid(cell, () => cellInvalid(tableId, rowId, cellId, cell));
  const validateValues = (values, skipDefaults) => {
    const valuesWithDefaults = skipDefaults ? values : addDefaultsToValues(values);
    return objValidate(
      valuesWithDefaults,
      (value, valueId) => ifNotUndefined(
        getValidatedValue(valueId, value),
        (validValue) => {
          objSet(values, valueId, validValue);
          return true;
        },
        () => false
      ),
      () => valueInvalid()
    ) && (skipDefaults ? true : collEvery(
      valuesRequiredNonDefaulted,
      (valueId) => objHas(valuesWithDefaults, valueId)
    ));
  };
  const getValidatedValue = (valueId, value) => hasValuesSchema ? ifNotUndefined(
    mapGet(valuesSchemaMap, valueId),
    (valueSchema) => isNull(value) ? valueSchema[ALLOW_NULL] ? value : valueInvalid(valueId, value, valueSchema[DEFAULT]) : isReservedString(value, acceptingEncodedData) ? valueInvalid(valueId, value, valueSchema[DEFAULT]) : isEncodedJson(value) ? isUndefined(valueSchema[ENUM]) && isValidEncodedJson(value, valueSchema[TYPE]) ? value : valueInvalid(valueId, value, valueSchema[DEFAULT]) : isUndefined(valueSchema[ENUM]) ? cellOrValueSchemaTypeIncludes(
      valueSchema[TYPE],
      getCellOrValueType(value)
    ) ? encodeValid(
      value,
      () => valueInvalid(valueId, value, valueSchema[DEFAULT])
    ) : valueInvalid(valueId, value, valueSchema[DEFAULT]) : arrayHas(valueSchema[ENUM], value) ? value : valueInvalid(valueId, value, valueSchema[DEFAULT]),
    () => valueInvalid(valueId, value)
  ) : isUndefined(getCellOrValueType(value)) || isReservedString(value, acceptingEncodedData) || isEncodedJson(value) && !isValidEncodedJson(value) ? valueInvalid(valueId, value) : encodeValid(value, () => valueInvalid(valueId, value));
  const addDefaultsToRow = (row, tableId, rowId) => {
    ifNotUndefined(
      mapGet(tablesSchemaRowCache, tableId),
      ([rowDefaulted, rowNonDefaulted]) => {
        collForEach(rowDefaulted, (cell, cellId) => {
          if (!objHas(row, cellId)) {
            objSet(row, cellId, cell);
            ifNotUndefined(
              rowId,
              (rowId2) => setAdd(
                mapEnsure(
                  mapEnsure(defaultedCells, tableId, mapNew),
                  rowId2,
                  setNew
                ),
                cellId
              )
            );
          }
        });
        collForEach(rowNonDefaulted, (cellId) => {
          if (!objHas(row, cellId)) {
            cellInvalid(tableId, rowId, cellId);
          }
        });
      }
    );
    return row;
  };
  const addDefaultsToValues = (values) => {
    if (hasValuesSchema) {
      collForEach(valuesDefaulted, (value, valueId) => {
        if (!objHas(values, valueId)) {
          objSet(values, valueId, value);
          setAdd(defaultedValues, valueId);
        }
      });
      collForEach(valuesNonDefaulted, (valueId) => {
        if (!objHas(values, valueId)) {
          valueInvalid(valueId);
        }
      });
    }
    return values;
  };
  const setValidTablesSchema = (tablesSchema) => mapMatch(
    tablesSchemaMap,
    tablesSchema,
    (_tablesSchema, tableId, tableSchema) => {
      const rowDefaulted = mapNew();
      const rowNonDefaulted = setNew();
      const rowRequiredNonDefaulted = setNew();
      mapMatch(
        mapEnsure(tablesSchemaMap, tableId, mapNew),
        tableSchema,
        (tableSchemaMap, cellId, cellSchema) => {
          mapSet(tableSchemaMap, cellId, cellSchema);
          ifNotUndefined(
            cellSchema[DEFAULT],
            (defaultCell) => {
              mapSet(rowDefaulted, cellId, defaultCell);
            },
            () => {
              setAdd(rowNonDefaulted, cellId);
              if (cellSchema[REQUIRED] === true) {
                setAdd(rowRequiredNonDefaulted, cellId);
              }
            }
          );
        }
      );
      mapSet(tablesSchemaRowCache, tableId, [
        rowDefaulted,
        rowNonDefaulted,
        rowRequiredNonDefaulted
      ]);
    },
    (_tablesSchema, tableId) => {
      mapSet(tablesSchemaMap, tableId);
      mapSet(tablesSchemaRowCache, tableId);
    }
  );
  const setValidValuesSchema = (valuesSchema) => mapMatch(
    valuesSchemaMap,
    valuesSchema,
    (_valuesSchema, valueId, valueSchema) => {
      mapSet(valuesSchemaMap, valueId, valueSchema);
      ifNotUndefined(
        valueSchema[DEFAULT],
        (defaultValue) => {
          mapSet(valuesDefaulted, valueId, defaultValue);
          collDel(valuesNonDefaulted, valueId);
          collDel(valuesRequiredNonDefaulted, valueId);
        },
        () => {
          mapSet(valuesDefaulted, valueId);
          setAdd(valuesNonDefaulted, valueId);
          if (valueSchema[REQUIRED] === true) {
            setAdd(valuesRequiredNonDefaulted, valueId);
          } else {
            collDel(valuesRequiredNonDefaulted, valueId);
          }
        }
      );
    },
    (_valuesSchema, valueId) => {
      mapSet(valuesSchemaMap, valueId);
      mapSet(valuesDefaulted, valueId);
      collDel(valuesNonDefaulted, valueId);
      collDel(valuesRequiredNonDefaulted, valueId);
    }
  );
  const saveTablesSchema = () => {
    oldTablesSchema ??= [!!hasTablesSchema, mapToObj2(tablesSchemaMap)];
  };
  const saveValuesSchema = () => {
    oldValuesSchema ??= [!!hasValuesSchema, mapToObj(valuesSchemaMap)];
  };
  const setOrDelTables = (tables) => objIsEmpty(tables) ? delTables() : setTables(tables);
  const setOrDelCell = (tableId, rowId, cellId, cell, skipMiddleware, skipRowMiddleware) => isUndefined(cell) ? delCell(tableId, rowId, cellId, true, skipMiddleware) : setCell(
    tableId,
    rowId,
    cellId,
    cell,
    skipMiddleware,
    skipRowMiddleware
  );
  const setOrDelValues = (values) => objIsEmpty(values) ? delValues() : setValues(values);
  const setOrDelValue = (valueId, value, skipMiddleware) => isUndefined(value) ? delValue(valueId, skipMiddleware) : setValue(valueId, value, skipMiddleware);
  const setValidContent = (content) => ifTransformed(
    content,
    () => ifNotUndefined(
      middleware[0],
      (willSetContent) => whileMutating(
        () => willSetContent(structuredClone(content), acceptingEncodedData)
      ),
      () => content
    ),
    ([tables, values]) => {
      (objIsEmpty(tables) ? delTables : setTables)(tables);
      (objIsEmpty(values) ? delValues : setValues)(values);
    },
    contentOrChangesIsEqual
  );
  const setValidTables = (tables, forceDel) => ifTransformed(
    tables,
    () => forceDel ? tables : ifNotUndefined(
      middleware[1],
      (willSetTables) => whileMutating(() => willSetTables(structuredClone(tables))),
      () => tables
    ),
    (validTables) => mapMatch(
      tablesMap,
      validTables,
      (_tables, tableId, table) => setValidTable(tableId, table),
      (_tables, tableId) => delValidTable(tableId)
    ),
    objIsEqual
  );
  const setValidTable = (tableId, table, forceDel) => ifTransformed(
    table,
    () => forceDel ? table : ifNotUndefined(
      middleware[2],
      (willSetTable) => whileMutating(
        () => willSetTable(tableId, structuredClone(table))
      ),
      () => table
    ),
    (validTable) => mapMatch(
      mapEnsure(tablesMap, tableId, () => {
        tableIdsChanged(tableId, 1);
        mapSet(tablePoolFunctions, tableId, getPoolFunctions());
        mapSet(tableCellIds, tableId, mapNew());
        return mapNew();
      }),
      validTable,
      (tableMap, rowId, row) => setValidRow(tableId, tableMap, rowId, row),
      (tableMap, rowId) => delValidRow(tableId, tableMap, rowId)
    ),
    objIsEqual
  );
  const setValidRow = (tableId, tableMap, rowId, row, forceDel) => ifTransformed(
    row,
    () => forceDel ? row : ifNotUndefined(
      middleware[3],
      (willSetRow) => whileMutating(
        () => willSetRow(tableId, rowId, structuredClone(row))
      ),
      () => row
    ),
    (validRow) => mapMatch(
      mapEnsure(tableMap, rowId, () => {
        rowIdsChanged(tableId, rowId, 1);
        return mapNew();
      }),
      validRow,
      (rowMap, cellId, cell) => setValidCell(tableId, rowId, rowMap, cellId, cell),
      (rowMap, cellId) => delValidCell(tableId, tableMap, rowId, rowMap, cellId, forceDel)
    ),
    objIsEqual
  );
  const applyRowDirectly = (tableId, tableMap, rowId, row, skipMiddleware) => {
    mapMatch(
      mapEnsure(tableMap, rowId, () => {
        rowIdsChanged(tableId, rowId, 1);
        return mapNew();
      }),
      row,
      (rowMap, cellId, cell) => ifNotUndefined(
        getValidatedCell(tableId, rowId, cellId, decodeIfJson(cell)),
        (validCell) => setValidCell(
          tableId,
          rowId,
          rowMap,
          cellId,
          validCell,
          skipMiddleware
        )
      ),
      (rowMap, cellId) => delValidCell(tableId, tableMap, rowId, rowMap, cellId, true)
    );
  };
  const setValidCell = (tableId, rowId, rowMap, cellId, cell, skipMiddleware) => ifTransformed(
    cell,
    () => ifNotUndefined(
      skipMiddleware ? void 0 : middleware[4],
      (willSetCell) => whileMutating(() => willSetCell(tableId, rowId, cellId, cell)),
      () => cell
    ),
    (cell2) => ifNotUndefined(
      mutating ? getValidatedCell(tableId, rowId, cellId, decodeIfJson(cell2)) : cell2,
      (validCell) => {
        if (!collHas(rowMap, cellId)) {
          cellIdsChanged(tableId, rowId, cellId, 1);
        }
        const oldCell = mapGet(rowMap, cellId);
        if (validCell !== oldCell) {
          cellChanged(tableId, rowId, cellId, oldCell, validCell);
          mapSet(rowMap, cellId, validCell);
        }
      }
    )
  );
  const setCellIntoNewRow = (tableId, tableMap, rowId, cellId, validCell, skipMiddleware) => ifNotUndefined(
    mapGet(tableMap, rowId),
    (rowMap) => setValidCell(tableId, rowId, rowMap, cellId, validCell, skipMiddleware),
    () => {
      const rowMap = mapNew();
      mapSet(tableMap, rowId, rowMap);
      rowIdsChanged(tableId, rowId, 1);
      objForEach(
        addDefaultsToRow({ [cellId]: validCell }, tableId, rowId),
        (cell, cellId2) => setValidCell(tableId, rowId, rowMap, cellId2, cell, skipMiddleware)
      );
    }
  );
  const setValidValues = (values, forceDel) => ifTransformed(
    values,
    () => forceDel ? values : ifNotUndefined(
      middleware[5],
      (willSetValues) => whileMutating(() => willSetValues(structuredClone(values))),
      () => values
    ),
    (validValues) => mapMatch(
      valuesMap,
      validValues,
      (_valuesMap, valueId, value) => setValidValue(valueId, value),
      (_valuesMap, valueId) => delValidValue(valueId)
    ),
    objIsEqual
  );
  const setValidValue = (valueId, value, skipMiddleware) => ifTransformed(
    value,
    () => ifNotUndefined(
      skipMiddleware ? void 0 : middleware[6],
      (willSetValue) => whileMutating(() => willSetValue(valueId, value)),
      () => value
    ),
    (value2) => ifNotUndefined(
      mutating ? getValidatedValue(valueId, decodeIfJson(value2)) : value2,
      (validValue) => {
        if (!collHas(valuesMap, valueId)) {
          valueIdsChanged(valueId, 1);
        }
        const oldValue = mapGet(valuesMap, valueId);
        if (validValue !== oldValue) {
          valueChanged(valueId, oldValue, validValue);
          mapSet(valuesMap, valueId, validValue);
        }
      }
    )
  );
  const getNewRowId = (tableId, reuse) => {
    const [getId] = mapGet(tablePoolFunctions, tableId);
    let rowId;
    do {
      rowId = getId(reuse);
    } while (collHas(mapGet(tablesMap, tableId), rowId));
    return rowId;
  };
  const getOrCreateTable = (tableId) => mapEnsure(tablesMap, tableId, () => {
    tableIdsChanged(tableId, 1);
    mapSet(tablePoolFunctions, tableId, getPoolFunctions());
    mapSet(tableCellIds, tableId, mapNew());
    return mapNew();
  });
  const delValidTable = (tableId) => {
    if (whileMutating(() => middleware[8]?.(tableId)) ?? true) {
      return setValidTable(tableId, {}, true);
    }
    return mapGet(tablesMap, tableId);
  };
  const delValidRow = (tableId, tableMap, rowId) => {
    if (whileMutating(() => middleware[9]?.(tableId, rowId)) ?? true) {
      const [, releaseId] = mapGet(tablePoolFunctions, tableId);
      releaseId(rowId);
      setValidRow(tableId, tableMap, rowId, {}, true);
    }
  };
  const delValidCell = (tableId, table, rowId, row, cellId, forceDel, skipMiddleware) => {
    const defaultCell = mapGet(
      mapGet(tablesSchemaRowCache, tableId)?.[0],
      cellId
    );
    if (!isUndefined(defaultCell) && !forceDel) {
      return setValidCell(tableId, rowId, row, cellId, defaultCell);
    }
    if (skipMiddleware || (whileMutating(() => middleware[10]?.(tableId, rowId, cellId)) ?? true)) {
      const delCell2 = (cellId2) => {
        cellChanged(tableId, rowId, cellId2, mapGet(row, cellId2));
        cellIdsChanged(tableId, rowId, cellId2, -1);
        mapSet(row, cellId2);
      };
      if (isUndefined(defaultCell)) {
        delCell2(cellId);
      } else {
        mapForEach(row, delCell2);
      }
      if (collIsEmpty(row)) {
        rowIdsChanged(tableId, rowId, -1);
        if (collIsEmpty(mapSet(table, rowId))) {
          tableIdsChanged(tableId, -1);
          mapSet(tablesMap, tableId);
          mapSet(tablePoolFunctions, tableId);
          mapSet(tableCellIds, tableId);
        }
      }
    }
  };
  const delValidValue = (valueId, skipMiddleware) => {
    const defaultValue = mapGet(valuesDefaulted, valueId);
    if (!isUndefined(defaultValue)) {
      return setValidValue(valueId, defaultValue);
    }
    if (skipMiddleware || (whileMutating(() => middleware[12]?.(valueId)) ?? true)) {
      valueChanged(valueId, mapGet(valuesMap, valueId));
      valueIdsChanged(valueId, -1);
      mapSet(valuesMap, valueId);
    }
  };
  const tableIdsChanged = (tableId, addedOrRemoved) => idsChanged(changedTableIds, tableId, addedOrRemoved);
  const rowIdsChanged = (tableId, rowId, addedOrRemoved) => idsChanged(
    mapEnsure(changedRowIds, tableId, mapNew),
    rowId,
    addedOrRemoved
  ) && mapSet(
    changedRowCount,
    tableId,
    mapEnsure(changedRowCount, tableId, () => 0) + addedOrRemoved
  );
  const cellIdsChanged = (tableId, rowId, cellId, addedOrRemoved) => {
    const cellIds = mapGet(tableCellIds, tableId);
    const count = mapGet(cellIds, cellId) ?? 0;
    if (count == 0 && addedOrRemoved == 1 || count == 1 && addedOrRemoved == -1) {
      idsChanged(
        mapEnsure(changedTableCellIds, tableId, mapNew),
        cellId,
        addedOrRemoved
      );
    }
    mapSet(
      cellIds,
      cellId,
      count != -addedOrRemoved ? count + addedOrRemoved : void 0
    );
    idsChanged(
      mapEnsure(mapEnsure(changedCellIds, tableId, mapNew), rowId, mapNew),
      cellId,
      addedOrRemoved
    );
  };
  const cellChanged = (tableId, rowId, cellId, oldCell, newCell) => {
    const defaulted = collHas(mapGet(mapGet(defaultedCells, tableId), rowId), cellId) && isUndefined(oldCell) ? 1 : 0;
    mapEnsure(
      mapEnsure(mapEnsure(changedCells, tableId, mapNew), rowId, mapNew),
      cellId,
      () => [oldCell, 0]
    )[1] = newCell;
    internalListeners[3]?.(
      tableId,
      rowId,
      cellId,
      newCell,
      mutating,
      defaulted
    );
    collDel(mapGet(mapGet(defaultedCells, tableId), rowId), cellId);
  };
  const valueIdsChanged = (valueId, addedOrRemoved) => idsChanged(changedValueIds, valueId, addedOrRemoved);
  const valueChanged = (valueId, oldValue, newValue) => {
    const defaulted = collHas(defaultedValues, valueId) && isUndefined(oldValue) ? 1 : 0;
    mapEnsure(changedValues, valueId, () => [oldValue, 0])[1] = newValue;
    internalListeners[4]?.(valueId, newValue, mutating, defaulted);
    collDel(defaultedValues, valueId);
  };
  const cellInvalid = (tableId, rowId, cellId, invalidCell, defaultedCell) => {
    arrayPush(
      mapEnsure(
        mapEnsure(mapEnsure(invalidCells, tableId, mapNew), rowId, mapNew),
        cellId,
        () => []
      ),
      invalidCell
    );
    return defaultedCell;
  };
  const valueInvalid = (valueId, invalidValue, defaultedValue) => {
    arrayPush(
      mapEnsure(invalidValues, valueId, () => []),
      invalidValue
    );
    return defaultedValue;
  };
  const getCellChange = (tableId, rowId, cellId) => ifNotUndefined(
    mapGet(mapGet(mapGet(changedCells, tableId), rowId), cellId),
    ([oldCell, newCell]) => [
      true,
      decodeIfJson(oldCell),
      decodeIfJson(newCell)
    ],
    () => [false, ...pairNew(getCell(tableId, rowId, cellId))]
  );
  const getValueChange = (valueId) => ifNotUndefined(
    mapGet(changedValues, valueId),
    ([oldValue, newValue]) => [
      true,
      decodeIfJson(oldValue),
      decodeIfJson(newValue)
    ],
    () => [false, ...pairNew(getValue(valueId))]
  );
  const callInvalidCellListeners = (mutator) => !collIsEmpty(invalidCells) && !collIsEmpty(invalidCellListeners[mutator]) ? collForEach(
    mutator ? mapClone3(invalidCells) : invalidCells,
    (rows, tableId) => collForEach(
      rows,
      (cells, rowId) => collForEach(
        cells,
        (invalidCell, cellId) => callListeners(
          invalidCellListeners[mutator],
          [tableId, rowId, cellId],
          invalidCell
        )
      )
    )
  ) : 0;
  const callInvalidValueListeners = (mutator) => !collIsEmpty(invalidValues) && !collIsEmpty(invalidValueListeners[mutator]) ? collForEach(
    mutator ? mapClone(invalidValues) : invalidValues,
    (invalidValue, valueId) => callListeners(
      invalidValueListeners[mutator],
      [valueId],
      invalidValue
    )
  ) : 0;
  const callIdsAndHasListenersIfChanged = (changedIds, idListeners, hasListeners, ids) => {
    if (!collIsEmpty(changedIds)) {
      callListeners(idListeners, ids, () => mapToObj(changedIds));
      mapForEach(
        changedIds,
        (changedId, changed) => callListeners(hasListeners, [...ids ?? [], changedId], changed == 1)
      );
      return 1;
    }
  };
  const clonedChangedCells = (changedCells2) => mapClone(
    changedCells2,
    (map2) => mapClone(map2, (map22) => mapClone(map22, pairClone))
  );
  const callTabularListenersForChanges = (mutator) => {
    const hasHasTablesListeners = !collIsEmpty(hasTablesListeners[mutator]);
    const hasSortedRowIdListeners = !collIsEmpty(
      sortedRowIdsListeners[mutator]
    );
    const hasIdOrHasListeners = !(collIsEmpty(cellIdsListeners[mutator]) && collIsEmpty(hasCellListeners[mutator]) && collIsEmpty(rowIdsListeners[mutator]) && collIsEmpty(hasRowListeners[mutator]) && collIsEmpty(tableCellIdsListeners[mutator]) && collIsEmpty(hasTableCellListeners[mutator]) && collIsEmpty(rowCountListeners[mutator]) && !hasSortedRowIdListeners && collIsEmpty(tableIdsListeners[mutator]) && collIsEmpty(hasTableListeners[mutator]));
    const hasOtherListeners = !(collIsEmpty(cellListeners[mutator]) && collIsEmpty(rowListeners[mutator]) && collIsEmpty(tableListeners[mutator]) && collIsEmpty(tablesListeners[mutator]));
    if (hasHasTablesListeners || hasIdOrHasListeners || hasOtherListeners) {
      const changes = mutator ? [
        mapClone(changedTableIds),
        mapClone2(changedTableCellIds),
        mapClone(changedRowCount),
        mapClone2(changedRowIds),
        mapClone3(changedCellIds),
        clonedChangedCells(changedCells)
      ] : [
        changedTableIds,
        changedTableCellIds,
        changedRowCount,
        changedRowIds,
        changedCellIds,
        changedCells
      ];
      if (hasHasTablesListeners) {
        const hasTablesNow = hasTables();
        if (hasTablesNow != hadTables) {
          callListeners(hasTablesListeners[mutator], void 0, hasTablesNow);
        }
      }
      if (hasIdOrHasListeners) {
        callIdsAndHasListenersIfChanged(
          changes[0],
          tableIdsListeners[mutator],
          hasTableListeners[mutator]
        );
        collForEach(
          changes[1],
          (changedIds, tableId) => callIdsAndHasListenersIfChanged(
            changedIds,
            tableCellIdsListeners[mutator],
            hasTableCellListeners[mutator],
            [tableId]
          )
        );
        collForEach(changes[2], (changedCount, tableId) => {
          if (changedCount != 0) {
            callListeners(
              rowCountListeners[mutator],
              [tableId],
              getRowCount(tableId)
            );
          }
        });
        const calledSortableTableIds = setNew();
        collForEach(changes[3], (changedIds, tableId) => {
          if (callIdsAndHasListenersIfChanged(
            changedIds,
            rowIdsListeners[mutator],
            hasRowListeners[mutator],
            [tableId]
          ) && hasSortedRowIdListeners) {
            callListeners(sortedRowIdsListeners[mutator], [tableId, null]);
            setAdd(calledSortableTableIds, tableId);
          }
        });
        if (hasSortedRowIdListeners) {
          collForEach(changes[5], (rows, tableId) => {
            if (!collHas(calledSortableTableIds, tableId)) {
              const sortableCellIds = setNew();
              collForEach(
                rows,
                (cells) => collForEach(
                  cells,
                  ([oldCell, newCell], cellId) => newCell !== oldCell ? setAdd(sortableCellIds, cellId) : collDel(cells, cellId)
                )
              );
              collForEach(
                sortableCellIds,
                (cellId) => callListeners(sortedRowIdsListeners[mutator], [
                  tableId,
                  cellId
                ])
              );
            }
          });
        }
        collForEach(
          changes[4],
          (rowCellIds, tableId) => collForEach(
            rowCellIds,
            (changedIds, rowId) => callIdsAndHasListenersIfChanged(
              changedIds,
              cellIdsListeners[mutator],
              hasCellListeners[mutator],
              [tableId, rowId]
            )
          )
        );
      }
      if (hasOtherListeners) {
        let tablesChanged;
        collForEach(changes[5], (rows, tableId) => {
          let tableChanged;
          collForEach(rows, (cells, rowId) => {
            let rowChanged;
            collForEach(cells, ([oldCell, newCell], cellId) => {
              if (newCell !== oldCell) {
                callListeners(
                  cellListeners[mutator],
                  [tableId, rowId, cellId],
                  decodeIfJson(newCell),
                  decodeIfJson(oldCell),
                  getCellChange
                );
                tablesChanged = tableChanged = rowChanged = 1;
              }
            });
            if (rowChanged) {
              callListeners(
                rowListeners[mutator],
                [tableId, rowId],
                getCellChange
              );
            }
          });
          if (tableChanged) {
            callListeners(tableListeners[mutator], [tableId], getCellChange);
          }
        });
        if (tablesChanged) {
          callListeners(tablesListeners[mutator], void 0, getCellChange);
        }
      }
    }
  };
  const callValuesListenersForChanges = (mutator) => {
    const hasHasValuesListeners = !collIsEmpty(hasValuesListeners[mutator]);
    const hasIdOrHasListeners = !collIsEmpty(valueIdsListeners[mutator]) || !collIsEmpty(hasValueListeners[mutator]);
    const hasOtherListeners = !collIsEmpty(valueListeners[mutator]) || !collIsEmpty(valuesListeners[mutator]);
    if (hasHasValuesListeners || hasIdOrHasListeners || hasOtherListeners) {
      const changes = mutator ? [mapClone(changedValueIds), mapClone(changedValues, pairClone)] : [changedValueIds, changedValues];
      if (hasHasValuesListeners) {
        const hasValuesNow = hasValues();
        if (hasValuesNow != hadValues) {
          callListeners(hasValuesListeners[mutator], void 0, hasValuesNow);
        }
      }
      if (hasIdOrHasListeners) {
        callIdsAndHasListenersIfChanged(
          changes[0],
          valueIdsListeners[mutator],
          hasValueListeners[mutator]
        );
      }
      if (hasOtherListeners) {
        let valuesChanged;
        collForEach(changes[1], ([oldValue, newValue], valueId) => {
          if (newValue !== oldValue) {
            callListeners(
              valueListeners[mutator],
              [valueId],
              decodeIfJson(newValue),
              decodeIfJson(oldValue),
              getValueChange
            );
            valuesChanged = 1;
          }
        });
        if (valuesChanged) {
          callListeners(valuesListeners[mutator], void 0, getValueChange);
        }
      }
    }
  };
  const fluentTransaction = (actions, ...args) => {
    transaction(() => actions(...arrayMap(args, id)));
    return store;
  };
  const addSortedRowIdsListenerImpl = (tableId, cellId, otherArgs, listener, mutator) => {
    const [descending, offset, limit, sorter] = otherArgs;
    let sortedRowIds = getSortedRowIds(
      tableId,
      cellId,
      descending,
      offset,
      limit,
      sorter
    );
    return addListener(
      () => {
        const newSortedRowIds = getSortedRowIds(
          tableId,
          cellId,
          descending,
          offset,
          limit,
          sorter
        );
        if (!arrayIsEqual(newSortedRowIds, sortedRowIds)) {
          sortedRowIds = newSortedRowIds;
          listener(
            store,
            tableId,
            cellId,
            descending,
            offset,
            limit,
            sortedRowIds
          );
        }
      },
      sortedRowIdsListeners[mutator ? 1 : 0],
      [tableId, cellId],
      [getTableIds]
    );
  };
  const getTransactionChangesImpl = (encoded = false) => [
    mapToObj(
      changedCells,
      (table, tableId) => mapGet(changedTableIds, tableId) === -1 ? void 0 : mapToObj(
        table,
        (row, rowId) => mapGet(mapGet(changedRowIds, tableId), rowId) === -1 ? void 0 : mapToObj(
          row,
          ([, newCell]) => decodeIfJson(newCell, EMPTY_STRING, encoded),
          (changedCell) => pairIsEqual(changedCell)
        ),
        collIsEmpty,
        objIsEmpty
      ),
      collIsEmpty,
      objIsEmpty
    ),
    mapToObj(
      changedValues,
      ([, newValue]) => decodeIfJson(newValue, EMPTY_STRING, encoded),
      (changedValue) => pairIsEqual(changedValue)
    ),
    1
  ];
  const getContent = () => [getTables(), getValues()];
  const getEncodedContent = () => [mapToObj3(tablesMap), mapToObj(valuesMap)];
  const getTables = () => mapToObj3(tablesMap, decodeIfJson);
  const getTableIds = () => mapKeys(tablesMap);
  const getTable = (tableId) => mapToObj2(mapGet(tablesMap, id(tableId)), decodeIfJson);
  const getTableCellIds = (tableId) => mapKeys(mapGet(tableCellIds, id(tableId)));
  const getRowCount = (tableId) => collSize(mapGet(tablesMap, id(tableId)));
  const getRowIds = (tableId) => mapKeys(mapGet(tablesMap, id(tableId)));
  const getSortedRowIds = (tableIdOrArgs, cellId, descending, offset = 0, limit, sorter = defaultSorter) => isObject(tableIdOrArgs) ? getSortedRowIds(
    tableIdOrArgs.tableId,
    tableIdOrArgs.cellId,
    tableIdOrArgs.descending,
    tableIdOrArgs.offset,
    tableIdOrArgs.limit,
    tableIdOrArgs.sorter
  ) : arrayMap(
    slice(
      arraySort(
        mapMap(mapGet(tablesMap, id(tableIdOrArgs)), (row, rowId) => [
          isUndefined(cellId) ? rowId : decodeIfJson(mapGet(row, id(cellId))),
          rowId
        ]),
        ([cell1], [cell2]) => sorter(cell1, cell2) * (descending ? -1 : 1)
      ),
      offset,
      isUndefined(limit) ? limit : offset + limit
    ),
    ([, rowId]) => rowId
  );
  const getRow = (tableId, rowId) => mapToObj(mapGet(mapGet(tablesMap, id(tableId)), id(rowId)), decodeIfJson);
  const getCellIds = (tableId, rowId) => mapKeys(mapGet(mapGet(tablesMap, id(tableId)), id(rowId)));
  const getCell = (tableId, rowId, cellId) => decodeIfJson(
    mapGet(mapGet(mapGet(tablesMap, id(tableId)), id(rowId)), id(cellId))
  );
  const getValues = () => mapToObj(valuesMap, decodeIfJson);
  const getValueIds = () => mapKeys(valuesMap);
  const getValue = (valueId) => decodeIfJson(mapGet(valuesMap, id(valueId)));
  const hasTables = () => !collIsEmpty(tablesMap);
  const hasTable = (tableId) => collHas(tablesMap, id(tableId));
  const hasTableCell = (tableId, cellId) => collHas(mapGet(tableCellIds, id(tableId)), id(cellId));
  const hasRow = (tableId, rowId) => collHas(mapGet(tablesMap, id(tableId)), id(rowId));
  const hasCell = (tableId, rowId, cellId) => collHas(mapGet(mapGet(tablesMap, id(tableId)), id(rowId)), id(cellId));
  const hasValues = () => !collIsEmpty(valuesMap);
  const hasValue = (valueId) => collHas(valuesMap, id(valueId));
  const getTablesJson = () => jsonStringWithMap(tablesMap);
  const getValuesJson = () => jsonStringWithMap(valuesMap);
  const getJson = () => jsonStringWithMap([tablesMap, valuesMap]);
  const getTablesSchemaJson = () => jsonStringWithMap(mapToObj2(tablesSchemaMap, decodeSchema));
  const getValuesSchemaJson = () => jsonStringWithMap(mapToObj(valuesSchemaMap, decodeSchema));
  const getSchemaJson = () => jsonStringWithMap([
    mapToObj2(tablesSchemaMap, decodeSchema),
    mapToObj(valuesSchemaMap, decodeSchema)
  ]);
  const setContent = (content) => fluentTransaction(() => {
    const content2 = isFunction(content) ? content() : content;
    if (validateContent(content2)) {
      setValidContent(content2);
    }
  });
  const setTables = (tables) => fluentTransaction(() => {
    const tables2 = cloneTables(tables);
    return validateTables(tables2) ? setValidTables(tables2) : 0;
  });
  const setTable = (tableId, table) => fluentTransaction((tableId2) => {
    const table2 = cloneTable(table);
    return validateTable(table2, tableId2) ? setValidTable(tableId2, table2) : 0;
  }, tableId);
  const setRow = (tableId, rowId, row) => fluentTransaction(
    (tableId2, rowId2) => {
      const row2 = cloneRow(row);
      return validateRow(tableId2, rowId2, row2) ? setValidRow(tableId2, getOrCreateTable(tableId2), rowId2, row2) : 0;
    },
    tableId,
    rowId
  );
  const addRow = (tableId, row, reuseRowIds = true) => transaction(() => {
    let rowId = void 0;
    const row2 = cloneRow(row);
    if (validateRow(tableId, rowId, row2)) {
      tableId = id(tableId);
      setValidRow(
        tableId,
        getOrCreateTable(tableId),
        rowId = getNewRowId(tableId, reuseRowIds ? 1 : 0),
        row2
      );
    }
    return rowId;
  });
  const setPartialRow = (tableId, rowId, partialRow) => fluentTransaction(
    (tableId2, rowId2) => {
      const partialRow2 = cloneRow(partialRow);
      if (validateRow(tableId2, rowId2, partialRow2, 1)) {
        const table = getOrCreateTable(tableId2);
        objForEach(
          partialRow2,
          (cell, cellId) => setCellIntoNewRow(tableId2, table, rowId2, cellId, cell)
        );
      }
    },
    tableId,
    rowId
  );
  const setCell = (tableId, rowId, cellId, cell, skipMiddleware, skipRowMiddleware) => fluentTransaction(
    (tableId2, rowId2, cellId2) => ifNotUndefined(
      getValidatedCell(
        tableId2,
        rowId2,
        cellId2,
        isFunction(cell) ? cell(getCell(tableId2, rowId2, cellId2)) : cell
      ),
      (validCell) => {
        const tableMap = getOrCreateTable(tableId2);
        ifNotUndefined(
          skipMiddleware || skipRowMiddleware || !middleware[14]?.() ? void 0 : middleware[3],
          (willSetRow) => {
            const existingRowMap = mapGet(tableMap, rowId2);
            const prospectiveRow = {
              ...existingRowMap ? mapToObj(existingRowMap) : {},
              [cellId2]: validCell
            };
            ifNotUndefined(
              whileMutating(
                () => willSetRow(
                  tableId2,
                  rowId2,
                  structuredClone(prospectiveRow)
                )
              ),
              (row) => applyRowDirectly(
                tableId2,
                tableMap,
                rowId2,
                row,
                skipMiddleware
              )
            );
          },
          () => setCellIntoNewRow(
            tableId2,
            tableMap,
            rowId2,
            cellId2,
            validCell,
            skipMiddleware
          )
        );
      }
    ),
    tableId,
    rowId,
    cellId
  );
  const setValues = (values) => fluentTransaction(() => {
    const values2 = cloneValues(values);
    return validateValues(values2) ? setValidValues(values2) : 0;
  });
  const setPartialValues = (partialValues) => fluentTransaction(() => {
    const partialValues2 = cloneValues(partialValues);
    return validateValues(partialValues2, 1) ? objForEach(
      partialValues2,
      (value, valueId) => setValidValue(valueId, value)
    ) : 0;
  });
  const setValue = (valueId, value, skipMiddleware) => fluentTransaction(
    (valueId2) => ifNotUndefined(
      getValidatedValue(
        valueId2,
        isFunction(value) ? value(getValue(valueId2)) : value
      ),
      (validValue) => setValidValue(valueId2, validValue, skipMiddleware)
    ),
    valueId
  );
  const applyChanges = (changes) => fluentTransaction(
    () => ifTransformed(
      changes,
      () => ifNotUndefined(
        middleware[13],
        (willApplyChanges) => whileMutating(
          () => willApplyChanges(
            structuredClone(changes),
            acceptingEncodedData
          )
        ),
        () => changes
      ),
      (changes2) => {
        objForEach(
          changes2[0],
          (table, tableId) => isUndefined(table) ? delTable(tableId) : objForEach(
            table,
            (row, rowId) => isUndefined(row) ? delRow(tableId, rowId) : objForEach(
              row,
              (cell, cellId) => setOrDelCell(
                tableId,
                rowId,
                cellId,
                cell,
                void 0,
                true
              )
            )
          )
        );
        objForEach(
          changes2[1],
          (value, valueId) => setOrDelValue(valueId, value)
        );
      },
      contentOrChangesIsEqual
    )
  );
  const setTablesJson = (tablesJson) => {
    tryCatchSync(
      () => whileAcceptingEncodedData(() => setOrDelTables(jsonParse(tablesJson)))
    );
    return store;
  };
  const setValuesJson = (valuesJson) => {
    tryCatchSync(
      () => whileAcceptingEncodedData(() => setOrDelValues(jsonParse(valuesJson)))
    );
    return store;
  };
  const setJson = (tablesAndValuesJson) => fluentTransaction(
    () => tryCatchSync(
      () => whileAcceptingEncodedData(() => {
        const [tables, values] = jsonParse(tablesAndValuesJson);
        setOrDelTables(tables);
        setOrDelValues(values);
      }),
      () => setTablesJson(tablesAndValuesJson)
    )
  );
  const setEncodedContent = (content) => whileAcceptingEncodedData(() => setContent(content));
  const applyEncodedChanges = (changes) => whileAcceptingEncodedData(() => applyChanges(changes));
  const setTablesSchema = (tablesSchema) => fluentTransaction(() => {
    const tablesSchema2 = cloneSchema(tablesSchema);
    if (validateTablesSchema(tablesSchema2)) {
      saveTablesSchema();
      hasTablesSchema = true;
      setValidTablesSchema(tablesSchema2);
      if (!collIsEmpty(tablesMap)) {
        const tables = getTables();
        delTables();
        setTables(tables);
      }
    }
  });
  const setValuesSchema = (valuesSchema) => fluentTransaction(() => {
    const valuesSchema2 = cloneSchema(valuesSchema);
    if (validateValuesSchema(valuesSchema2)) {
      saveValuesSchema();
      const values = getValues();
      delValuesSchema();
      delValues();
      hasValuesSchema = true;
      setValidValuesSchema(valuesSchema2);
      setValues(values);
    }
  });
  const setSchema = (tablesSchema, valuesSchema) => fluentTransaction(() => {
    setTablesSchema(tablesSchema);
    setValuesSchema(valuesSchema);
  });
  const delTables = () => fluentTransaction(
    () => whileMutating(() => middleware[7]?.()) ?? true ? setValidTables({}, true) : 0
  );
  const delTable = (tableId) => fluentTransaction(
    (tableId2) => collHas(tablesMap, tableId2) ? delValidTable(tableId2) : 0,
    tableId
  );
  const delRow = (tableId, rowId) => fluentTransaction(
    (tableId2, rowId2) => ifNotUndefined(
      mapGet(tablesMap, tableId2),
      (tableMap) => collHas(tableMap, rowId2) ? delValidRow(tableId2, tableMap, rowId2) : 0
    ),
    tableId,
    rowId
  );
  const delCell = (tableId, rowId, cellId, forceDel, skipMiddleware) => fluentTransaction(
    (tableId2, rowId2, cellId2) => ifNotUndefined(
      mapGet(tablesMap, tableId2),
      (tableMap) => ifNotUndefined(
        mapGet(tableMap, rowId2),
        (rowMap) => collHas(rowMap, cellId2) ? delValidCell(
          tableId2,
          tableMap,
          rowId2,
          rowMap,
          cellId2,
          forceDel,
          skipMiddleware
        ) : 0
      )
    ),
    tableId,
    rowId,
    cellId
  );
  const delValues = () => fluentTransaction(
    () => whileMutating(() => middleware[11]?.()) ?? true ? setValidValues({}, true) : 0
  );
  const delValue = (valueId, skipMiddleware) => fluentTransaction(
    (valueId2) => collHas(valuesMap, valueId2) ? delValidValue(valueId2, skipMiddleware) : 0,
    valueId
  );
  const delTablesSchema = () => fluentTransaction(() => {
    saveTablesSchema();
    setValidTablesSchema({});
    hasTablesSchema = false;
  });
  const delValuesSchema = () => fluentTransaction(() => {
    saveValuesSchema();
    setValidValuesSchema({});
    hasValuesSchema = false;
  });
  const delSchema = () => fluentTransaction(() => {
    delTablesSchema();
    delValuesSchema();
  });
  const transaction = (actions, doRollback) => {
    if (transactions != -1) {
      startTransaction();
      try {
        const result = actions();
        finishTransaction(doRollback);
        return result;
      } catch (error) {
        if (transactions > 0) {
          rollbackRequested = 1;
          tryCatchSync(finishTransaction);
        }
        throw error;
      }
    }
  };
  const startTransaction = () => {
    if (transactions != -1) {
      transactions++;
    }
    if (transactions == 1) {
      try {
        internalListeners[0]?.();
        callListeners(startTransactionListeners);
      } catch (error) {
        rollbackRequested = 1;
        tryCatchSync(finishTransaction);
        throw error;
      }
    }
    return store;
  };
  const callAfterTransaction = (callback) => transactions ? !!arrayPush(afterTransactionCallbacks, callback) : false;
  const getTransactionChanges = () => getTransactionChangesImpl();
  const getEncodedTransactionChanges = () => getTransactionChangesImpl(true);
  const getTransactionLog = () => [
    !collIsEmpty(changedCells),
    !collIsEmpty(changedValues),
    mapToObj3(changedCells, pairClone, pairIsEqual),
    mapToObj3(invalidCells),
    mapToObj(changedValues, pairClone, pairIsEqual),
    mapToObj(invalidValues),
    mapToObj(changedTableIds),
    mapToObj2(changedRowIds),
    mapToObj3(changedCellIds),
    mapToObj(changedValueIds)
  ];
  const rollbackTransaction = () => {
    ifNotUndefined(oldTablesSchema, ([hasSchema, schema]) => {
      setValidTablesSchema(schema);
      hasTablesSchema = hasSchema;
    });
    ifNotUndefined(oldValuesSchema, ([hasSchema, schema]) => {
      setValidValuesSchema(schema);
      hasValuesSchema = hasSchema;
    });
    whileAcceptingEncodedData(() => {
      collForEach(
        changedCells,
        (table, tableId) => collForEach(
          table,
          (row, rowId) => collForEach(
            row,
            ([oldCell], cellId) => setOrDelCell(tableId, rowId, cellId, oldCell, true)
          )
        )
      );
      collClear(changedCells);
      collForEach(
        changedValues,
        ([oldValue], valueId) => setOrDelValue(valueId, oldValue, true)
      );
      collClear(changedValues);
    });
  };
  const resetTransaction = () => {
    transactions = 0;
    rollbackRequested = 0;
    oldTablesSchema = oldValuesSchema = void 0;
    hadTables = hasTables();
    hadValues = hasValues();
    arrayForEach(
      [
        changedTableIds,
        changedTableCellIds,
        changedRowCount,
        changedRowIds,
        changedCellIds,
        changedCells,
        defaultedCells,
        invalidCells,
        changedValueIds,
        changedValues,
        defaultedValues,
        invalidValues
      ],
      collClear
    );
  };
  const finishTransaction = (doRollback) => {
    if (transactions > 0) {
      transactions--;
      if (transactions == 0) {
        transactions = 1;
        let committed = false;
        let rolledBack = false;
        const rollback = () => {
          rolledBack = true;
          rollbackTransaction();
        };
        let callDidFinish = false;
        let internalPostFinished = false;
        tryFinally(
          () => {
            let errorToThrow;
            let failed = false;
            const captureError = (error) => {
              if (!failed) {
                errorToThrow = error;
              }
              failed = true;
            };
            tryCatchSync(() => {
              try {
                if (rollbackRequested) {
                  rollback();
                } else {
                  whileMutating(() => {
                    callInvalidCellListeners(1);
                    if (!collIsEmpty(changedCells)) {
                      callTabularListenersForChanges(1);
                    }
                    callInvalidValueListeners(1);
                    if (!collIsEmpty(changedValues)) {
                      callValuesListenersForChanges(1);
                    }
                  });
                  if (doRollback?.(store)) {
                    rollback();
                  }
                  internalListeners[1]?.(rolledBack);
                  callDidFinish = true;
                  callListenersThenThrow(finishTransactionListeners[0], void 0);
                  transactions = -1;
                  committed = true;
                  callInvalidCellListeners(0);
                  if (!collIsEmpty(changedCells)) {
                    callTabularListenersForChanges(0);
                  }
                  callInvalidValueListeners(0);
                  if (!collIsEmpty(changedValues)) {
                    callValuesListenersForChanges(0);
                  }
                }
              } catch (error) {
                if (!committed) {
                  rollback();
                }
                throw error;
              }
            }, captureError);
            if (callDidFinish && rolledBack) {
              if (!committed) {
                tryCatchSync(() => internalListeners[1]?.(true), captureError);
              }
              tryCatchSync(() => {
                internalListeners[2]?.(true);
                internalPostFinished = true;
              }, captureError);
            }
            if (callDidFinish) {
              tryCatchSync(() => {
                transactions = -1;
                callListenersThenThrow(finishTransactionListeners[1], void 0);
              }, captureError);
            }
            if (failed) {
              throw errorToThrow;
            }
          },
          () => tryFinally(
            () => internalPostFinished ? 0 : internalListeners[2]?.(rolledBack),
            () => {
              resetTransaction();
              arrayForEach(
                arrayClear(afterTransactionCallbacks),
                (callback) => callback()
              );
            }
          )
        );
      }
    }
    return store;
  };
  const forEachTable = (tableCallback) => collForEach(
    tablesMap,
    (tableMap, tableId) => tableCallback(
      tableId,
      (rowCallback) => collForEach(
        tableMap,
        (rowMap, rowId) => rowCallback(
          rowId,
          (cellCallback) => mapForEach(
            rowMap,
            (cellId, cell) => cellCallback(cellId, decodeIfJson(cell))
          )
        )
      )
    )
  );
  const forEachTableCell = (tableId, tableCellCallback) => mapForEach(mapGet(tableCellIds, id(tableId)), tableCellCallback);
  const forEachRow = (tableId, rowCallback) => collForEach(
    mapGet(tablesMap, id(tableId)),
    (rowMap, rowId) => rowCallback(
      rowId,
      (cellCallback) => mapForEach(
        rowMap,
        (cellId, cell) => cellCallback(cellId, decodeIfJson(cell))
      )
    )
  );
  const forEachCell = (tableId, rowId, cellCallback) => mapForEach(
    mapGet(mapGet(tablesMap, id(tableId)), id(rowId)),
    (cellId, cell) => cellCallback(cellId, decodeIfJson(cell))
  );
  const forEachValue = (valueCallback) => mapForEach(
    valuesMap,
    (valueId, value) => valueCallback(valueId, decodeIfJson(value))
  );
  const addSortedRowIdsListener = (tableIdOrArgs, cellIdOrListener, descendingOrMutator, offset, limit, listener, mutator) => isObject(tableIdOrArgs) ? addSortedRowIdsListenerImpl(
    tableIdOrArgs.tableId,
    tableIdOrArgs.cellId,
    [
      tableIdOrArgs.descending ?? false,
      tableIdOrArgs.offset ?? 0,
      tableIdOrArgs.limit,
      tableIdOrArgs.sorter
    ],
    cellIdOrListener,
    descendingOrMutator
  ) : addSortedRowIdsListenerImpl(
    tableIdOrArgs,
    cellIdOrListener,
    [descendingOrMutator, offset, limit, void 0],
    listener,
    mutator
  );
  const addStartTransactionListener = (listener) => addListener(listener, startTransactionListeners);
  const addWillFinishTransactionListener = (listener) => addListener(listener, finishTransactionListeners[0]);
  const addDidFinishTransactionListener = (listener) => addListener(listener, finishTransactionListeners[1]);
  const callListener = (listenerId) => {
    callListenerImpl(listenerId);
    return store;
  };
  const delListener = (listenerId) => {
    delListenerImpl(listenerId);
    return store;
  };
  const getListenerStats = () => ({
    hasTables: pairCollSize2(hasTablesListeners),
    tables: pairCollSize2(tablesListeners),
    tableIds: pairCollSize2(tableIdsListeners),
    hasTable: pairCollSize2(hasTableListeners),
    table: pairCollSize2(tableListeners),
    tableCellIds: pairCollSize2(tableCellIdsListeners),
    hasTableCell: pairCollSize2(hasTableCellListeners, collSize3),
    rowCount: pairCollSize2(rowCountListeners),
    rowIds: pairCollSize2(rowIdsListeners),
    sortedRowIds: pairCollSize2(sortedRowIdsListeners),
    hasRow: pairCollSize2(hasRowListeners, collSize3),
    row: pairCollSize2(rowListeners, collSize3),
    cellIds: pairCollSize2(cellIdsListeners, collSize3),
    hasCell: pairCollSize2(hasCellListeners, collSize4),
    cell: pairCollSize2(cellListeners, collSize4),
    invalidCell: pairCollSize2(invalidCellListeners, collSize4),
    hasValues: pairCollSize2(hasValuesListeners),
    values: pairCollSize2(valuesListeners),
    valueIds: pairCollSize2(valueIdsListeners),
    hasValue: pairCollSize2(hasValueListeners),
    value: pairCollSize2(valueListeners),
    invalidValue: pairCollSize2(invalidValueListeners),
    transaction: collSize2(startTransactionListeners) + pairCollSize2(finishTransactionListeners)
  });
  const setMiddleware = (willSetContent, willSetTables, willSetTable, willSetRow, willSetCell, willSetValues, willSetValue, willDelTables, willDelTable, willDelRow, willDelCell, willDelValues, willDelValue, willApplyChanges, hasWillSetRowCallbacks) => middleware = [
    willSetContent,
    willSetTables,
    willSetTable,
    willSetRow,
    willSetCell,
    willSetValues,
    willSetValue,
    willDelTables,
    willDelTable,
    willDelRow,
    willDelCell,
    willDelValues,
    willDelValue,
    willApplyChanges,
    hasWillSetRowCallbacks
  ];
  const setInternalListeners = (preStartTransaction, preFinishTransaction, postFinishTransaction, cellChanged2, valueChanged2) => internalListeners = [
    preStartTransaction,
    preFinishTransaction,
    postFinishTransaction,
    cellChanged2,
    valueChanged2
  ];
  const store = {
    getContent,
    getTables,
    getTableIds,
    getTable,
    getTableCellIds,
    getRowCount,
    getRowIds,
    getSortedRowIds,
    getRow,
    getCellIds,
    getCell,
    getValues,
    getValueIds,
    getValue,
    hasTables,
    hasTable,
    hasTableCell,
    hasRow,
    hasCell,
    hasValues,
    hasValue,
    getTablesJson,
    getValuesJson,
    getJson,
    getTablesSchemaJson,
    getValuesSchemaJson,
    getSchemaJson,
    hasTablesSchema: () => hasTablesSchema,
    hasValuesSchema: () => hasValuesSchema,
    setContent,
    setTables,
    setTable,
    setRow,
    addRow,
    setPartialRow,
    setCell,
    setValues,
    setPartialValues,
    setValue,
    applyChanges,
    setTablesJson,
    setValuesJson,
    setJson,
    setTablesSchema,
    setValuesSchema,
    setSchema,
    delTables,
    delTable,
    delRow,
    delCell,
    delValues,
    delValue,
    delTablesSchema,
    delValuesSchema,
    delSchema,
    transaction,
    startTransaction,
    getTransactionChanges,
    getTransactionLog,
    finishTransaction,
    forEachTable,
    forEachTableCell,
    forEachRow,
    forEachCell,
    forEachValue,
    addSortedRowIdsListener,
    addStartTransactionListener,
    addWillFinishTransactionListener,
    addDidFinishTransactionListener,
    callListener,
    delListener,
    getListenerStats,
    isMergeable: () => false,
    _: [
      createStore,
      addListener,
      callListeners,
      setInternalListeners,
      setMiddleware,
      setOrDelCell,
      setOrDelValue,
      getEncodedContent,
      getEncodedTransactionChanges,
      setEncodedContent,
      applyEncodedChanges,
      callAfterTransaction
    ]
  };
  objForEach(
    {
      [HAS + TABLES]: [0, hasTablesListeners, [], () => [hasTables()]],
      [TABLES]: [0, tablesListeners],
      [TABLE_IDS]: [0, tableIdsListeners],
      [HAS + TABLE]: [
        1,
        hasTableListeners,
        [getTableIds],
        (ids) => [hasTable(...ids)]
      ],
      [TABLE]: [1, tableListeners, [getTableIds]],
      [TABLE + CELL_IDS]: [1, tableCellIdsListeners, [getTableIds]],
      [HAS + TABLE + CELL]: [
        2,
        hasTableCellListeners,
        [getTableIds, getTableCellIds],
        (ids) => [hasTableCell(...ids)]
      ],
      [ROW_COUNT]: [1, rowCountListeners, [getTableIds]],
      [ROW_IDS]: [1, rowIdsListeners, [getTableIds]],
      [HAS + ROW]: [
        2,
        hasRowListeners,
        [getTableIds, getRowIds],
        (ids) => [hasRow(...ids)]
      ],
      [ROW]: [2, rowListeners, [getTableIds, getRowIds]],
      [CELL_IDS]: [2, cellIdsListeners, [getTableIds, getRowIds]],
      [HAS + CELL]: [
        3,
        hasCellListeners,
        [getTableIds, getRowIds, getCellIds],
        (ids) => [hasCell(...ids)]
      ],
      [CELL]: [
        3,
        cellListeners,
        [getTableIds, getRowIds, getCellIds],
        (ids) => pairNew(getCell(...ids))
      ],
      InvalidCell: [3, invalidCellListeners],
      [HAS + VALUES]: [0, hasValuesListeners, [], () => [hasValues()]],
      [VALUES]: [0, valuesListeners],
      [VALUE_IDS]: [0, valueIdsListeners],
      [HAS + VALUE]: [
        1,
        hasValueListeners,
        [getValueIds],
        (ids) => [hasValue(...ids)]
      ],
      [VALUE]: [
        1,
        valueListeners,
        [getValueIds],
        (ids) => pairNew(getValue(ids[0]))
      ],
      InvalidValue: [1, invalidValueListeners]
    },
    ([argumentCount, idSetNode, pathGetters, extraArgsGetter], listenable) => {
      store[ADD + listenable + LISTENER] = (...args) => addListener(
        args[argumentCount],
        idSetNode[args[argumentCount + 1] ? 1 : 0],
        argumentCount > 0 ? slice(args, 0, argumentCount) : void 0,
        pathGetters,
        extraArgsGetter
      );
    }
  );
  return objFreeze(store);
};
var LISTENER_ARGS = {
  HasTable: 1,
  Table: 1,
  TableCellIds: 1,
  HasTableCell: 2,
  RowCount: 1,
  RowIds: 1,
  SortedRowIds: 5,
  HasRow: 2,
  Row: 2,
  CellIds: 2,
  HasCell: 3,
  Cell: 3,
  HasValue: 1,
  Value: 1,
  InvalidCell: 3,
  InvalidValue: 1
};
var newContentStampMap = (time = EMPTY_STRING) => [
  stampNewMap(time),
  stampNewMap(time)
];
var validateStamp = (stamp, validateThing, maxLogicalTime, hasHashes) => isArray(stamp) && (size(stamp) == 3 ? stampValidate(stamp, validateThing) && isHlc(stamp[1], maxLogicalTime) : !hasHashes && validateThing(stamp[0]) && (size(stamp) == 1 || size(stamp) == 2 && isHlc(stamp[1], maxLogicalTime)));
var validateObj = (obj, validateChild) => isObject(obj) && objEvery(obj, validateChild);
var validateMergeable = (mergeable, maxLogicalTime, hasHashes, encoded) => {
  if (!isArray(mergeable)) {
    return false;
  }
  if (hasHashes ? size(mergeable) != 2 : size(mergeable) != 2 && (size(mergeable) != 3 || mergeable[2] !== 1)) {
    return false;
  }
  const validate = (stamp, validateThing) => validateStamp(stamp, validateThing, maxLogicalTime, hasHashes);
  const validateCellOrValue = (cellOrValue) => isCellOrValueOrUndefined(cellOrValue) && !isReservedString(cellOrValue, encoded);
  return validate(
    mergeable[0],
    (tableStamps) => validateObj(
      tableStamps,
      (tableStamp) => validate(
        tableStamp,
        (rowStamps) => validateObj(
          rowStamps,
          (rowStamp) => validate(
            rowStamp,
            (cellStamps) => validateObj(
              cellStamps,
              (cellStamp) => validate(cellStamp, validateCellOrValue)
            )
          )
        )
      )
    )
  ) && validate(
    mergeable[1],
    (values) => validateObj(values, (value) => validate(value, validateCellOrValue))
  );
};
var createMergeableStore = (uniqueId, getNow = Date.now, maxClockSkewSeconds = MAX_CLOCK_SKEW_SECONDS) => {
  let listeningToRawStoreChanges = 1;
  let contentStampMap = newContentStampMap();
  let oldContentStampMap = contentStampMap;
  let defaultingContent = 0;
  let mutated = 0;
  let oldMutated = mutated;
  const rollbackStampActions = [];
  const touchedCells = mapNew();
  const touchedValues = setNew();
  const [getNextHlc, seenHlc] = getHlcFunctions(
    uniqueId,
    getNow,
    maxClockSkewSeconds
  );
  const store = createStore();
  const disableListeningToRawStoreChanges = (actions) => {
    const wasListening = listeningToRawStoreChanges;
    listeningToRawStoreChanges = 0;
    tryFinally(actions, () => listeningToRawStoreChanges = wasListening);
    return mergeableStore;
  };
  const touchCell = (tableId, rowId, cellId) => {
    setAdd(
      mapEnsure(mapEnsure(touchedCells, tableId, mapNew), rowId, setNew),
      cellId
    );
  };
  const touchValue = (valueId) => {
    setAdd(touchedValues, valueId);
  };
  const saveStamp = (stamp) => {
    const [thing, hlc, hash] = stamp;
    arrayPush(rollbackStampActions, () => {
      stamp[0] = thing;
      stamp[1] = hlc;
      stamp[2] = hash;
    });
  };
  const ensureStampMap = (stampMaps, id2, getDefaultValue) => {
    if (!collHas(stampMaps, id2)) {
      arrayPush(rollbackStampActions, () => mapSet(stampMaps, id2));
    }
    return mapEnsure(stampMaps, id2, getDefaultValue);
  };
  const mergeContentOrChanges = (contentOrChanges, isContent = 0) => {
    const tablesChanges = objNew();
    const valuesChanges = objNew();
    const [
      [tablesObj, incomingTablesHlc = EMPTY_STRING, incomingTablesHash = 0],
      values
    ] = contentOrChanges;
    const [tablesStampMap, valuesStampMap] = contentStampMap;
    const [tableStampMaps, oldTablesHlc, oldTablesHash] = tablesStampMap;
    let tablesHash = isContent ? incomingTablesHash : oldTablesHash;
    let tablesHlc = incomingTablesHlc;
    objForEach(
      tablesObj,
      ([rowsObj, incomingTableHlc = EMPTY_STRING, incomingTableHash = 0], tableId) => {
        const tableStampMap = ensureStampMap(
          tableStampMaps,
          tableId,
          stampNewMap
        );
        const [rowStampMaps, oldTableHlc, oldTableHash] = tableStampMap;
        let tableHash = isContent ? incomingTableHash : oldTableHash;
        let tableHlc = incomingTableHlc;
        objForEach(rowsObj, (row, rowId) => {
          const [rowHlc, oldRowHash, rowHash] = mergeCellsOrValues(
            row,
            ensureStampMap(rowStampMaps, rowId, stampNewMap),
            objEnsure(objEnsure(tablesChanges, tableId, objNew), rowId, objNew),
            isContent,
            (cellId) => touchCell(tableId, rowId, cellId)
          );
          tableHash ^= isContent ? 0 : addOrRemoveHash(
            oldRowHash ? getValueInValuesHash(rowId, oldRowHash) : 0,
            getValueInValuesHash(rowId, rowHash)
          );
          tableHlc = getLatestHlc(tableHlc, rowHlc);
        });
        tableHash ^= isContent ? 0 : replaceHlcHash(oldTableHlc, incomingTableHlc);
        saveStamp(tableStampMap);
        stampUpdate(tableStampMap, incomingTableHlc, tableHash);
        tablesHash ^= isContent ? 0 : addOrRemoveHash(
          oldTableHash ? getValueInValuesHash(tableId, oldTableHash) : 0,
          getValueInValuesHash(tableId, tableStampMap[2])
        );
        tablesHlc = getLatestHlc(tablesHlc, tableHlc);
      }
    );
    tablesHash ^= isContent ? 0 : replaceHlcHash(oldTablesHlc, incomingTablesHlc);
    saveStamp(tablesStampMap);
    stampUpdate(tablesStampMap, incomingTablesHlc, tablesHash);
    const [valuesHlc] = mergeCellsOrValues(
      values,
      valuesStampMap,
      valuesChanges,
      isContent,
      touchValue
    );
    seenHlc(getLatestHlc(tablesHlc, valuesHlc));
    return [tablesChanges, valuesChanges, 1];
  };
  const mergeCellsOrValues = (things, thingsStampMap, thingsChanges, isContent, touchThing) => {
    const [
      thingsObj,
      incomingThingsHlc = EMPTY_STRING,
      incomingThingsHash = 0
    ] = things;
    const [thingStampMaps, oldThingsHlc, oldThingsHash] = thingsStampMap;
    let thingsHlc = incomingThingsHlc;
    let thingsHash = isContent ? incomingThingsHash : oldThingsHash;
    objForEach(
      thingsObj,
      ([thing, thingHlc = EMPTY_STRING, incomingThingHash = 0], thingId) => {
        const thingStampMap = ensureStampMap(thingStampMaps, thingId, () => [
          void 0,
          EMPTY_STRING,
          0
        ]);
        const [, oldThingHlc, oldThingHash] = thingStampMap;
        if (!oldThingHlc || thingHlc > oldThingHlc) {
          const encodedThing = tryReturn(() => encodeIfJson(thing), thing);
          saveStamp(thingStampMap);
          stampUpdate(
            thingStampMap,
            thingHlc,
            isContent ? incomingThingHash : getValueHash(encodedThing, thingHlc)
          );
          thingStampMap[0] = encodedThing;
          objSet(thingsChanges, thingId, thing);
          if (thingHlc > oldThingHlc) {
            touchThing(thingId);
          }
          thingsHash ^= isContent ? 0 : addOrRemoveHash(
            getValueInValuesHash(thingId, oldThingHash),
            getValueInValuesHash(thingId, thingStampMap[2])
          );
          thingsHlc = getLatestHlc(thingsHlc, thingHlc);
        }
      }
    );
    thingsHash ^= isContent ? 0 : replaceHlcHash(oldThingsHlc, incomingThingsHlc);
    saveStamp(thingsStampMap);
    stampUpdate(thingsStampMap, incomingThingsHlc, thingsHash);
    return [thingsHlc, oldThingsHash, thingsStampMap[2]];
  };
  const preStartTransaction = () => {
    oldContentStampMap = contentStampMap;
    oldMutated = mutated;
  };
  const restoreStampMap = () => {
    while (size(rollbackStampActions)) {
      arrayPop(rollbackStampActions)?.();
    }
    contentStampMap = oldContentStampMap;
    mutated = oldMutated;
  };
  const preFinishTransaction = (rolledBack) => rolledBack ? restoreStampMap() : 0;
  const postFinishTransaction = (rolledBack) => {
    if (rolledBack) {
      restoreStampMap();
    } else {
      arrayClear(rollbackStampActions);
    }
    collClear(touchedCells);
    collClear(touchedValues);
  };
  const cellChanged = (tableId, rowId, cellId, newCell, mutating, defaulted) => {
    touchCell(tableId, rowId, cellId);
    if (listeningToRawStoreChanges || mutating) {
      if (mutating) {
        mutated = 1;
      }
      const localHlc = defaultingContent || defaulted ? EMPTY_STRING : getNextHlc();
      const [tablesChanges] = mergeContentOrChanges([
        [
          {
            [tableId]: [
              {
                [rowId]: [
                  {
                    [cellId]: [newCell, localHlc]
                  }
                ]
              }
            ]
          }
        ],
        [{}],
        1
      ]);
      const rowChanges = objGet(objGet(tablesChanges, tableId), rowId);
      if (localHlc && (!rowChanges || !objHas(rowChanges, cellId))) {
        errorThrow(ERROR_HLC);
      }
    }
  };
  const valueChanged = (valueId, newValue, mutating, defaulted) => {
    touchValue(valueId);
    if (listeningToRawStoreChanges || mutating) {
      if (mutating) {
        mutated = 1;
      }
      const localHlc = defaultingContent || defaulted ? EMPTY_STRING : getNextHlc();
      const [, valuesChanges] = mergeContentOrChanges([
        [{}],
        [
          {
            [valueId]: [newValue, localHlc]
          }
        ],
        1
      ]);
      if (localHlc && !objHas(valuesChanges, valueId)) {
        errorThrow(ERROR_HLC);
      }
    }
  };
  const getMergeableContentImpl = (encoded = false) => [
    stampMapToObjWithHash(
      contentStampMap[0],
      (tableStampMap) => stampMapToObjWithHash(
        tableStampMap,
        (rowStampMap) => stampMapToObjWithHash(rowStampMap, ([cell, hlc, hash]) => [
          decodeIfJson(cell, EMPTY_STRING, encoded),
          hlc,
          hash
        ])
      )
    ),
    stampMapToObjWithHash(contentStampMap[1], ([value, hlc, hash]) => [
      decodeIfJson(value, EMPTY_STRING, encoded),
      hlc,
      hash
    ])
  ];
  const getTransactionMergeableChangesImpl = (withHashes, encoded = false) => {
    const [
      [tableStampMaps, tablesHlc, tablesHash],
      [valueStampMaps, valuesHlc, valuesHash]
    ] = contentStampMap;
    const newStamp = withHashes ? stampNewWithHash : stampNew;
    const tablesObj = objNew();
    collForEach(
      touchedCells,
      (touchedTable, tableId) => ifNotUndefined(
        mapGet(tableStampMaps, tableId),
        ([rowStampMaps, tableHlc, tableHash]) => {
          const tableObj = objNew();
          collForEach(
            touchedTable,
            (touchedRow, rowId) => ifNotUndefined(
              mapGet(rowStampMaps, rowId),
              ([cellStampMaps, rowHlc, rowHash]) => {
                const rowObj = objNew();
                collForEach(touchedRow, (cellId) => {
                  ifNotUndefined(
                    mapGet(cellStampMaps, cellId),
                    ([cell, time, hash]) => objSet(
                      rowObj,
                      cellId,
                      newStamp(
                        encoded ? cell : decodeIfJson(cell),
                        time,
                        hash
                      )
                    )
                  );
                });
                objSet(tableObj, rowId, newStamp(rowObj, rowHlc, rowHash));
              }
            )
          );
          objSet(tablesObj, tableId, newStamp(tableObj, tableHlc, tableHash));
        }
      )
    );
    const valuesObj = objNew();
    collForEach(
      touchedValues,
      (valueId) => ifNotUndefined(
        mapGet(valueStampMaps, valueId),
        ([value, time, hash]) => objSet(
          valuesObj,
          valueId,
          newStamp(encoded ? value : decodeIfJson(value), time, hash)
        )
      )
    );
    return [
      newStamp(tablesObj, tablesHlc, tablesHash),
      newStamp(valuesObj, valuesHlc, valuesHash),
      1
    ];
  };
  const getMergeableContent = () => getMergeableContentImpl();
  const getEncodedMergeableContent = () => getMergeableContentImpl(true);
  const getMergeableContentHashes = () => [
    contentStampMap[0][2],
    contentStampMap[1][2]
  ];
  const getMergeableTableHashes = () => mapToObj(contentStampMap[0][0], getStampHash);
  const getMergeableTableDiff = (otherTableHashes) => {
    const newTables = stampNewObj(contentStampMap[0][1]);
    const differingTableHashes = objNew();
    mapForEach(
      contentStampMap[0][0],
      (tableId, [tableStampMap, tableHlc, hash]) => objHas(otherTableHashes, tableId) ? hash != objGet(otherTableHashes, tableId) ? objSet(differingTableHashes, tableId, hash) : 0 : objSet(
        newTables[0],
        tableId,
        stampMapToObjWithoutHash(
          [tableStampMap, tableHlc],
          (rowStampMap) => stampMapToObjWithoutHash(rowStampMap)
        )
      )
    );
    return [newTables, differingTableHashes];
  };
  const getMergeableRowHashes = (otherTableHashes) => {
    const rowHashes = objNew();
    objForEach(
      otherTableHashes,
      (otherTableHash, tableId) => ifNotUndefined(
        mapGet(contentStampMap[0][0], tableId),
        ([rowStampMaps, , tableHash]) => tableHash != otherTableHash ? mapForEach(
          rowStampMaps,
          (rowId, [, , rowHash]) => objSet(objEnsure(rowHashes, tableId, objNew), rowId, rowHash)
        ) : 0
      )
    );
    return rowHashes;
  };
  const getMergeableRowDiff = (otherTableRowHashes) => {
    const newRows = stampNewObj(contentStampMap[0][1]);
    const differingRowHashes = objNew();
    objForEach(
      otherTableRowHashes,
      (otherRowHashes, tableId) => mapForEach(
        mapGet(contentStampMap[0][0], tableId)?.[0],
        (rowId, [rowStampMap, rowHlc, hash]) => objHas(otherRowHashes, rowId) ? hash !== objGet(otherRowHashes, rowId) ? objSet(
          objEnsure(differingRowHashes, tableId, objNew),
          rowId,
          hash
        ) : 0 : objSet(
          objEnsure(newRows[0], tableId, stampNewObj)[0],
          rowId,
          stampMapToObjWithoutHash([rowStampMap, rowHlc])
        )
      )
    );
    return [newRows, differingRowHashes];
  };
  const getMergeableCellHashes = (otherTableRowHashes) => {
    const cellHashes = objNew();
    objForEach(
      otherTableRowHashes,
      (otherRowHashes, tableId) => ifNotUndefined(
        mapGet(contentStampMap[0][0], tableId),
        ([rowStampMaps]) => objForEach(
          otherRowHashes,
          (otherRowHash, rowId) => ifNotUndefined(
            mapGet(rowStampMaps, rowId),
            ([cellStampMaps, , rowHash]) => rowHash !== otherRowHash ? mapForEach(
              cellStampMaps,
              (cellId, [, , cellHash]) => objSet(
                objEnsure(
                  objEnsure(cellHashes, tableId, objNew),
                  rowId,
                  objNew
                ),
                cellId,
                cellHash
              )
            ) : 0
          )
        )
      )
    );
    return cellHashes;
  };
  const getMergeableCellDiff = (otherTableRowCellHashes) => {
    const [[tableStampMaps, tablesHlc]] = contentStampMap;
    const tablesObj = objNew();
    objForEach(
      otherTableRowCellHashes,
      (otherRowCellHashes, tableId) => objForEach(
        otherRowCellHashes,
        (otherCellHashes, rowId) => ifNotUndefined(
          mapGet(tableStampMaps, tableId),
          ([rowStampMaps, tableHlc]) => ifNotUndefined(
            mapGet(rowStampMaps, rowId),
            ([cellStampMaps, rowHlc]) => mapForEach(
              cellStampMaps,
              (cellId, [cell, cellHlc, hash]) => hash !== objGet(otherCellHashes, cellId) ? objSet(
                objEnsure(
                  objEnsure(
                    tablesObj,
                    tableId,
                    () => stampNewObj(tableHlc)
                  )[0],
                  rowId,
                  () => stampNewObj(rowHlc)
                )[0],
                cellId,
                [cell, cellHlc]
              ) : 0
            )
          )
        )
      )
    );
    return stampNew(tablesObj, tablesHlc);
  };
  const getMergeableValueHashes = () => mapToObj(contentStampMap[1][0], getStampHash);
  const getMergeableValueDiff = (otherValueHashes) => {
    const [, [valueStampMaps, valuesHlc]] = contentStampMap;
    const values = mapToObj(
      valueStampMaps,
      stampClone,
      ([, , hash], valueId) => hash == objGet(otherValueHashes, valueId)
    );
    return stampNew(values, valuesHlc);
  };
  const getMaxLogicalTime = (trusted) => trusted ? infinity : getNow() + maxClockSkewSeconds * 1e3;
  const isValid = (mergeable, hasHashes, encoded, trusted) => validateMergeable(
    mergeable,
    getMaxLogicalTime(trusted),
    hasHashes,
    encoded ? 1 : 0
  );
  const getChangesInTime = (mergeableChanges) => {
    const maxLogicalTime = getMaxLogicalTime();
    const inTime = (stamp, getThing) => {
      const newStamp = [...stamp];
      newStamp[0] = getThing(stamp[0]);
      if (!isHlc(stamp[1] ?? EMPTY_STRING, maxLogicalTime)) {
        newStamp[1] = EMPTY_STRING;
      }
      return newStamp;
    };
    const getThingsInTime = (things) => {
      const thingsInTime = objNew();
      objForEach(
        things,
        (thingStamp, thingId) => isHlc(thingStamp[1] ?? EMPTY_STRING, maxLogicalTime) ? objSet(thingsInTime, thingId, thingStamp) : 0
      );
      return thingsInTime;
    };
    return [
      inTime(
        mergeableChanges[0],
        (tables) => objMap(
          tables,
          (tableStamp) => inTime(
            tableStamp,
            (rows) => objMap(rows, (rowStamp) => inTime(rowStamp, getThingsInTime))
          )
        )
      ),
      inTime(mergeableChanges[1], getThingsInTime),
      1
    ];
  };
  const setMergeableContentImpl = (mergeableContent, encoded, trusted) => {
    const valid = isValid(mergeableContent, 1, encoded, trusted);
    if (valid) {
      disableListeningToRawStoreChanges(
        () => store.transaction(() => {
          store.delTables().delValues();
          contentStampMap = newContentStampMap();
          const changes = mergeContentOrChanges(mergeableContent, 1);
          (encoded ? store._[10] : store.applyChanges)(changes);
        })
      );
    }
    return valid;
  };
  const setMergeableContent = (mergeableContent) => {
    setMergeableContentImpl(mergeableContent);
    return mergeableStore;
  };
  const setEncodedMergeableContent = (mergeableContent, trusted) => setMergeableContentImpl(mergeableContent, true, trusted);
  const setDefaultContent = (content) => {
    store.transaction(() => {
      defaultingContent = 1;
      tryFinally(
        () => store.setContent(content),
        () => defaultingContent = 0
      );
    });
    return mergeableStore;
  };
  const getTransactionMergeableChanges = (withHashes = false) => getTransactionMergeableChangesImpl(withHashes);
  const getEncodedTransactionMergeableChanges = (withHashes) => getTransactionMergeableChangesImpl(withHashes, true);
  const applyMergeableChangesImpl = (mergeableChanges, encoded, trusted) => {
    const whole = isValid(mergeableChanges, 0, encoded, trusted);
    if (whole || isValid(mergeableChanges, 0, encoded, true)) {
      disableListeningToRawStoreChanges(
        () => store.transaction(
          () => (encoded ? store._[10] : store.applyChanges)(
            mergeContentOrChanges(
              whole ? mergeableChanges : getChangesInTime(mergeableChanges)
            )
          )
        )
      );
    }
    return whole;
  };
  const applyMergeableChanges = (mergeableChanges) => {
    applyMergeableChangesImpl(mergeableChanges);
    return mergeableStore;
  };
  const applyEncodedMergeableChanges = (mergeableChanges, trusted) => applyMergeableChangesImpl(mergeableChanges, true, trusted);
  const merge = (mergeableStore2) => {
    const mergeableChanges = getMergeableContent();
    const mergeableChanges2 = mergeableStore2.getMergeableContent();
    mergeableStore2.applyMergeableChanges(mergeableChanges);
    return applyMergeableChanges(mergeableChanges2);
  };
  const hadMutated = () => {
    const result = mutated;
    mutated = 0;
    return result;
  };
  const mergeableStore = {
    getMergeableContent,
    getMergeableContentHashes,
    getMergeableTableHashes,
    getMergeableTableDiff,
    getMergeableRowHashes,
    getMergeableRowDiff,
    getMergeableCellHashes,
    getMergeableCellDiff,
    getMergeableValueHashes,
    getMergeableValueDiff,
    setMergeableContent,
    setDefaultContent,
    getTransactionMergeableChanges,
    applyMergeableChanges,
    merge,
    __: [
      hadMutated,
      getEncodedMergeableContent,
      getEncodedTransactionMergeableChanges,
      setEncodedMergeableContent,
      applyEncodedMergeableChanges
    ]
  };
  store._[3](
    preStartTransaction,
    preFinishTransaction,
    postFinishTransaction,
    cellChanged,
    valueChanged
  );
  objForEach(
    store,
    (method, name) => objSet(
      mergeableStore,
      name,
      // fluent methods
      strStartsWith(name, SET) || strStartsWith(name, DEL) || strStartsWith(name, "apply") || strEndsWith(name, TRANSACTION) || name == "call" + LISTENER || name == "use" ? (...args) => {
        method(...args);
        return mergeableStore;
      } : strStartsWith(name, ADD) && strEndsWith(name, LISTENER) ? (...args) => {
        const listenerArg = LISTENER_ARGS[slice(name, 3, -8)] ?? 0;
        const listener = args[listenerArg];
        args[listenerArg] = (_store, ...args2) => listener(mergeableStore, ...args2);
        return method(...args);
      } : name == "isMergeable" ? () => true : method
    )
  );
  return objFreeze(mergeableStore);
};
var ifFinite = (number) => isFiniteNumber(number) ? number : void 0;
var numericAggregators = mapNew([
  [
    AVG,
    [
      (numbers, length) => ifFinite(arraySum(numbers) / length) ?? arraySum(arrayMap(numbers, (number) => number / length)),
      (metric, add, length) => ifFinite(metric + (add - metric) / (length + 1)),
      (metric, remove, length) => length > 1 ? ifFinite(metric + (metric - remove) / (length - 1)) : void 0,
      (metric, add, remove, length) => ifFinite(metric + (add - remove) / length)
    ]
  ],
  [
    MAX,
    [
      arrayMax,
      (metric, add) => mathMax(add, metric),
      (metric, remove) => remove == metric ? void 0 : metric,
      (metric, add, remove) => remove == metric ? void 0 : mathMax(add, metric)
    ]
  ],
  [
    MIN,
    [
      arrayMin,
      (metric, add) => mathMin(add, metric),
      (metric, remove) => remove == metric ? void 0 : metric,
      (metric, add, remove) => remove == metric ? void 0 : mathMin(add, metric)
    ]
  ],
  [
    SUM,
    [
      (numbers) => arraySum(numbers),
      (metric, add) => metric + add,
      (metric, remove) => metric - remove,
      (metric, add, remove) => metric - remove + add
    ]
  ]
]);
var getAggregateValue = (aggregateValue, oldLength, newValues, changedValues, aggregators, force = false) => {
  if (collIsEmpty(newValues)) {
    return void 0;
  }
  const [aggregate, aggregateAdd, aggregateRemove, aggregateReplace] = aggregators;
  force ||= isUndefined(aggregateValue);
  collForEach(changedValues, ([oldValue, newValue]) => {
    if (!force) {
      aggregateValue = isUndefined(oldValue) ? aggregateAdd?.(aggregateValue, newValue, oldLength++) : isUndefined(newValue) ? aggregateRemove?.(aggregateValue, oldValue, oldLength--) : aggregateReplace?.(aggregateValue, newValue, oldValue, oldLength);
      force ||= isUndefined(aggregateValue);
    }
  });
  return force ? aggregate(collValues(newValues), collSize(newValues)) : aggregateValue;
};
var createMetrics = getCreateFunction((store) => {
  const metricListeners = mapNew();
  const [addListener, callListeners, delListenerImpl] = getListenerFunctions(
    () => metrics
  );
  const [
    getStore,
    getMetricIds,
    forEachMetric,
    hasMetric,
    getTableId,
    getMetric,
    setMetric,
    ,
    setDefinitionAndListen,
    delDefinition,
    addMetricIdsListener,
    destroy
  ] = getDefinableFunctions(
    store,
    getUndefined,
    (value) => isNaN(value) || isUndefined(value) || isTrue(value) || isFalse(value) || value === EMPTY_STRING ? void 0 : value * 1,
    addListener,
    callListeners
  );
  const setMetricDefinition = (metricId, tableId, aggregate, getNumber, aggregateAdd, aggregateRemove, aggregateReplace) => {
    const aggregators = isFunction(aggregate) ? [aggregate, aggregateAdd, aggregateRemove, aggregateReplace] : mapGet(numericAggregators, aggregate) ?? mapGet(numericAggregators, SUM);
    setDefinitionAndListen(
      metricId,
      tableId,
      (change, changedNumbers, _changedSortKeys, numbers, _sortKeys, force) => {
        const oldMetric = getMetric(metricId);
        const oldLength = collSize(numbers);
        force ||= isUndefined(oldMetric);
        change();
        let newMetric = getAggregateValue(
          oldMetric,
          oldLength,
          numbers,
          changedNumbers,
          aggregators,
          force
        );
        if (!isFiniteNumber(newMetric)) {
          newMetric = void 0;
        }
        if (newMetric != oldMetric) {
          setMetric(metricId, newMetric);
          callListeners(metricListeners, [metricId], newMetric, oldMetric);
        }
      },
      getRowCellFunction(getNumber, 1)
    );
    return metrics;
  };
  const delMetricDefinition = (metricId) => {
    const oldMetric = getMetric(metricId);
    delDefinition(metricId);
    if (!isUndefined(oldMetric) && isUndefined(getMetric(metricId))) {
      callListeners(metricListeners, [metricId], void 0, oldMetric);
    }
    return metrics;
  };
  const addMetricListener = (metricId, listener) => addListener(listener, metricListeners, [metricId]);
  const delListener = (listenerId) => {
    delListenerImpl(listenerId);
    return metrics;
  };
  const getListenerStats = () => ({
    metric: collSize2(metricListeners)
  });
  const metrics = {
    setMetricDefinition,
    delMetricDefinition,
    getStore,
    getMetricIds,
    forEachMetric,
    hasMetric,
    getTableId,
    getMetric,
    addMetricIdsListener,
    addMetricListener,
    delListener,
    destroy,
    getListenerStats
  };
  return objFreeze(metrics);
});
var reduceCallbacks = (callbacks, thing, ...ids) => arrayReduce(
  callbacks,
  (current, callback) => isUndefined(current) ? current : callback(...ids, current),
  thing
);
var mapChanges = ([tables, values, isChanges], mapCellOrValue) => [
  objMap(
    tables,
    (table) => isUndefined(table) ? table : objMap(
      table,
      (row) => isUndefined(row) ? row : objMap(
        row,
        (cell) => isUndefined(cell) ? cell : mapCellOrValue(cell)
      )
    )
  ),
  objMap(
    values,
    (value) => isUndefined(value) ? value : mapCellOrValue(value)
  ),
  isChanges
];
var reduceDecodedCallbacks = (callbacks, thing, mapThing, ...ids) => isEmpty(callbacks) ? thing : ifNotUndefined(
  reduceCallbacks(callbacks, mapThing(thing, decodeIfJson), ...ids),
  (thing2) => mapThing(
    thing2,
    (cellOrValue) => tryReturn(() => encodeIfJson(cellOrValue), cellOrValue)
  )
);
var everyCallback = (callbacks, ...ids) => arrayEvery(callbacks, (callback) => callback(...ids));
var createMiddleware = getCreateFunction((store, destroyThing) => {
  const fluent = (actions) => {
    actions();
    return middleware;
  };
  const addCallback = (callbacks) => (callback) => fluent(() => arrayPush(callbacks, callback));
  const willSetContentCallbacks = [];
  const willSetTablesCallbacks = [];
  const willSetTableCallbacks = [];
  const willSetRowCallbacks = [];
  const willSetCellCallbacks = [];
  const willSetValuesCallbacks = [];
  const willSetValueCallbacks = [];
  const willDelTablesCallbacks = [];
  const willDelTableCallbacks = [];
  const willDelRowCallbacks = [];
  const willDelCellCallbacks = [];
  const willDelValuesCallbacks = [];
  const willDelValueCallbacks = [];
  const willApplyChangesCallbacks = [];
  const allCallbacks = [
    willSetContentCallbacks,
    willSetTablesCallbacks,
    willSetTableCallbacks,
    willSetRowCallbacks,
    willSetCellCallbacks,
    willSetValuesCallbacks,
    willSetValueCallbacks,
    willDelTablesCallbacks,
    willDelTableCallbacks,
    willDelRowCallbacks,
    willDelCellCallbacks,
    willDelValuesCallbacks,
    willDelValueCallbacks,
    willApplyChangesCallbacks
  ];
  const willSetContent = (content, encoded) => encoded ? reduceDecodedCallbacks(
    willSetContentCallbacks,
    content,
    ([tables, values], mapCellOrValue) => [
      objMap3(tables, mapCellOrValue),
      objMap(values, mapCellOrValue)
    ]
  ) : reduceCallbacks(willSetContentCallbacks, content);
  const willSetTables = (tables) => reduceDecodedCallbacks(willSetTablesCallbacks, tables, objMap3);
  const willSetTable = (tableId, table) => reduceDecodedCallbacks(willSetTableCallbacks, table, objMap2, tableId);
  const willSetRow = (tableId, rowId, row) => reduceDecodedCallbacks(willSetRowCallbacks, row, objMap, tableId, rowId);
  const willSetCell = (tableId, rowId, cellId, cell) => reduceDecodedCallbacks(
    willSetCellCallbacks,
    cell,
    (cell2, mapCell) => mapCell(cell2),
    tableId,
    rowId,
    cellId
  );
  const willSetValues = (values) => reduceDecodedCallbacks(willSetValuesCallbacks, values, objMap);
  const willSetValue = (valueId, value) => reduceDecodedCallbacks(
    willSetValueCallbacks,
    value,
    (value2, mapValue) => mapValue(value2),
    valueId
  );
  const willDelTables = () => everyCallback(willDelTablesCallbacks);
  const willDelTable = (tableId) => everyCallback(willDelTableCallbacks, tableId);
  const willDelRow = (tableId, rowId) => everyCallback(willDelRowCallbacks, tableId, rowId);
  const willDelCell = (tableId, rowId, cellId) => everyCallback(willDelCellCallbacks, tableId, rowId, cellId);
  const willDelValues = () => everyCallback(willDelValuesCallbacks);
  const willDelValue = (valueId) => everyCallback(willDelValueCallbacks, valueId);
  const willApplyChanges = (changes, encoded) => encoded ? reduceDecodedCallbacks(willApplyChangesCallbacks, changes, mapChanges) : reduceCallbacks(willApplyChangesCallbacks, changes);
  const getStore = () => store;
  const addWillSetContentCallback = addCallback(willSetContentCallbacks);
  const addWillSetTablesCallback = addCallback(willSetTablesCallbacks);
  const addWillSetTableCallback = addCallback(willSetTableCallbacks);
  const addWillSetRowCallback = addCallback(willSetRowCallbacks);
  const addWillSetCellCallback = addCallback(willSetCellCallbacks);
  const addWillSetValuesCallback = addCallback(willSetValuesCallbacks);
  const addWillSetValueCallback = addCallback(willSetValueCallbacks);
  const addWillDelTablesCallback = addCallback(willDelTablesCallbacks);
  const addWillDelTableCallback = addCallback(willDelTableCallbacks);
  const addWillDelRowCallback = addCallback(willDelRowCallbacks);
  const addWillDelCellCallback = addCallback(willDelCellCallbacks);
  const addWillDelValuesCallback = addCallback(willDelValuesCallbacks);
  const addWillDelValueCallback = addCallback(willDelValueCallbacks);
  const addWillApplyChangesCallback = addCallback(willApplyChangesCallbacks);
  const destroy = () => {
    if (destroyThing()) {
      store._[4]();
      arrayForEach(allCallbacks, arrayClear);
    }
  };
  const middleware = objFreeze({
    getStore,
    addWillSetContentCallback,
    addWillSetTablesCallback,
    addWillSetTableCallback,
    addWillSetRowCallback,
    addWillSetCellCallback,
    addWillSetValuesCallback,
    addWillSetValueCallback,
    addWillDelTablesCallback,
    addWillDelTableCallback,
    addWillDelRowCallback,
    addWillDelCellCallback,
    addWillDelValuesCallback,
    addWillDelValueCallback,
    addWillApplyChangesCallback,
    destroy
  });
  store._[4](
    willSetContent,
    willSetTables,
    willSetTable,
    willSetRow,
    willSetCell,
    willSetValues,
    willSetValue,
    willDelTables,
    willDelTable,
    willDelRow,
    willDelCell,
    willDelValues,
    willDelValue,
    willApplyChanges,
    () => !isEmpty(willSetRowCallbacks)
  );
  return middleware;
});
var PARAMS_TABLE = "_";
var PARAM_LISTENER_PREFIX = "p";
var createQueries = getCreateFunction((store) => {
  const createStore2 = store._[0];
  const paramStore = createStore2();
  const resultStore = createStore2();
  const preStores = mapNew();
  const resultStores = mapNew();
  const committingQueryIds = setNew();
  const routedResultListeners = mapNew();
  const routedResultListenerIds = mapNew();
  const resultListenerStats = {
    table: 0,
    tableCellIds: 0,
    rowCount: 0,
    rowIds: 0,
    sortedRowIds: 0,
    row: 0,
    cellIds: 0,
    cell: 0
  };
  const preStoreListenerIds = mapNew();
  const sourceStoreListenerIds = mapNew();
  const selectAllListenerIds = mapNew();
  const selectAllRetryListenerIds = mapNew();
  const selectAllQuerySources = mapNew();
  const referencedQueryIds = mapNew();
  const assertNoMappedSelectAllCycle = (queryId, nextQuerySources) => {
    const getQuerySources = (sourceQueryId) => sourceQueryId === queryId ? nextQuerySources : mapGet(selectAllQuerySources, sourceQueryId);
    const reachesQuery = (sourceQueryId, targetQueryId, visitedQueryIds = setNew()) => {
      if (sourceQueryId === targetQueryId) {
        return true;
      }
      if (collHas(visitedQueryIds, sourceQueryId)) {
        return false;
      }
      setAdd(visitedQueryIds, sourceQueryId);
      return !collEvery(
        getQuerySources(sourceQueryId),
        (_changesCellId, nextQueryId) => !reachesQuery(nextQueryId, targetQueryId, visitedQueryIds)
      );
    };
    const hasMappedCycle = (sourceQueryId, querySources) => !collEvery(
      querySources,
      (changesCellId, nextQueryId) => !changesCellId || !reachesQuery(nextQueryId, sourceQueryId)
    );
    if (hasMappedCycle(queryId, nextQuerySources) || !collEvery(
      selectAllQuerySources,
      (querySources, sourceQueryId) => sourceQueryId === queryId || !hasMappedCycle(sourceQueryId, querySources)
    )) {
      errorThrow(ERROR_QUERY_SELECT_ALL_CYCLE);
    }
  };
  const {
    _: [, addListener, callListeners],
    delListener: delListenerImpl
  } = resultStore;
  const [
    getStore,
    getQueryIds,
    forEachQuery,
    hasQuery,
    getTableId,
    getQueryArgs,
    setQueryArgs,
    setDefinition,
    ,
    delDefinition,
    addQueryIdsListenerImpl,
    destroyImpl
  ] = getDefinableFunctions(
    store,
    () => [],
    getUndefined,
    addListener,
    callListeners
  );
  const getArgs = (queryId, definition) => isUndefined(definition) ? getQueryArgs(queryId) : [definition[1], EMPTY_STRING, definition[2]];
  const getResultStore = (queryId) => mapEnsure(resultStores, queryId, createStore2);
  const addPreStoreListener = (preStore, storeListenerIds, ...listenerIds) => arrayForEach(
    listenerIds,
    (listenerId) => setAdd(mapEnsure(storeListenerIds, preStore, setNew), listenerId)
  );
  const resetStoreListeners = (storeListenerIds) => mapForEach(
    storeListenerIds,
    (store2, listenerIds) => collForEach(listenerIds, (listenerId) => store2.delListener(listenerId))
  );
  const resetPreStores = (queryId) => {
    resetStoreListeners(mapGet(preStoreListenerIds, queryId));
    mapSet(preStoreListenerIds, queryId);
    arrayForEach(
      [mapGet(resultStores, queryId), mapGet(preStores, queryId)],
      (store2) => store2?.delTable(queryId)
    );
  };
  const addSourceStoreListeners = (sourceStore, storeListenerIds, ...listenerIds) => {
    const listenerIdSet = mapEnsure(storeListenerIds, sourceStore, setNew);
    arrayForEach(
      listenerIds,
      (listenerId) => setAdd(listenerIdSet, listenerId)
    );
    return listenerIds;
  };
  const delSourceStoreListeners = (sourceStore, storeListenerIds, listenerId) => ifNotUndefined(mapGet(storeListenerIds, sourceStore), (allListenerIds) => {
    sourceStore.delListener(listenerId);
    collDel(allListenerIds, listenerId);
    if (collIsEmpty(allListenerIds)) {
      mapSet(storeListenerIds, sourceStore);
    }
  });
  const resetSourceStores = (queryId) => {
    resetStoreListeners(mapGet(sourceStoreListenerIds, queryId));
    mapSet(sourceStoreListenerIds, queryId);
  };
  const clearSelectAllRetryListeners = (queryId) => ifNotUndefined(
    mapGet(selectAllRetryListenerIds, queryId),
    (listenerIds) => {
      mapForEach(
        listenerIds,
        (sourceStore, listenerIdsByTableId) => mapForEach(
          listenerIdsByTableId,
          (_sourceTableId, listenerId) => sourceStore.delListener(listenerId)
        )
      );
      mapSet(selectAllRetryListenerIds, queryId);
    }
  );
  const addSelectAllRetryListener = (queryId, sourceStore, sourceTableId) => {
    const listenerIdsByTableId = mapEnsure(
      mapEnsure(selectAllRetryListenerIds, queryId, mapNew),
      sourceStore,
      mapNew
    );
    mapEnsure(
      listenerIdsByTableId,
      sourceTableId,
      () => sourceStore.addTableListener(
        sourceTableId,
        () => setQueryDefinitionImpl(queryId)
      )
    );
  };
  const syncSelectAllListeners = (queryId, nextSources = mapNew()) => {
    const listenerIds = mapEnsure(selectAllListenerIds, queryId, mapNew);
    mapForEach(listenerIds, (sourceStore, listenerIdsByTableId) => {
      mapForEach(
        listenerIdsByTableId,
        (sourceTableId, listenerId) => collHas(mapGet(nextSources, sourceStore), sourceTableId) ? 0 : (sourceStore.delListener(listenerId), mapSet(listenerIdsByTableId, sourceTableId))
      );
      if (collIsEmpty(listenerIdsByTableId)) {
        mapSet(listenerIds, sourceStore);
      }
    });
    mapForEach(nextSources, (sourceStore, tableIds) => {
      const listenerIdsByTableId = mapEnsure(listenerIds, sourceStore, mapNew);
      collForEach(
        tableIds,
        (sourceTableId) => mapEnsure(
          listenerIdsByTableId,
          sourceTableId,
          () => sourceStore.addTableCellIdsListener(
            sourceTableId,
            () => tryCatchSync(
              () => setQueryDefinitionImpl(queryId),
              (error) => {
                addSelectAllRetryListener(queryId, sourceStore, sourceTableId);
                throw error;
              }
            )
          )
        )
      );
    });
    if (collIsEmpty(listenerIds)) {
      mapSet(selectAllListenerIds, queryId);
    }
  };
  const isResultStoreReferenced = (queryId, resultStore2) => !(collEvery(
    routedResultListeners,
    ([, storeListenerIds]) => collEvery(storeListenerIds, ([store2]) => store2 !== resultStore2)
  ) && collEvery(
    referencedQueryIds,
    (queryIds) => !collHas(queryIds, queryId)
  ) && arrayEvery(
    [preStoreListenerIds, sourceStoreListenerIds],
    (storeListenerIds) => collEvery(
      storeListenerIds,
      (stores) => !collHas(stores, resultStore2)
    )
  ));
  const cleanStores = () => {
    mapForEach(
      preStores,
      (queryId) => hasQuery(queryId) ? 0 : mapSet(preStores, queryId)
    );
    mapForEach(
      resultStores,
      (queryId, resultStore2) => hasQuery(queryId) || isResultStoreReferenced(queryId, resultStore2) ? 0 : mapSet(resultStores, queryId)
    );
  };
  const synchronizeTransactions = (fromStore, toStore, storeListenerIds) => {
    addPreStoreListener(
      fromStore,
      storeListenerIds,
      fromStore.addWillFinishTransactionListener(toStore.startTransaction)
    );
    addPreStoreListener(
      fromStore,
      storeListenerIds,
      fromStore.addDidFinishTransactionListener(
        () => toStore.finishTransaction()
      )
    );
  };
  const setOrDelParamValues = (queryId, paramValues) => (objIsEmpty(paramValues) ? paramStore.delRow : paramStore.setRow)(
    PARAMS_TABLE,
    queryId,
    { ...paramValues }
  );
  const addRoutedResultListener = (stat, queryId, addStoreListener) => {
    const listenerId = addListener(getUndefined, routedResultListenerIds);
    const storeListenerIds = mapNew();
    const syncStoreListeners = () => {
      const queryIds = queryId == null ? getQueryIds() : [queryId];
      arrayForEach(
        queryIds,
        (queryId2) => collHas(storeListenerIds, queryId2) ? 0 : mapSet(storeListenerIds, queryId2, [
          getResultStore(queryId2),
          addStoreListener(getResultStore(queryId2), queryId2)
        ])
      );
      mapForEach(
        storeListenerIds,
        (storeQueryId, [store2, storeListenerId]) => queryId == null && hasQuery(storeQueryId) || storeQueryId == queryId ? 0 : (() => {
          store2.delListener(storeListenerId);
          mapSet(storeListenerIds, storeQueryId);
        })()
      );
    };
    syncStoreListeners();
    mapSet(routedResultListeners, listenerId, [
      stat,
      storeListenerIds,
      queryId == null ? addQueryIdsListenerImpl(syncStoreListeners) : void 0
    ]);
    resultListenerStats[stat]++;
    return listenerId;
  };
  const setQueryDefinition = (queryId, tableIdOrAsQuery, tableIdOrBuild, buildOrParamValues, paramValuesIfSourceIsQuery = {}) => {
    const [tableId, build, sourceIsQuery, paramValues] = isTrue(
      tableIdOrAsQuery
    ) ? [tableIdOrBuild, buildOrParamValues, 1, paramValuesIfSourceIsQuery] : [tableIdOrAsQuery, tableIdOrBuild, 0, buildOrParamValues ?? {}];
    const definition = [tableId, build, sourceIsQuery, paramValues];
    setQueryDefinitionImpl(queryId, definition);
    cleanStores();
    store._[11](
      () => hasQuery(queryId) ? setQueryDefinitionImpl(queryId) : 0
    );
    return queries;
  };
  const runQueryDefinition = (queryId, stagedDefinition, definition, commit) => getResultStore(queryId).transaction(
    () => ifNotUndefined(getArgs(queryId, definition), ([build, , asQuery]) => {
      const [nextPreStoreListenerIds, nextSourceStoreListenerIds] = stagedDefinition;
      const tableId = definition?.[0] ?? getTableId(queryId);
      const rootStore = asQuery ? getResultStore(tableId) : store;
      const resultStore2 = getResultStore(queryId);
      const paramValues = definition?.[3] ?? getParamValues(queryId);
      const nextReferencedQueryIds = stagedDefinition[4];
      if (asQuery) {
        setAdd(nextReferencedQueryIds, tableId);
      }
      const selectionEntries = [];
      let hasSelectAll = false;
      let selectCount = 0;
      const joinEntries = [
        [void 0, [tableId, void 0, void 0, [], mapNew(), rootStore]]
      ];
      const wheres = [];
      const groupEntries = [];
      const havings = [];
      const param = (paramId) => objGet(paramValues, paramId);
      const select = (arg1, arg2, arg3) => {
        const joinedTableId = isTrue(arg1) ? arg2 : arg1;
        const joinedCellId = isTrue(arg1) ? arg3 : arg2;
        const selectEntry = isFunction(arg1) ? [0, selectCount + EMPTY_STRING, arg1] : isUndefined(joinedCellId) ? [0, arg1, (getTableCell) => getTableCell(arg1)] : [
          0,
          joinedCellId,
          (getTableCell) => isTrue(arg1) ? getTableCell(true, joinedTableId, joinedCellId) : getTableCell(joinedTableId, joinedCellId)
        ];
        selectCount++;
        arrayPush(selectionEntries, selectEntry);
        return {
          as: (selectedCellId) => selectEntry[1] = selectedCellId
        };
      };
      const selectAll = (arg1, arg2, arg3) => {
        hasSelectAll = true;
        const joinedTableId = isTrue(arg1) ? arg2 : arg1;
        const prefixOrMapper = isTrue(arg1) ? arg3 : arg2;
        arrayPush(selectionEntries, [
          1,
          joinedTableId,
          isFunction(prefixOrMapper) ? prefixOrMapper : (cellId) => (prefixOrMapper ?? EMPTY_STRING) + cellId,
          isFunction(prefixOrMapper) || !isUndefined(prefixOrMapper) && prefixOrMapper !== EMPTY_STRING ? 1 : 0
        ]);
      };
      const join = (arg1, arg2, arg3, arg4) => {
        const joinedTableId = isTrue(arg1) ? arg2 : arg1;
        const [fromJoinAlias, onArg] = isTrue(arg1) ? isUndefined(arg4) || isFunction(arg3) ? [void 0, arg3] : [arg3, arg4] : isUndefined(arg3) || isFunction(arg2) ? [void 0, arg2] : [arg2, arg3];
        const sourceIsQuery = isTrue(arg1);
        const sourceStore = sourceIsQuery ? getResultStore(joinedTableId) : store;
        if (sourceIsQuery) {
          setAdd(nextReferencedQueryIds, joinedTableId);
        }
        const joinEntry = [
          joinedTableId,
          [
            joinedTableId,
            fromJoinAlias,
            isFunction(onArg) ? onArg : (getCell) => getCell(onArg),
            [],
            mapNew(),
            sourceStore
          ]
        ];
        arrayPush(joinEntries, joinEntry);
        return { as: (joinedTableId2) => joinEntry[0] = joinedTableId2 };
      };
      const where = (arg1, arg2, arg3, arg4) => arrayPush(
        wheres,
        isFunction(arg1) ? arg1 : isTrue(arg1) ? (getTableCell) => getTableCell(true, arg2, arg3) === arg4 : isUndefined(arg3) ? (getTableCell) => getTableCell(arg1) === arg2 : (getTableCell) => getTableCell(arg1, arg2) === arg3
      );
      const group = (selectedCellId, aggregate, aggregateAdd, aggregateRemove, aggregateReplace) => {
        const groupEntry = [
          selectedCellId,
          [
            selectedCellId,
            isFunction(aggregate) ? [aggregate, aggregateAdd, aggregateRemove, aggregateReplace] : mapGet(numericAggregators, aggregate) ?? [
              (_cells, length) => length
            ]
          ]
        ];
        arrayPush(groupEntries, groupEntry);
        return { as: (groupedCellId) => groupEntry[0] = groupedCellId };
      };
      const having = (arg1, arg2) => arrayPush(
        havings,
        isFunction(arg1) ? arg1 : (getSelectedOrGroupedCell) => getSelectedOrGroupedCell(arg1) === arg2
      );
      build({ select, selectAll, join, where, group, having, param });
      const joins = mapNew(joinEntries);
      mapForEach(
        joins,
        (joinAlias, [, fromJoinAlias]) => ifNotUndefined(
          mapGet(joins, fromJoinAlias),
          ({ 3: toJoinAliases2 }) => isUndefined(joinAlias) ? 0 : arrayPush(toJoinAliases2, joinAlias)
        )
      );
      const isRootSelectAll = (joinedTableId) => isUndefined(joinedTableId);
      const getSelectAllJoin = (joinedTableId) => mapGet(
        joins,
        isRootSelectAll(joinedTableId) ? void 0 : joinedTableId
      );
      const nextSelectAllQuerySources = stagedDefinition[5];
      arrayForEach(
        selectionEntries,
        ([selectAll2, selectedOrJoinedTableId, , changesCellId = 0]) => selectAll2 ? ifNotUndefined(
          getSelectAllJoin(selectedOrJoinedTableId),
          ([sourceQueryId, , , , , sourceStore]) => sourceStore === store ? 0 : mapSet(
            nextSelectAllQuerySources,
            sourceQueryId,
            mapGet(nextSelectAllQuerySources, sourceQueryId) || changesCellId ? 1 : 0
          )
        ) : 0
      );
      assertNoMappedSelectAllCycle(queryId, nextSelectAllQuerySources);
      resultStore2.delTable(queryId);
      if (isEmpty(selectionEntries)) {
        commit?.();
        return queries;
      }
      const groups = mapNew(groupEntries);
      const hasGroupsOrHavings = !collIsEmpty(groups) || !isEmpty(havings);
      const selectEntries = [];
      const selectAllSources = stagedDefinition[3];
      arrayForEach(
        selectionEntries,
        ([selectAll2, selectedOrJoinedTableId, clauseOrMapper]) => {
          if (selectAll2) {
            if (hasGroupsOrHavings) {
              ifNotUndefined(
                getSelectAllJoin(selectedOrJoinedTableId),
                ([realTableId, , , , , sourceStore]) => {
                  setAdd(
                    mapEnsure(selectAllSources, sourceStore, setNew),
                    realTableId
                  );
                  arrayForEach(
                    arraySort(sourceStore.getTableCellIds(realTableId)),
                    (cellId) => arrayPush(selectEntries, [
                      clauseOrMapper(cellId),
                      getUndefined
                    ])
                  );
                }
              );
            }
          } else {
            arrayPush(selectEntries, [
              selectedOrJoinedTableId,
              clauseOrMapper
            ]);
          }
        }
      );
      const selects = mapNew(selectEntries);
      if (hasGroupsOrHavings && collIsEmpty(selects)) {
        commit?.();
        return queries;
      }
      const selectJoinWhereStore = hasGroupsOrHavings ? stagedDefinition[2] = createStore2() : resultStore2;
      if (hasGroupsOrHavings) {
        const groupedSelectedCellIds = mapNew();
        mapForEach(
          groups,
          (groupedCellId, [selectedCellId, aggregators]) => setAdd(mapEnsure(groupedSelectedCellIds, selectedCellId, setNew), [
            groupedCellId,
            aggregators
          ])
        );
        const groupBySelectedCellIds = setNew();
        mapForEach(
          selects,
          (selectedCellId) => collHas(groupedSelectedCellIds, selectedCellId) ? 0 : setAdd(groupBySelectedCellIds, selectedCellId)
        );
        const tree = mapNew();
        const getGroupKey = (cell) => isUndefined(cell) ? void 0 : encodeIfJson(cell);
        const writeGroupRow = (leaf, changedGroupedSelectedCells, selectedRowId, forceRemove) => ifNotUndefined(
          leaf,
          ([selectedCells, selectedRowIds, groupRowId, groupRow]) => {
            mapForEach(
              changedGroupedSelectedCells,
              (selectedCellId, [newCell]) => {
                const selectedCell = mapEnsure(
                  selectedCells,
                  selectedCellId,
                  mapNew
                );
                const oldLeafCell = mapGet(selectedCell, selectedRowId);
                const newLeafCell = forceRemove ? void 0 : newCell;
                if (oldLeafCell !== newLeafCell) {
                  const oldNewSet = setNew([[oldLeafCell, newLeafCell]]);
                  const oldLength = collSize(selectedCell);
                  mapSet(selectedCell, selectedRowId, newLeafCell);
                  collForEach(
                    mapGet(groupedSelectedCellIds, selectedCellId),
                    ([groupedCellId, aggregators]) => {
                      const aggregateValue = getAggregateValue(
                        groupRow[groupedCellId],
                        oldLength,
                        selectedCell,
                        oldNewSet,
                        aggregators
                      );
                      if (isUndefined(getCellOrValueType(aggregateValue))) {
                        objDel(groupRow, groupedCellId);
                      } else {
                        objSet(groupRow, groupedCellId, aggregateValue);
                      }
                    }
                  );
                }
              }
            );
            const resultRow = objNew();
            objForEach(
              groupRow,
              (cell, cellId) => isUndefined(cell) ? 0 : objSet(resultRow, cellId, cell)
            );
            if (collIsEmpty(selectedRowIds) || objIsEmpty(resultRow) || !arrayEvery(
              havings,
              (having2) => having2((cellId) => groupRow[cellId])
            )) {
              if (!isUndefined(groupRowId)) {
                resultStore2.delRow(queryId, groupRowId);
                leaf[2] = void 0;
              }
            } else if (isUndefined(groupRowId)) {
              leaf[2] = resultStore2.addRow(queryId, resultRow);
            } else {
              resultStore2.setRow(queryId, groupRowId, resultRow);
            }
          }
        );
        addPreStoreListener(
          selectJoinWhereStore,
          nextPreStoreListenerIds,
          selectJoinWhereStore.addRowListener(
            queryId,
            null,
            (_store, _tableId, selectedRowId, getCellChange) => {
              const oldPath = [];
              const newPath = [];
              const changedGroupedSelectedCells = mapNew();
              const rowExists = selectJoinWhereStore.hasRow(
                queryId,
                selectedRowId
              );
              let changedLeaf = !rowExists;
              collForEach(groupBySelectedCellIds, (selectedCellId) => {
                const [changed, oldCell, newCell] = getCellChange(
                  queryId,
                  selectedRowId,
                  selectedCellId
                );
                arrayPush(oldPath, getGroupKey(oldCell));
                arrayPush(newPath, getGroupKey(newCell));
                changedLeaf ||= changed;
              });
              mapForEach(groupedSelectedCellIds, (selectedCellId) => {
                const [changed, , newCell] = getCellChange(
                  queryId,
                  selectedRowId,
                  selectedCellId
                );
                if (changedLeaf || changed) {
                  mapSet(changedGroupedSelectedCells, selectedCellId, [
                    newCell
                  ]);
                }
              });
              if (changedLeaf) {
                writeGroupRow(
                  visitTree(tree, oldPath, void 0, ([, selectedRowIds]) => {
                    collDel(selectedRowIds, selectedRowId);
                    return collIsEmpty(selectedRowIds);
                  }),
                  changedGroupedSelectedCells,
                  selectedRowId,
                  1
                );
              }
              if (rowExists) {
                writeGroupRow(
                  visitTree(
                    tree,
                    newPath,
                    () => {
                      const groupRow = objNew();
                      collForEach(
                        groupBySelectedCellIds,
                        (selectedCellId) => objSet(
                          groupRow,
                          selectedCellId,
                          selectJoinWhereStore.getCell(
                            queryId,
                            selectedRowId,
                            selectedCellId
                          )
                        )
                      );
                      return [mapNew(), setNew(), void 0, groupRow];
                    },
                    ([, selectedRowIds]) => {
                      setAdd(selectedRowIds, selectedRowId);
                    }
                  ),
                  changedGroupedSelectedCells,
                  selectedRowId
                );
              }
            }
          )
        );
      }
      const writeSelectRow = (rootRowId) => {
        const getJoinCell = (arg1, arg2, arg3) => {
          const joinedTableId = isTrue(arg1) ? arg2 : arg1;
          const joinedCellId = isTrue(arg1) ? arg3 : arg2;
          if (isUndefined(joinedCellId)) {
            return rootStore.getCell(tableId, rootRowId, arg1);
          }
          if (joinedTableId === tableId && !isTrue(arg1)) {
            return rootStore.getCell(tableId, rootRowId, joinedCellId);
          }
          const join2 = mapGet(joins, joinedTableId);
          return isUndefined(join2) ? void 0 : join2[5].getCell(
            join2[0],
            mapGet(join2[4], rootRowId)?.[0],
            joinedCellId
          );
        };
        const writeSelectAllRow = () => {
          const resultRow = objNew();
          arrayForEach(
            selectionEntries,
            ([selectAll2, selectedOrJoinedTableId, clauseOrMapper]) => {
              if (selectAll2) {
                ifNotUndefined(
                  getSelectAllJoin(selectedOrJoinedTableId),
                  ([realTableId, , , , remoteIdPairs, sourceStore]) => {
                    const sourceRowId = isRootSelectAll(
                      selectedOrJoinedTableId
                    ) ? rootRowId : mapGet(remoteIdPairs, rootRowId)?.[0];
                    ifNotUndefined(
                      sourceRowId,
                      (sourceRowId2) => arrayForEach(
                        arraySort(
                          sourceStore.getCellIds(realTableId, sourceRowId2)
                        ),
                        (cellId) => objSet(
                          resultRow,
                          clauseOrMapper(cellId),
                          sourceStore.getCell(
                            realTableId,
                            sourceRowId2,
                            cellId
                          )
                        )
                      )
                    );
                  }
                );
              } else {
                const selectedCell = clauseOrMapper(getJoinCell, rootRowId);
                const selectedCellId = selectedOrJoinedTableId;
                if (isUndefined(selectedCell)) {
                  objDel(resultRow, selectedCellId);
                } else {
                  objSet(resultRow, selectedCellId, selectedCell);
                }
              }
            }
          );
          if (objIsEmpty(resultRow)) {
            selectJoinWhereStore.delRow(queryId, rootRowId);
          } else {
            selectJoinWhereStore.setRow(queryId, rootRowId, resultRow);
          }
        };
        selectJoinWhereStore.transaction(() => {
          if (!arrayEvery(wheres, (where2) => where2(getJoinCell))) {
            selectJoinWhereStore.delRow(queryId, rootRowId);
          } else if (hasGroupsOrHavings) {
            if (hasSelectAll) {
              writeSelectAllRow();
            } else {
              mapForEach(
                selects,
                (asCellId, tableCellGetter) => selectJoinWhereStore._[5](
                  queryId,
                  rootRowId,
                  asCellId,
                  tableCellGetter(getJoinCell, rootRowId)
                )
              );
            }
          } else if (hasSelectAll) {
            writeSelectAllRow();
          } else {
            mapForEach(
              selects,
              (asCellId, tableCellGetter) => selectJoinWhereStore._[5](
                queryId,
                rootRowId,
                asCellId,
                tableCellGetter(getJoinCell, rootRowId)
              )
            );
          }
        });
      };
      const updateJoins = (rootRowId, sourceStore, tableId2, rowId, toJoinAliases2) => {
        const getCell = (cellId) => sourceStore.getCell(tableId2, rowId, cellId);
        arrayForEach(toJoinAliases2, (joinAlias) => {
          const [
            realJoinedTableId,
            ,
            on,
            nextJoinAliases,
            remoteIdPairs,
            remoteSourceStore
          ] = mapGet(joins, joinAlias);
          const remoteRowId = isUndefined(rowId) ? void 0 : on?.(getCell, rowId);
          const previousRemote = mapGet(remoteIdPairs, rootRowId);
          const previousRemoteRowId = previousRemote?.[0];
          if (remoteRowId != previousRemoteRowId) {
            ifNotUndefined(
              previousRemote,
              ([, previousRemoteSourceStore, previousRemoteListenerId]) => delSourceStoreListeners(
                previousRemoteSourceStore,
                nextSourceStoreListenerIds,
                previousRemoteListenerId
              )
            );
            mapSet(
              remoteIdPairs,
              rootRowId,
              isUndefined(remoteRowId) ? void 0 : [
                remoteRowId,
                remoteSourceStore,
                ...addSourceStoreListeners(
                  remoteSourceStore,
                  nextSourceStoreListenerIds,
                  remoteSourceStore.addRowListener(
                    realJoinedTableId,
                    remoteRowId,
                    () => listenToTable(
                      rootRowId,
                      remoteSourceStore,
                      realJoinedTableId,
                      remoteRowId,
                      nextJoinAliases
                    )
                  )
                )
              ]
            );
            updateJoins(
              rootRowId,
              remoteSourceStore,
              realJoinedTableId,
              remoteRowId,
              nextJoinAliases
            );
          }
        });
      };
      const listenToTable = (rootRowId, sourceStore, tableId2, rowId, toJoinAliases2) => {
        updateJoins(rootRowId, sourceStore, tableId2, rowId, toJoinAliases2);
        writeSelectRow(rootRowId);
      };
      const { 3: toJoinAliases } = mapGet(joins, void 0);
      const rootRowChanged = (sourceStore, _tableId, rootRowId) => {
        if (rootStore.hasRow(tableId, rootRowId)) {
          listenToTable(
            rootRowId,
            rootStore,
            tableId,
            rootRowId,
            toJoinAliases
          );
        } else {
          selectJoinWhereStore.delRow(queryId, rootRowId);
          collForEach(
            joins,
            ({ 4: idsByRootRowId }) => ifNotUndefined(
              mapGet(idsByRootRowId, rootRowId),
              ([, sourceStore2, listenerId]) => {
                delSourceStoreListeners(
                  sourceStore2,
                  nextSourceStoreListenerIds,
                  listenerId
                );
                mapSet(idsByRootRowId, rootRowId);
              }
            )
          );
        }
      };
      selectJoinWhereStore.transaction(() => {
        arrayForEach(
          rootStore.getRowIds(tableId),
          (rootRowId) => rootRowChanged(rootStore, tableId, rootRowId)
        );
        addSourceStoreListeners(
          rootStore,
          nextSourceStoreListenerIds,
          rootStore.addRowListener(tableId, null, rootRowChanged)
        );
      });
      if (hasGroupsOrHavings) {
        synchronizeTransactions(
          selectJoinWhereStore,
          resultStore2,
          nextPreStoreListenerIds
        );
      }
      synchronizeTransactions(
        rootStore,
        selectJoinWhereStore,
        nextPreStoreListenerIds
      );
      commit?.();
      return queries;
    })
  );
  const setQueryDefinitionImpl = (queryId, definition) => {
    const stagedDefinition = [
      mapNew(),
      mapNew(),
      void 0,
      mapNew(),
      setNew(),
      mapNew()
    ];
    let committed = false;
    tryCatchSync(
      () => runQueryDefinition(queryId, stagedDefinition, definition, () => {
        ifNotUndefined(
          definition,
          (definition2) => commitQueryDefinition(queryId, definition2)
        );
        resetStoreListeners(mapGet(preStoreListenerIds, queryId));
        resetStoreListeners(mapGet(sourceStoreListenerIds, queryId));
        mapSet(
          preStoreListenerIds,
          queryId,
          collIsEmpty(stagedDefinition[0]) ? void 0 : stagedDefinition[0]
        );
        mapSet(
          sourceStoreListenerIds,
          queryId,
          collIsEmpty(stagedDefinition[1]) ? void 0 : stagedDefinition[1]
        );
        mapSet(preStores, queryId, stagedDefinition[2]);
        syncSelectAllListeners(queryId, stagedDefinition[3]);
        clearSelectAllRetryListeners(queryId);
        mapSet(
          referencedQueryIds,
          queryId,
          collIsEmpty(stagedDefinition[4]) ? void 0 : stagedDefinition[4]
        );
        mapSet(
          selectAllQuerySources,
          queryId,
          collIsEmpty(stagedDefinition[5]) ? void 0 : stagedDefinition[5]
        );
        committed = true;
      }),
      (error) => {
        if (!committed) {
          resetStoreListeners(stagedDefinition[0]);
          resetStoreListeners(stagedDefinition[1]);
        }
        cleanStores();
        throw error;
      }
    );
    return queries;
  };
  const commitQueryDefinition = (queryId, [tableId, build, asQuery, paramValues]) => {
    ifNotUndefined(
      getQueryArgs(queryId),
      ([, listenerId]) => paramStore.delListener(listenerId)
    );
    setAdd(committingQueryIds, queryId);
    tryFinally(
      () => {
        setDefinition(queryId, tableId);
        setQueryArgs(queryId, [
          build,
          paramStore.addRowListener(
            PARAMS_TABLE,
            queryId,
            () => collHas(committingQueryIds, queryId) ? 0 : setQueryDefinitionImpl(queryId),
            true
          ),
          asQuery
        ]);
        setOrDelParamValues(queryId, paramValues);
      },
      () => collDel(committingQueryIds, queryId)
    );
  };
  const delQueryDefinition = (queryId) => {
    ifNotUndefined(
      getQueryArgs(queryId),
      ([, listenerId]) => paramStore.delListener(listenerId)
    );
    paramStore.delRow(PARAMS_TABLE, queryId);
    resetPreStores(queryId);
    resetSourceStores(queryId);
    syncSelectAllListeners(queryId);
    clearSelectAllRetryListeners(queryId);
    mapSet(referencedQueryIds, queryId);
    mapSet(selectAllQuerySources, queryId);
    delDefinition(queryId);
    cleanStores();
    return queries;
  };
  const setParamValues = (queryId, paramValues) => {
    if (hasQuery(queryId)) {
      setOrDelParamValues(queryId, paramValues);
    }
    return queries;
  };
  const setParamValue = (queryId, paramId, value) => {
    if (hasQuery(queryId)) {
      paramStore.setCell(PARAMS_TABLE, queryId, paramId, value);
    }
    return queries;
  };
  const getParamValues = (queryId) => paramStore.getRow(PARAMS_TABLE, queryId);
  const getParamValue = (queryId, paramId) => paramStore.getCell(PARAMS_TABLE, queryId, paramId);
  const addQueryIdsListener = (listener) => addQueryIdsListenerImpl(() => listener(queries));
  const forEachResultTable = (tableCallback) => forEachQuery(
    (queryId) => getResultStore(queryId).hasTable(queryId) ? tableCallback(
      queryId,
      (rowCallback) => queries.forEachResultRow(queryId, rowCallback)
    ) : 0
  );
  const addParamValuesListener = (queryId, listener) => PARAM_LISTENER_PREFIX + paramStore.addRowListener(
    PARAMS_TABLE,
    queryId,
    (_store, _tableId, queryId2) => listener(queries, queryId2, getParamValues(queryId2))
  );
  const addParamValueListener = (queryId, paramId, listener) => PARAM_LISTENER_PREFIX + paramStore.addCellListener(
    PARAMS_TABLE,
    queryId,
    paramId,
    (_store, _tableId, queryId2, paramId2, paramValue) => listener(queries, queryId2, paramId2, paramValue)
  );
  const delListener = (listenerId) => {
    const routedResultListener = mapGet(routedResultListeners, listenerId);
    if (listenerId[0] == PARAM_LISTENER_PREFIX) {
      paramStore.delListener(slice(listenerId, 1));
    } else if (!isUndefined(routedResultListener)) {
      const [stat, storeListenerIds, queryIdsListenerId] = routedResultListener;
      mapForEach(
        storeListenerIds,
        (_queryId, [store2, storeListenerId]) => store2.delListener(storeListenerId)
      );
      ifNotUndefined(queryIdsListenerId, delListenerImpl);
      mapSet(routedResultListeners, listenerId);
      delListenerImpl(listenerId);
      resultListenerStats[stat]--;
    } else {
      delListenerImpl(listenerId);
    }
    cleanStores();
    return queries;
  };
  const getListenerStats = () => ({
    ...resultListenerStats,
    paramValues: paramStore.getListenerStats().row - size(getQueryIds()),
    paramValue: paramStore.getListenerStats().cell
  });
  const destroy = () => {
    arrayForEach(getQueryIds(), delQueryDefinition);
    destroyImpl();
  };
  const queries = {
    setQueryDefinition,
    delQueryDefinition,
    getParamValues,
    getParamValue,
    setParamValues,
    setParamValue,
    getStore,
    getQueryIds,
    forEachQuery,
    hasQuery,
    getTableId,
    forEachResultTable,
    addQueryIdsListener,
    addParamValuesListener,
    addParamValueListener,
    delListener,
    destroy,
    getListenerStats
  };
  const getListenerArgs = (args, argumentCount) => argumentCount == 5 ? [args[0], args[1] ?? void 0, args[2], args[3], args[4]] : slice(args, 0, argumentCount);
  const getResultListenerStat = (gettable) => gettable[0].toLowerCase() + slice(gettable, 1);
  objForEach(
    {
      [TABLE]: [2, 1],
      [TABLE + CELL_IDS]: [1, 1],
      [ROW_COUNT]: [1, 1],
      [ROW_IDS]: [1, 1],
      [SORTED_ROW_IDS]: [1, 5],
      [ROW]: [3, 2],
      [CELL_IDS]: [1, 2],
      [CELL]: [3, 3]
    },
    ([prefixCount, argumentCount], gettable) => {
      arrayForEach(
        slice([GET, "has", "forEach"], 0, prefixCount),
        (prefix) => objSet(
          queries,
          prefix + RESULT + gettable,
          (...args) => (mapGet(resultStores, args[0]) ?? resultStore)[prefix + gettable](
            ...args
          )
        )
      );
      objSet(
        queries,
        ADD + RESULT + gettable + LISTENER,
        (...args) => addRoutedResultListener(
          getResultListenerStat(gettable),
          args[0],
          (store2) => store2[ADD + gettable + LISTENER](
            ...getListenerArgs(args, argumentCount),
            (_store, ...listenerArgs) => args[argumentCount](queries, ...listenerArgs),
            true
          )
        )
      );
    }
  );
  return objFreeze(queries);
});
var createRelationships = getCreateFunction((store) => {
  const remoteTableIds = mapNew();
  const remoteRowIdListeners = mapNew();
  const localRowIdsListeners = mapNew();
  const linkedRowIdsListeners = mapNew();
  const [addListener, callListeners, delListenerImpl] = getListenerFunctions(
    () => relationships
  );
  const [
    getStore,
    getRelationshipIds,
    forEachRelationshipImpl,
    hasRelationship,
    getLocalTableId,
    getRelationship,
    ,
    ,
    setDefinitionAndListen,
    delDefinition,
    addRelationshipIdsListener,
    destroyImpl
  ] = getDefinableFunctions(
    store,
    () => [mapNew(), mapNew(), mapNew(), mapNew()],
    (value) => isUndefined(value) ? void 0 : value + EMPTY_STRING,
    addListener,
    callListeners
  );
  const getLinkedRowIdsCache = (relationshipId, firstRowId, skipCache) => ifNotUndefined(
    getRelationship(relationshipId),
    ([remoteRows, , linkedRowsCache]) => {
      if (!collHas(linkedRowsCache, firstRowId)) {
        const linkedRows = setNew();
        if (getLocalTableId(relationshipId) != getRemoteTableId(relationshipId)) {
          setAdd(linkedRows, firstRowId);
        } else {
          let rowId = firstRowId;
          while (!isUndefined(rowId) && !collHas(linkedRows, rowId)) {
            setAdd(linkedRows, rowId);
            rowId = mapGet(remoteRows, rowId);
          }
        }
        if (skipCache) {
          return linkedRows;
        }
        mapSet(linkedRowsCache, firstRowId, linkedRows);
      }
      return mapGet(linkedRowsCache, firstRowId);
    }
  );
  const delLinkedRowIdsCache = (relationshipId, firstRowId) => ifNotUndefined(
    getRelationship(relationshipId),
    ([, , linkedRowsCache]) => mapSet(linkedRowsCache, firstRowId)
  );
  const setRelationshipDefinition = (relationshipId, localTableId, remoteTableId, getRemoteRowId2) => {
    mapForEach(
      mapGet(linkedRowIdsListeners, relationshipId),
      (firstRowId) => getLinkedRowIdsCache(relationshipId, firstRowId)
    );
    mapSet(remoteTableIds, relationshipId, remoteTableId);
    setDefinitionAndListen(
      relationshipId,
      localTableId,
      (change, changedRemoteRowIds, _changedSortKeys, _rowValues, _sortKeys, force) => {
        const changedLocalRows = setNew();
        const changedRemoteRows = setNew();
        const linkedRows = setNew();
        const changedLinkedRows = setNew();
        const [localRows, remoteRows] = getRelationship(relationshipId);
        const linkedRowListeners = mapGet(
          linkedRowIdsListeners,
          relationshipId
        );
        mapForEach(linkedRowListeners, (firstRowId) => {
          getLinkedRowIdsCache(relationshipId, firstRowId);
          if (force) {
            setAdd(linkedRows, firstRowId);
          }
        });
        collForEach(
          changedRemoteRowIds,
          ([oldRemoteRowId, newRemoteRowId], localRowId) => {
            if (!isUndefined(oldRemoteRowId)) {
              setAdd(changedRemoteRows, oldRemoteRowId);
              ifNotUndefined(
                mapGet(remoteRows, oldRemoteRowId),
                (oldRemoteRow) => {
                  collDel(oldRemoteRow, localRowId);
                  if (collIsEmpty(oldRemoteRow)) {
                    mapSet(remoteRows, oldRemoteRowId);
                  }
                }
              );
            }
            if (!isUndefined(newRemoteRowId)) {
              setAdd(changedRemoteRows, newRemoteRowId);
              if (!collHas(remoteRows, newRemoteRowId)) {
                mapSet(remoteRows, newRemoteRowId, setNew());
              }
              setAdd(mapGet(remoteRows, newRemoteRowId), localRowId);
            }
            setAdd(changedLocalRows, localRowId);
            mapSet(localRows, localRowId, newRemoteRowId);
            mapForEach(linkedRowListeners, (firstRowId) => {
              if (collHas(
                getLinkedRowIdsCache(relationshipId, firstRowId),
                localRowId
              )) {
                setAdd(linkedRows, firstRowId);
              }
            });
          }
        );
        change();
        collForEach(linkedRows, (firstRowId) => {
          const oldLinkedRowIds = getLinkedRowIds(relationshipId, firstRowId);
          delLinkedRowIdsCache(relationshipId, firstRowId);
          if (!arrayIsEqual(
            oldLinkedRowIds,
            collValues(getLinkedRowIdsCache(relationshipId, firstRowId))
          )) {
            setAdd(changedLinkedRows, firstRowId);
          }
        });
        collForEach(
          changedLocalRows,
          (localRowId) => callListeners(remoteRowIdListeners, [relationshipId, localRowId])
        );
        collForEach(
          changedRemoteRows,
          (remoteRowId) => callListeners(localRowIdsListeners, [relationshipId, remoteRowId])
        );
        collForEach(
          changedLinkedRows,
          (firstRowId) => callListeners(linkedRowIdsListeners, [relationshipId, firstRowId])
        );
      },
      getRowCellFunction(getRemoteRowId2)
    );
    return relationships;
  };
  const forEachRelationship = (relationshipCallback) => forEachRelationshipImpl(
    (relationshipId) => relationshipCallback(
      relationshipId,
      (rowCallback) => store.forEachRow(getLocalTableId(relationshipId), rowCallback)
    )
  );
  const delRelationshipDefinition = (relationshipId) => {
    const relationship = getRelationship(relationshipId);
    const changedLinkedRows = arrayFilter(
      mapKeys(mapGet(linkedRowIdsListeners, relationshipId)),
      (firstRowId) => size(getLinkedRowIds(relationshipId, firstRowId)) > 1
    );
    mapSet(remoteTableIds, relationshipId);
    delDefinition(relationshipId);
    ifNotUndefined(relationship, ([localRows, remoteRows]) => {
      if (!hasRelationship(relationshipId)) {
        collForEach(
          localRows,
          (_remoteRowId, localRowId) => callListeners(remoteRowIdListeners, [relationshipId, localRowId])
        );
        collForEach(
          remoteRows,
          (_localRowIds, remoteRowId) => callListeners(localRowIdsListeners, [relationshipId, remoteRowId])
        );
        arrayForEach(
          changedLinkedRows,
          (firstRowId) => callListeners(linkedRowIdsListeners, [relationshipId, firstRowId])
        );
      }
    });
    return relationships;
  };
  const getRemoteTableId = (relationshipId) => mapGet(remoteTableIds, relationshipId);
  const getRemoteRowId = (relationshipId, localRowId) => mapGet(getRelationship(relationshipId)?.[0], localRowId);
  const getLocalRowIds = (relationshipId, remoteRowId) => collValues(mapGet(getRelationship(relationshipId)?.[1], remoteRowId));
  const getLinkedRowIds = (relationshipId, firstRowId) => isUndefined(getRelationship(relationshipId)) ? [firstRowId] : collValues(getLinkedRowIdsCache(relationshipId, firstRowId, true));
  const addRemoteRowIdListener = (relationshipId, localRowId, listener) => addListener(listener, remoteRowIdListeners, [relationshipId, localRowId]);
  const addLocalRowIdsListener = (relationshipId, remoteRowId, listener) => addListener(listener, localRowIdsListeners, [relationshipId, remoteRowId]);
  const addLinkedRowIdsListener = (relationshipId, firstRowId, listener) => {
    getLinkedRowIdsCache(relationshipId, firstRowId);
    return addListener(listener, linkedRowIdsListeners, [
      relationshipId,
      firstRowId
    ]);
  };
  const delListener = (listenerId) => {
    delLinkedRowIdsCache(...delListenerImpl(listenerId) ?? []);
    return relationships;
  };
  const destroy = () => {
    destroyImpl();
    collClear(remoteTableIds);
  };
  const getListenerStats = () => ({
    remoteRowId: collSize3(remoteRowIdListeners),
    localRowIds: collSize3(localRowIdsListeners),
    linkedRowIds: collSize3(linkedRowIdsListeners)
  });
  const relationships = {
    setRelationshipDefinition,
    delRelationshipDefinition,
    getStore,
    getRelationshipIds,
    forEachRelationship,
    hasRelationship,
    getLocalTableId,
    getRemoteTableId,
    getRemoteRowId,
    getLocalRowIds,
    getLinkedRowIds,
    addRelationshipIdsListener,
    addRemoteRowIdListener,
    addLocalRowIdsListener,
    addLinkedRowIdsListener,
    delListener,
    destroy,
    getListenerStats
  };
  return objFreeze(relationships);
});
export {
  addOrRemoveHash,
  createCheckpoints,
  createIndexes,
  createMergeableStore,
  createMetrics,
  createMiddleware,
  createQueries,
  createRelationships,
  createStore,
  defaultSorter,
  getCellHash,
  getCellInRowHash,
  getHash,
  getHlcFunctions,
  getRowHash,
  getRowInTableHash,
  getTableHash,
  getTableInTablesHash,
  getTablesHash,
  getUniqueId,
  getValueHash,
  getValueInValuesHash,
  getValuesHash,
  jsonParseWithUndefined,
  jsonStringWithUndefined
};
