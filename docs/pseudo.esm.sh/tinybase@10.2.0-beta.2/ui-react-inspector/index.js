// dist/ui-react-inspector/index.js
import React2 from "https://esm.sh/react@^19.3.1";
import { Fragment as Fragment$1, jsx as jsx2, jsxs } from "https://esm.sh/react@^19.3.1/jsx-runtime";

// dist/ui-react/index.js
import React from "https://esm.sh/react@^19.3.1";
import { jsx } from "https://esm.sh/react@^19.3.1/jsx-runtime";
var getTypeOf = (thing) => typeof thing;
var TINYBASE = "tinybase";
var EMPTY_STRING = "";
var STRING = getTypeOf(EMPTY_STRING);
var FUNCTION = getTypeOf(getTypeOf);
var LISTENER = "Listener";
var RESULT = "Result";
var GET = "get";
var SET = "set";
var ADD = "add";
var HAS = "Has";
var _HAS = "has";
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
var METRIC = "Metric";
var INDEX = "Index";
var SLICE = "Slice";
var RELATIONSHIP = "Relationship";
var REMOTE_ROW_ID = "Remote" + ROW + "Id";
var QUERY = "Query";
var CHECKPOINT = "Checkpoint";
var getIfNotFunction = (predicate) => (value, then, otherwise) => predicate(value) ? (
  /* istanbul ignore next */
  otherwise?.()
) : then(value);
var GLOBAL = globalThis;
var isNullish = (thing) => thing == null;
var isUndefined = (thing) => thing === void 0;
var ifNotNullish = getIfNotFunction(isNullish);
var ifNotUndefined = getIfNotFunction(isUndefined);
var isString = (thing) => getTypeOf(thing) == STRING;
var isFunction = (thing) => getTypeOf(thing) == FUNCTION;
var isArray = (thing) => Array.isArray(thing);
var size = (thing) => thing.length;
var getUndefined = () => void 0;
var arrayEvery = (array, cb) => array.every(cb);
var arrayIsEqual = (array1, array2) => size(array1) === size(array2) && arrayEvery(array1, (value1, index) => array2[index] === value1);
var arrayOrValueEqual = (value1, value2) => isArray(value1) && isArray(value2) ? arrayIsEqual(value1, value2) : value1 === value2;
var arrayMap = (array, cb) => array.map(cb);
var arrayFilter = (array, cb) => array.filter(cb);
var tryCatch = async (action, onError) => {
  try {
    return await action();
  } catch (error) {
  }
};
var tryFinallyAsync = async (action, finallyAction) => {
  try {
    return await action();
  } finally {
    await finallyAction();
  }
};
var object = Object;
var getPrototypeOf = (obj) => object.getPrototypeOf(obj);
var isObject = (obj) => !isNullish(obj) && ifNotNullish(
  getPrototypeOf(obj),
  (objPrototype) => objPrototype == object.prototype || isNullish(getPrototypeOf(objPrototype)),
  /* istanbul ignore next */
  () => true
);
var objIds = object.keys;
var objHas = (obj, id2) => object.hasOwn(obj, id2);
var objGet = (obj, id2) => ifNotUndefined(
  obj,
  (obj2) => ifNotUndefined(object.getOwnPropertyDescriptor(obj2, id2), () => obj2[id2])
);
var objEvery = (obj, cb) => {
  for (const id2 in obj) {
    if (objHas(obj, id2) && !cb(obj[id2], id2)) {
      return false;
    }
  }
  return true;
};
var objSize = (obj) => size(objIds(obj));
var objIsEqual = (obj1, obj2, isEqual3 = (value1, value2) => value1 === value2) => objSize(obj1) === objSize(obj2) && objEvery(
  obj1,
  (value1, index) => objHas(obj2, index) ? isObject(value1) ? (
    /* istanbul ignore next */
    isObject(obj2[index]) ? objIsEqual(obj2[index], value1, isEqual3) : false
  ) : isEqual3(value1, obj2[index]) : false
);
var jsonString = JSON.stringify;
var {
  Children,
  Fragment,
  PureComponent,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore
} = React;
var getProps = (getProps22, ...ids) => isUndefined(getProps22) ? {} : getProps22(...ids);
var TINYBASE_CONTEXT = TINYBASE + "_uirc";
var Context = GLOBAL[TINYBASE_CONTEXT] ? (
  /* istanbul ignore next */
  GLOBAL[TINYBASE_CONTEXT]
) : GLOBAL[TINYBASE_CONTEXT] = createContext([]);
var useThing = (id2, offset) => {
  const contextValue = useContext(Context);
  return isUndefined(id2) ? contextValue[offset * 2] : isString(id2) ? objGet(contextValue[offset * 2 + 1], id2) : id2;
};
var useThingOrThingById = (thingOrThingId, offset) => {
  const thing = useThing(thingOrThingId, offset);
  return isUndefined(thingOrThingId) || isString(thingOrThingId) ? thing : thingOrThingId;
};
var useThingIds = (offset) => objIds(useContext(Context)[offset * 2 + 1] ?? {});
var OFFSET_STORE = 0;
var OFFSET_METRICS = 1;
var OFFSET_INDEXES = 2;
var OFFSET_RELATIONSHIPS = 3;
var OFFSET_QUERIES = 4;
var OFFSET_CHECKPOINTS = 5;
var EMPTY_ARRAY = [];
var DEFAULTS = [
  {},
  [],
  [EMPTY_ARRAY, void 0, EMPTY_ARRAY],
  {},
  void 0,
  void 0,
  false,
  0
];
var cellOrValueEqual = (thing1, thing2) => thing1 === thing2 || (isObject(thing1) || isArray(thing1)) && jsonString(thing1) === jsonString(thing2);
var IS_EQUALS = [
  (obj1, obj2) => objIsEqual(obj1, obj2, cellOrValueEqual),
  arrayIsEqual,
  ([backwardIds1, currentId1, forwardIds1], [backwardIds2, currentId2, forwardIds2]) => currentId1 === currentId2 && arrayIsEqual(backwardIds1, backwardIds2) && arrayIsEqual(forwardIds1, forwardIds2),
  (paramValues1, paramValues2) => objIsEqual(paramValues1, paramValues2, arrayOrValueEqual),
  arrayOrValueEqual,
  cellOrValueEqual
];
var isEqual = (thing1, thing2) => thing1 === thing2;
var useCreateAsync = (store, create, createDeps, then, thenDeps, destroy, destroyDeps) => {
  const [, rerender] = useState();
  const creation = useMemo(
    () => [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [store, ...createDeps, ...thenDeps]
  );
  const [thing, setThing] = useState();
  const destroyRef = useRef(destroy);
  const destroyingRef = useRef(void 0);
  useEffect(
    () => {
      destroyRef.current = destroy;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [...destroyDeps]
  );
  useEffect(
    () => {
      let current = true;
      let createdThing;
      const destroyThing = (thing2) => tryFinallyAsync(
        () => thing2.destroy(),
        () => destroyRef.current?.(thing2)
      );
      void tryCatch(async () => {
        if (destroyingRef.current) {
          await destroyingRef.current;
        }
        if (!current) {
          return;
        }
        const nextThing = store ? await create(store) : void 0;
        if (!current) {
          if (nextThing) {
            await tryCatch(() => destroyThing(nextThing));
          }
          return;
        }
        createdThing = nextThing;
        setThing([creation, nextThing]);
        if (nextThing && then) {
          await then(nextThing);
          if (current) {
            rerender([]);
          }
        }
      });
      return () => {
        current = false;
        if (createdThing) {
          destroyingRef.current = tryCatch(() => destroyThing(createdThing));
        }
      };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [store, ...createDeps, ...thenDeps]
  );
  return thing?.[0] === creation ? thing[1] : void 0;
};
var addAndDelListener = (thing, listenable, ...args) => {
  const listenerId = thing?.[ADD + listenable + LISTENER]?.(...args);
  return () => thing?.delListener?.(listenerId);
};
var useListenable = (listenable, thing, returnType, args = EMPTY_ARRAY) => {
  const lastResultRef = useRef(DEFAULTS[returnType]);
  const getResult = useCallback(
    () => {
      const nextResult = thing?.[(returnType == 6 ? _HAS : GET) + listenable]?.(
        ...args
      ) ?? DEFAULTS[returnType];
      return !(IS_EQUALS[returnType] ?? isEqual)(
        nextResult,
        lastResultRef.current
      ) ? lastResultRef.current = nextResult : lastResultRef.current;
    },
    /* eslint-disable-next-line react-hooks/exhaustive-deps */
    [thing, returnType, listenable, ...args]
  );
  const subscribe = useCallback(
    (listener) => addAndDelListener(
      thing,
      (returnType == 6 ? HAS : EMPTY_STRING) + listenable,
      ...args,
      listener
    ),
    /* eslint-disable-next-line react-hooks/exhaustive-deps */
    [thing, returnType, listenable, ...args]
  );
  return useSyncExternalStore(subscribe, getResult, getResult);
};
var useSetCallback = (storeOrQueries, settable, get, getDeps = EMPTY_ARRAY, then = getUndefined, thenDeps = EMPTY_ARRAY, methodPrefix, ...args) => useCallback(
  (parameter) => ifNotUndefined(
    storeOrQueries,
    (obj) => ifNotUndefined(
      get(parameter, obj),
      (thing) => then(
        obj[methodPrefix + settable](
          ...argsOrGetArgs(args, obj, parameter),
          thing
        ),
        thing
      )
    )
  ),
  /* eslint-disable react-hooks/exhaustive-deps */
  [
    storeOrQueries,
    settable,
    ...getDeps,
    ...thenDeps,
    methodPrefix,
    ...nonFunctionDeps(args)
  ]
  /* eslint-enable react-hooks/exhaustive-deps */
);
var useStoreSetCallback = (storeOrStoreId, settable, get, getDeps, then, thenDeps, ...args) => useSetCallback(
  useStoreOrStoreById(storeOrStoreId),
  settable,
  get,
  getDeps,
  then,
  thenDeps,
  SET,
  ...args
);
var argsOrGetArgs = (args, store, parameter) => arrayMap(args, (arg) => isFunction(arg) ? arg(parameter, store) : arg);
var nonFunctionDeps = (args) => arrayFilter(args, (arg) => !isFunction(arg));
var useCreateStore = (create, createDeps = EMPTY_ARRAY) => useMemo(create, createDeps);
var useStoreIds = () => useThingIds(OFFSET_STORE);
var useStore = (id2) => useThing(id2, OFFSET_STORE);
var useStoreOrStoreById = (storeOrStoreId) => useThingOrThingById(storeOrStoreId, OFFSET_STORE);
var useTableIds = (storeOrStoreId) => useListenable(
  TABLE_IDS,
  useStoreOrStoreById(storeOrStoreId),
  1
  /* Array */
);
var useTableCellIds = (tableId, storeOrStoreId) => useListenable(
  TABLE + CELL_IDS,
  useStoreOrStoreById(storeOrStoreId),
  1,
  [tableId]
);
var useHasCell = (tableId, rowId, cellId, storeOrStoreId) => useListenable(CELL, useStoreOrStoreById(storeOrStoreId), 6, [
  tableId,
  rowId,
  cellId
]);
var useCell = (tableId, rowId, cellId, storeOrStoreId) => useListenable(
  CELL,
  useStoreOrStoreById(storeOrStoreId),
  5,
  [tableId, rowId, cellId]
);
var useValues = (storeOrStoreId) => useListenable(
  VALUES,
  useStoreOrStoreById(storeOrStoreId),
  0
  /* Object */
);
var useValueIds = (storeOrStoreId) => useListenable(
  VALUE_IDS,
  useStoreOrStoreById(storeOrStoreId),
  1
  /* Array */
);
var useValue = (valueId, storeOrStoreId) => useListenable(
  VALUE,
  useStoreOrStoreById(storeOrStoreId),
  5,
  [valueId]
);
var useSetCellCallback = (tableId, rowId, cellId, getCell, getCellDeps, storeOrStoreId, then, thenDeps) => useStoreSetCallback(
  storeOrStoreId,
  CELL,
  getCell,
  getCellDeps,
  then,
  thenDeps,
  tableId,
  rowId,
  cellId
);
var useSetValueCallback = (valueId, getValue, getValueDeps, storeOrStoreId, then, thenDeps) => useStoreSetCallback(
  storeOrStoreId,
  VALUE,
  getValue,
  getValueDeps,
  then,
  thenDeps,
  valueId
);
var useMetricsIds = () => useThingIds(OFFSET_METRICS);
var useMetrics = (id2) => useThing(id2, OFFSET_METRICS);
var useMetricsOrMetricsById = (metricsOrMetricsId) => useThingOrThingById(metricsOrMetricsId, OFFSET_METRICS);
var useMetricIds = (metricsOrMetricsId) => useListenable(
  METRIC + IDS,
  useMetricsOrMetricsById(metricsOrMetricsId),
  1
);
var useMetric = (metricId, metricsOrMetricsId) => useListenable(
  METRIC,
  useMetricsOrMetricsById(metricsOrMetricsId),
  5,
  [metricId]
);
var useIndexesIds = () => useThingIds(OFFSET_INDEXES);
var useIndexes = (id2) => useThing(id2, OFFSET_INDEXES);
var useIndexesOrIndexesById = (indexesOrIndexesId) => useThingOrThingById(indexesOrIndexesId, OFFSET_INDEXES);
var useSliceIds = (indexId, indexesOrIndexesId) => useListenable(
  SLICE + IDS,
  useIndexesOrIndexesById(indexesOrIndexesId),
  1,
  [indexId]
);
var useIndexIds = (indexesOrIndexesId) => useListenable(
  INDEX + IDS,
  useIndexesOrIndexesById(indexesOrIndexesId),
  1
);
var useRelationshipsIds = () => useThingIds(OFFSET_RELATIONSHIPS);
var useRelationships = (id2) => useThing(id2, OFFSET_RELATIONSHIPS);
var useRelationshipsOrRelationshipsById = (relationshipsOrRelationshipsId) => useThingOrThingById(relationshipsOrRelationshipsId, OFFSET_RELATIONSHIPS);
var useRelationshipIds = (relationshipsOrRelationshipsId) => useListenable(
  RELATIONSHIP + IDS,
  useRelationshipsOrRelationshipsById(relationshipsOrRelationshipsId),
  1
);
var useQueriesIds = () => useThingIds(OFFSET_QUERIES);
var useQueries = (id2) => useThing(id2, OFFSET_QUERIES);
var useQueriesOrQueriesById = (queriesOrQueriesId) => useThingOrThingById(queriesOrQueriesId, OFFSET_QUERIES);
var useQueryIds = (queriesOrQueriesId) => useListenable(
  QUERY + IDS,
  useQueriesOrQueriesById(queriesOrQueriesId),
  1
);
var useResultCell = (queryId, rowId, cellId, queriesOrQueriesId) => useListenable(
  RESULT + CELL,
  useQueriesOrQueriesById(queriesOrQueriesId),
  5,
  [queryId, rowId, cellId]
);
var useCheckpointsOrCheckpointsById = (checkpointsOrCheckpointsId) => useThingOrThingById(checkpointsOrCheckpointsId, OFFSET_CHECKPOINTS);
var useCheckpointIds = (checkpointsOrCheckpointsId) => useListenable(
  CHECKPOINT + IDS,
  useCheckpointsOrCheckpointsById(checkpointsOrCheckpointsId),
  2
);
var useCheckpoint = (checkpointId, checkpointsOrCheckpointsId) => useListenable(
  CHECKPOINT,
  useCheckpointsOrCheckpointsById(checkpointsOrCheckpointsId),
  5,
  [checkpointId]
);
var useCreatePersister = (store, create, createDeps = EMPTY_ARRAY, then, thenDeps = EMPTY_ARRAY, destroy, destroyDeps = EMPTY_ARRAY) => useCreateAsync(
  store,
  create,
  createDeps,
  then,
  thenDeps,
  destroy,
  destroyDeps
);
var Wrap = ({ children, separator, debugIds, id: id2 }) => {
  const separated = isUndefined(separator) || !isArray(children) ? children : arrayMap(children, (child, c) => c > 0 ? [separator, child] : child);
  return debugIds && !isUndefined(id2) ? [id2, ":{", separated, "}"] : separated;
};
var CheckpointView = ({ checkpoints, checkpointId, debugIds }) => /* @__PURE__ */ jsx(Wrap, {
  debugIds,
  id: checkpointId,
  children: useCheckpoint(checkpointId, checkpoints) ?? EMPTY_STRING
});
var ResultCellView = ({ queryId, rowId, cellId, queries, debugIds }) => /* @__PURE__ */ jsx(Wrap, {
  debugIds,
  id: cellId,
  children: EMPTY_STRING + (useResultCell(queryId, rowId, cellId, queries) ?? EMPTY_STRING)
});
var CellView = ({ tableId, rowId, cellId, store, debugIds }) => /* @__PURE__ */ jsx(Wrap, {
  debugIds,
  id: cellId,
  children: EMPTY_STRING + (useCell(tableId, rowId, cellId, store) ?? EMPTY_STRING)
});
var getUseCheckpointView = (getCheckpoints) => ({
  checkpoints,
  checkpointComponent: Checkpoint = CheckpointView,
  getCheckpointComponentProps,
  separator,
  debugIds
}) => {
  const resolvedCheckpoints = useCheckpointsOrCheckpointsById(checkpoints);
  return /* @__PURE__ */ jsx(Wrap, {
    separator,
    children: arrayMap(
      getCheckpoints(useCheckpointIds(resolvedCheckpoints)),
      (checkpointId) => /* @__PURE__ */ jsx(
        Checkpoint,
        {
          ...getProps(getCheckpointComponentProps, checkpointId),
          checkpoints: resolvedCheckpoints,
          checkpointId,
          debugIds
        },
        checkpointId
      )
    )
  });
};
var BackwardCheckpointsView = getUseCheckpointView(
  (checkpointIds) => checkpointIds[0]
);
var CurrentCheckpointView = getUseCheckpointView(
  (checkpointIds) => isNullish(checkpointIds[1]) ? [] : [checkpointIds[1]]
);
var ForwardCheckpointsView = getUseCheckpointView(
  (checkpointIds) => checkpointIds[2]
);
var ValueView = ({ valueId, store, debugIds }) => /* @__PURE__ */ jsx(Wrap, {
  debugIds,
  id: valueId,
  children: EMPTY_STRING + (useValue(valueId, store) ?? EMPTY_STRING)
});

// dist/ui-react-inspector/index.js
var getTypeOf2 = (thing) => typeof thing;
var TINYBASE2 = "tinybase";
var EMPTY_STRING2 = "";
var DOT = ".";
var STRING2 = getTypeOf2(EMPTY_STRING2);
var BOOLEAN = getTypeOf2(true);
var NUMBER = getTypeOf2(0);
var FUNCTION2 = getTypeOf2(getTypeOf2);
var OBJECT = "object";
var ARRAY = "array";
var TYPE = "type";
var ENUM = "enum";
var DEFAULT = "default";
var ALLOW_NULL = "allowNull";
var NULL = "null";
var LISTENER2 = "Listener";
var RESULT2 = "Result";
var GET2 = "get";
var SET2 = "set";
var ADD2 = "add";
var DEL = "del";
var HAS2 = "Has";
var _HAS2 = "has";
var IDS2 = "Ids";
var TABLE2 = "Table";
var TABLES2 = TABLE2 + "s";
var TABLE_IDS2 = TABLE2 + IDS2;
var ROW2 = "Row";
var ROW_COUNT2 = ROW2 + "Count";
var ROW_IDS2 = ROW2 + IDS2;
var SORTED_ROW_IDS2 = "Sorted" + ROW2 + IDS2;
var CELL2 = "Cell";
var CELL_IDS2 = CELL2 + IDS2;
var VALUE2 = "Value";
var VALUES2 = VALUE2 + "s";
var VALUE_IDS2 = VALUE2 + IDS2;
var SLICE2 = "Slice";
var REMOTE_ROW_ID2 = "Remote" + ROW2 + "Id";
var CURRENT_TARGET = "currentTarget";
var _VALUE = "value";
var KEYDOWN = "keydown";
var STORAGE = "storage";
var EXTRA = "extra";
var REQUIRED = "required";
var UNDEFINED = "\uFFFC";
var JSON_PREFIX = "\uFFFD";
var id = (key) => EMPTY_STRING2 + key;
var strSplit = (str, separator = EMPTY_STRING2, limit) => str.split(separator, limit);
var promise = Promise;
var math = Math;
var getIfNotFunction2 = (predicate) => (value, then, otherwise) => predicate(value) ? (
  /* istanbul ignore next */
  otherwise?.()
) : then(value);
var GLOBAL2 = globalThis;
var WINDOW = GLOBAL2.window;
var number = Number;
var string = String;
var boolean = Boolean;
var addEventListener = (target, event, listener) => {
  target.addEventListener(event, listener);
  return () => target.removeEventListener(event, listener);
};
var mathMax = math.max;
var mathMin = math.min;
var mathFloor = math.floor;
var isFiniteNumber = isFinite;
var isInstanceOf = (thing, cls) => thing instanceof cls;
var isNullish2 = (thing) => thing == null;
var isUndefined2 = (thing) => thing === void 0;
var isNull = (thing) => thing === null;
var isTrue = (thing) => thing === true;
var isFalse = (thing) => thing === false;
var ifNotNullish2 = getIfNotFunction2(isNullish2);
var ifNotUndefined2 = getIfNotFunction2(isUndefined2);
var isTypeStringOrBoolean = (type) => type == STRING2 || type == BOOLEAN;
var isString2 = (thing) => getTypeOf2(thing) == STRING2;
var isFunction2 = (thing) => getTypeOf2(thing) == FUNCTION2;
var isArray2 = (thing) => Array.isArray(thing);
var slice = (arrayOrString, start, end) => arrayOrString.slice(start, end);
var size2 = (thing) => thing.length;
var isEmpty = (thing) => size2(thing) == 0;
var test = (regex, subject) => regex.test(subject);
var getUndefined2 = () => void 0;
var getArg = (value) => value;
var promiseNew = (resolver) => new promise(resolver);
var structuredClone = GLOBAL2.structuredClone;
var arrayHas = (array, value) => array.includes(value);
var arrayIndexOf = (array, value) => array.indexOf(value);
var arrayEvery2 = (array, cb) => array.every(cb);
var arrayIsEqual2 = (array1, array2) => size2(array1) === size2(array2) && arrayEvery2(array1, (value1, index) => array2[index] === value1);
var arrayOrValueEqual2 = (value1, value2) => isArray2(value1) && isArray2(value2) ? arrayIsEqual2(value1, value2) : value1 === value2;
var arraySort = (array, sorter) => array.sort(sorter);
var arrayForEach = (array, cb) => array.forEach(cb);
var arrayJoin = (array, sep = EMPTY_STRING2) => array.join(sep);
var arrayMap2 = (array, cb) => array.map(cb);
var arrayFilter2 = (array, cb) => array.filter(cb);
var arrayClear = (array, to = size2(array)) => array.splice(0, to);
var arrayPush = (array, ...values) => array.push(...values);
var arrayShift = (array) => array.shift();
var object2 = Object;
var getPrototypeOf2 = (obj) => object2.getPrototypeOf(obj);
var objFrozen = object2.isFrozen;
var objEntries = object2.entries;
var isObject2 = (obj) => !isNullish2(obj) && ifNotNullish2(
  getPrototypeOf2(obj),
  (objPrototype) => objPrototype == object2.prototype || isNullish2(getPrototypeOf2(objPrototype)),
  /* istanbul ignore next */
  () => true
);
var objIds2 = object2.keys;
var objFreeze = object2.freeze;
var objHas2 = (obj, id2) => object2.hasOwn(obj, id2);
var objGet2 = (obj, id2) => ifNotUndefined2(
  obj,
  (obj2) => ifNotUndefined2(object2.getOwnPropertyDescriptor(obj2, id2), () => obj2[id2])
);
var objSet = (obj, id2, value) => {
  object2.defineProperty(obj, id2, {
    configurable: true,
    enumerable: true,
    value,
    writable: true
  });
  return value;
};
var objNew = (entries = []) => {
  const obj = object2.create(null);
  arrayForEach(entries, ([id2, value]) => objSet(obj, id2, value));
  return obj;
};
var objDel = (obj, id2) => {
  delete obj[id2];
  return obj;
};
var objForEach = (obj, cb) => arrayForEach(objIds2(obj), (id2) => cb(obj[id2], id2));
var objEvery2 = (obj, cb) => {
  for (const id2 in obj) {
    if (objHas2(obj, id2) && !cb(obj[id2], id2)) {
      return false;
    }
  }
  return true;
};
var objToArray = (obj, cb) => arrayMap2(objEntries(obj), ([id2, value]) => cb(value, id2));
var objMap = (obj, cb) => {
  const mapped = objNew();
  objForEach(obj, (value, id2) => objSet(mapped, id2, cb(value, id2)));
  return mapped;
};
var objSize2 = (obj) => size2(objIds2(obj));
var objIsEmpty = (obj) => isObject2(obj) && objSize2(obj) == 0;
var objIsEqual2 = (obj1, obj2, isEqual3 = (value1, value2) => value1 === value2) => objSize2(obj1) === objSize2(obj2) && objEvery2(
  obj1,
  (value1, index) => objHas2(obj2, index) ? isObject2(value1) ? (
    /* istanbul ignore next */
    isObject2(obj2[index]) ? objIsEqual2(obj2[index], value1, isEqual3) : false
  ) : isEqual3(value1, obj2[index]) : false
);
var objValidate = (obj, validateChild, onInvalidObj) => {
  if (isNullish2(obj) || !isObject2(obj) || objIsEmpty(obj) || objFrozen(obj)) {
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
var jsonString2 = JSON.stringify;
var jsonParse = JSON.parse;
var jsonStringWithMap = (obj) => jsonString2(
  obj,
  (_key, value) => isInstanceOf(value, Map) ? objNew([...value]) : value
);
var jsonStringWithUndefined = (obj) => jsonString2(obj, (_key, value) => isUndefined2(value) ? UNDEFINED : value);
var jsonParseWithUndefined = (str) => (
  // JSON.parse reviver removes properties with undefined values
  replaceUndefinedString(jsonParse(str))
);
var replaceUndefinedString = (obj) => obj === UNDEFINED ? void 0 : isArray2(obj) ? arrayMap2(obj, replaceUndefinedString) : isObject2(obj) ? objMap(obj, replaceUndefinedString) : obj;
var UNIQUE_ID = "tinybaseInspector";
var TITLE = "TinyBase Inspector";
var POSITIONS = ["left", "top", "bottom", "right", "full"];
var STATE_TABLE = "state";
var SORT_CELL = "sort";
var OPEN_CELL = "open";
var EDITABLE_CELL = "editable";
var POSITION_VALUE = "position";
var OPEN_VALUE = OPEN_CELL;
var NO_PROVIDED_OBJECTS_MESSAGE = "There are no Stores or other objects to inspect. Make sure you placed the Inspector inside a Provider component.";
var INSPECTOR_ERROR_MESSAGE = "Inspector error: please see console for details.";
var getInitialPosition = (position) => {
  const index = arrayIndexOf(POSITIONS, position);
  return index == -1 ? 1 : index;
};
var getUniqueId = (...args) => jsonStringWithMap(args);
var sortedIdsMap = (ids, callback) => arrayMap2(arraySort([...ids]), callback);
var img = "data:image/svg+xml,%3csvg viewBox='0 0 680 680' xmlns='http://www.w3.org/2000/svg' style='width:680px%3bheight:680px'%3e %3cpath stroke='white' stroke-width='80' fill='none' d='M340 617a84 241 90 11.01 0zM131 475a94 254 70 10428-124 114 286 70 01-428 124zm0-140a94 254 70 10428-124 114 286 70 01-428 124zm-12-127a94 254 70 00306 38 90 260 90 01-306-38zm221 3a74 241 90 11.01 0z' /%3e %3cpath fill='%23d81b60' d='M131 475a94 254 70 10428-124 114 286 70 01-428 124zm0-140a94 254 70 10428-124 114 286 70 01-428 124z' /%3e %3cpath d='M249 619a94 240 90 00308-128 114 289 70 01-308 128zM119 208a94 254 70 00306 38 90 260 90 01-306-38zm221 3a74 241 90 11.01 0z' /%3e%3c/svg%3e";
var PRE_CSS = 'url("';
var POST_CSS = '")';
var getCssSvg = (path, color = "white") => ({
  content: PRE_CSS + `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 -960 960 960' fill='${color}'><path d='${path}' /></svg>` + POST_CSS
});
var VERTICAL_THIN = "v560h120v-560h-120Z";
var VERTICAL_THICK = "v560h360v-560h-360Z";
var HORIZONTAL_THIN = "v120h560v-120h-560Z";
var HORIZONTAL_THICK = "v360h560v-360h-560Z";
var LOGO_SVG = { content: PRE_CSS + img + POST_CSS };
var POSITIONS_SVG = arrayMap2(
  [
    `M200-760${VERTICAL_THIN} M400-760${VERTICAL_THICK}`,
    `M200-760${HORIZONTAL_THIN} M200-560${HORIZONTAL_THICK}`,
    `M200-760${HORIZONTAL_THICK} M200-320${HORIZONTAL_THIN}`,
    `M200-760${VERTICAL_THICK} M640-760${VERTICAL_THIN}`
  ],
  (path) => getCssSvg(
    "M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h560q33 0 56.5 23.5T840-760v560q0 33-23.5 56.5T760-120H200Z" + path
  )
);
arrayPush(
  POSITIONS_SVG,
  getCssSvg(
    "M120-120v-200h80v120h120v80H120Zm520 0v-80h120v-120h80v200H640ZM120-640v-200h200v80H200v120h-80Zm640 0v-120H640v-80h200v200h-80Z"
  )
);
var CLOSE_SVG = getCssSvg(
  "m336-280-56-56 144-144-144-143 56-56 144 144 143-144 56 56-144 143 144 144-56 56-143-144-144 144Z"
);
var EDIT_SVG = getCssSvg(
  "M200-200h57l391-391-57-57-391 391v57Zm-80 80v-170l528-527q12-11 26.5-17t30.5-6q16 0 31 6t26 18l55 56q12 11 17.5 26t5.5 30q0 16-5.5 30.5T817-647L290-120H120Zm640-584-56-56 56 56Zm-141 85-28-29 57 57-29-28Z"
);
var DONE_SVG = getCssSvg(
  "m622-453-56-56 82-82-57-57-82 82-56-56 195-195q12-12 26.5-17.5T705-840q16 0 31 6t26 18l55 56q12 11 17.5 26t5.5 30q0 16-5.5 30.5T817-647L622-453ZM200-200h57l195-195-28-29-29-28-195 195v57ZM792-56 509-338 290-120H120v-169l219-219L56-792l57-57 736 736-57 57Zm-32-648-56-56 56 56Zm-169 56 57 57-57-57ZM424-424l-29-28 57 57-28-29Z"
);
var ADD_SVG = getCssSvg(
  "M440-280h80v-160h160v-80H520v-160h-80v160H280v80h160v160ZM200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h560q33 0 56.5 23.5T840-760v560q0 33-23.5 56.5T760-120H200Zm0-80h560v-560H200v560Zm0-560v560-560Z"
);
var CLONE_SVG = getCssSvg(
  "M520-400h80v-120h120v-80H600v-120h-80v120H400v80h120v120ZM320-240q-33 0-56.5-23.5T240-320v-480q0-33 23.5-56.5T320-880h480q33 0 56.5 23.5T880-800v480q0 33-23.5 56.5T800-240H320Zm0-80h480v-480H320v480ZM160-80q-33 0-56.5-23.5T80-160v-560h80v560h560v80H160Zm160-720v480-480Z"
);
var DELETE_SVG = getCssSvg(
  "M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z"
);
var OK_SVG = getCssSvg(
  "m424-296 282-282-56-56-226 226-114-114-56 56 170 170Zm56 216q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z",
  "rgb(127,255,127)"
);
var OK_SVG_DISABLED = getCssSvg(
  "m40-120 440-760 440 760H40Zm138-80h604L480-720 178-200Zm302-40q17 0 28.5-11.5T520-280q0-17-11.5-28.5T480-320q-17 0-28.5 11.5T440-280q0 17 11.5 28.5T480-240Zm-40-120h80v-200h-80v200Zm40-100Z",
  "rgb(255,255,127)"
);
var CANCEL_SVG = getCssSvg(
  "m336-280 144-144 144 144 56-56-144-144 144-144-56-56-144 144-144-144-56 56 144 144-144 144 56 56ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z",
  "rgb(255,127,127)"
);
var DOWN_SVG = getCssSvg(
  "M480-344 240-584l56-56 184 184 184-184 56 56-240 240Z"
);
var RIGHT_SVG = getCssSvg(
  "M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z"
);
var SCROLLBAR = "*::-webkit-scrollbar";
var BACKGROUND = "background";
var WIDTH = "width";
var MAX_WIDTH = "max-" + WIDTH;
var MIN_WIDTH = "min-" + WIDTH;
var HEIGHT = "height";
var BORDER = "border";
var RADIUS = "radius";
var BORDER_RADIUS = BORDER + "-" + RADIUS;
var PADDING = "padding";
var MARGIN = "margin";
var TOP = "top";
var BOTTOM = "bottom";
var LEFT = "left";
var RIGHT = "right";
var COLOR = "color";
var POSITION = "position";
var BOX_SHADOW = "box-shadow";
var FONT_SIZE = "font-size";
var DISPLAY = "display";
var OVERFLOW = "overflow";
var CURSOR = "cursor";
var VERTICAL_ALIGN = "vertical-align";
var TEXT_ALIGN = "text-align";
var JUSTIFY_CONTENT = "justify-content";
var WHITE_SPACE = "white-space";
var TEXT_OVERFLOW = "text-overflow";
var ALIGN_ITEMS = "align-items";
var BACKDROP_FILTER = "backdrop-filter";
var MARGIN_RIGHT = MARGIN + "-" + RIGHT;
var Z_INDEX = "z-index";
var FIXED = "fixed";
var REVERT = "revert";
var UNSET = "unset";
var NONE = "none";
var FLEX = "flex";
var POINTER = "pointer";
var AUTO = "auto";
var HIDDEN = "hidden";
var NOWRAP = "nowrap";
var oklch = (lPercent, remainder = "% 0.01 " + cssVar("hue")) => `oklch(${lPercent}${remainder})`;
var cssVar = (name) => `var(--${name})`;
var rem = (...rems) => `${arrayJoin(rems, "rem ")}rem`;
var px = (...pxs) => `${arrayJoin(pxs, "px ")}px`;
var vw = (vw2 = 100) => `${vw2}vw`;
var vh = (vh2 = 100) => `${vh2}vh`;
var APP_STYLESHEET = arrayJoin(
  objToArray(
    {
      "": {
        all: "initial",
        [FONT_SIZE]: rem(0.75),
        [POSITION]: FIXED,
        [Z_INDEX]: 999999,
        "font-family": "inter,sans-serif",
        "--bg": oklch(20),
        "--bg2": oklch(15),
        "--bg3": oklch(25),
        "--bg4": oklch(30),
        "--fg": oklch(85),
        "--fg2": oklch(60),
        ["--" + BORDER]: px(1) + " solid " + cssVar("bg4"),
        ["--" + BOX_SHADOW]: px(0, 1, 2, 0) + " #0007"
      },
      "*": { all: REVERT },
      "*::before": { all: REVERT },
      "*::after": { all: REVERT },
      [SCROLLBAR]: { [WIDTH]: rem(0.5), [HEIGHT]: rem(0.5) },
      [SCROLLBAR + "-thumb"]: { [BACKGROUND]: cssVar("bg4") },
      [SCROLLBAR + "-thumb:hover"]: { [BACKGROUND]: cssVar("bg4") },
      [SCROLLBAR + "-corner"]: { [BACKGROUND]: NONE },
      [SCROLLBAR + "-track"]: { [BACKGROUND]: NONE },
      img: {
        [WIDTH]: rem(0.8),
        [HEIGHT]: rem(0.8),
        [VERTICAL_ALIGN]: "text-" + BOTTOM,
        [CURSOR]: POINTER,
        [MARGIN]: px(-2.5, 2, -2.5, 0),
        [PADDING]: px(2),
        [BORDER]: cssVar(BORDER),
        [BACKGROUND]: cssVar("bg3"),
        [BOX_SHADOW]: cssVar(BOX_SHADOW),
        [BORDER_RADIUS]: rem(0.25)
      },
      "img.flat": { [BORDER]: NONE, [BACKGROUND]: NONE, [BOX_SHADOW]: NONE },
      // Nub
      ">img": {
        [PADDING]: rem(0.25),
        [BOTTOM]: 0,
        [RIGHT]: 0,
        [POSITION]: FIXED,
        [HEIGHT]: UNSET,
        [MARGIN]: 0,
        ...LOGO_SVG
      },
      ...objNew(
        arrayMap2(
          [
            { [BOTTOM]: 0, [LEFT]: 0 },
            { [TOP]: 0, [RIGHT]: 0 }
          ],
          (css, p) => [`>img[data-position='${p}']`, css]
        )
      ),
      // Panel
      main: {
        [DISPLAY]: FLEX,
        [COLOR]: cssVar("fg"),
        [BACKGROUND]: cssVar("bg"),
        [OVERFLOW]: HIDDEN,
        [POSITION]: FIXED,
        [BOX_SHADOW]: cssVar(BOX_SHADOW),
        "flex-direction": "column"
      },
      ...objNew(
        arrayMap2(
          [
            {
              [BOTTOM]: 0,
              [LEFT]: 0,
              [WIDTH]: vw(35),
              [HEIGHT]: vh(),
              [BORDER + "-" + RIGHT]: cssVar(BORDER)
            },
            {
              [TOP]: 0,
              [RIGHT]: 0,
              [WIDTH]: vw(),
              [HEIGHT]: vh(30),
              [BORDER + "-" + BOTTOM]: cssVar(BORDER)
            },
            {
              [BOTTOM]: 0,
              [LEFT]: 0,
              [WIDTH]: vw(),
              [HEIGHT]: vh(30),
              [BORDER + "-" + TOP]: cssVar(BORDER)
            },
            {
              [TOP]: 0,
              [RIGHT]: 0,
              [WIDTH]: vw(35),
              [HEIGHT]: vh(),
              [BORDER + "-" + LEFT]: cssVar(BORDER)
            },
            { [TOP]: 0, [RIGHT]: 0, [WIDTH]: vw(), [HEIGHT]: vh() }
          ],
          (css, p) => [`main[data-position='${p}']`, css]
        )
      ),
      // Header
      header: {
        [DISPLAY]: FLEX,
        [PADDING]: rem(0.5),
        [BOX_SHADOW]: cssVar(BOX_SHADOW),
        [BACKGROUND]: oklch(30, "% 0.008 var(--hue) / .5"),
        [WIDTH]: "calc(100% - .5rem)",
        [POSITION]: "absolute",
        [Z_INDEX]: 1,
        [BORDER + "-" + BOTTOM]: cssVar(BORDER),
        [ALIGN_ITEMS]: "center",
        [BACKDROP_FILTER]: "blur(4px)"
      },
      "header>img:nth-of-type(1)": {
        [HEIGHT]: rem(1),
        [WIDTH]: rem(1),
        ...LOGO_SVG
      },
      "header>img:nth-of-type(6)": CLOSE_SVG,
      ...objNew(
        arrayMap2(POSITIONS_SVG, (SVG, p) => [
          `header>img[data-id='${p}']`,
          SVG
        ])
      ),
      "header>span": {
        [OVERFLOW]: HIDDEN,
        [FLEX]: 1,
        "font-weight": 800,
        [WHITE_SPACE]: NOWRAP,
        [TEXT_OVERFLOW]: "ellipsis"
      },
      // Body
      article: { [OVERFLOW]: AUTO, [FLEX]: 1, [PADDING + "-" + TOP]: rem(2) },
      details: {
        [MARGIN]: rem(0.5),
        [BORDER]: cssVar(BORDER),
        [BORDER_RADIUS]: rem(0.25)
      },
      summary: {
        [BACKGROUND]: cssVar("bg3"),
        [MARGIN]: px(-1),
        [BORDER]: cssVar(BORDER),
        [PADDING]: rem(0.25, 0.125),
        [DISPLAY]: FLEX,
        [BORDER_RADIUS]: rem(0.25),
        "user-select": NONE,
        [JUSTIFY_CONTENT]: "space-between",
        [ALIGN_ITEMS]: "center",
        [BACKDROP_FILTER]: "blur(4px)"
      },
      "summary>span::before": {
        [DISPLAY]: "inline-block",
        [VERTICAL_ALIGN]: "sub",
        [MARGIN]: px(2),
        [WIDTH]: rem(1),
        [HEIGHT]: rem(1),
        ...RIGHT_SVG
      },
      "details[open]>summary": {
        [BORDER + "-" + BOTTOM + "-" + LEFT + "-" + RADIUS]: 0,
        [BORDER + "-" + BOTTOM + "-" + RIGHT + "-" + RADIUS]: 0,
        [MARGIN + "-" + BOTTOM]: 0
      },
      "details[open]>summary>span::before": DOWN_SVG,
      "details>summary img": { [DISPLAY]: NONE },
      "details[open]>summary img": {
        [DISPLAY]: UNSET,
        [MARGIN + "-" + LEFT]: rem(0.25)
      },
      "details>div": { [OVERFLOW]: AUTO },
      [`caption,#${UNIQUE_ID} p`]: {
        [COLOR]: cssVar("fg2"),
        [PADDING]: rem(0.25, 0.5),
        [TEXT_ALIGN]: LEFT,
        [MARGIN]: 0,
        [WHITE_SPACE]: NOWRAP
      },
      "caption button": {
        [WIDTH]: rem(1.5),
        [BORDER]: NONE,
        [BACKGROUND]: NONE,
        [COLOR]: cssVar("fg"),
        [PADDING]: 0,
        [CURSOR]: POINTER
      },
      "caption button[disabled]": { [COLOR]: cssVar("fg2") },
      ".actions": {
        [PADDING]: rem(0.75, 0.5),
        [MARGIN]: 0,
        [DISPLAY]: FLEX,
        [BORDER + "-" + TOP]: cssVar(BORDER),
        [JUSTIFY_CONTENT]: "space-between"
      },
      // tables
      table: {
        [MIN_WIDTH]: "100%",
        "border-collapse": "collapse",
        "table-layout": FIXED
      },
      thead: { [BACKGROUND]: cssVar("bg") },
      [`th,#${UNIQUE_ID} td`]: {
        [OVERFLOW]: HIDDEN,
        [PADDING]: rem(0.25, 0.5),
        [MAX_WIDTH]: rem(20),
        [BORDER]: cssVar(BORDER),
        [TEXT_OVERFLOW]: "ellipsis",
        [WHITE_SPACE]: NOWRAP,
        "border-width": px(1, 0, 0),
        [TEXT_ALIGN]: LEFT
      },
      "th:first-child": {
        [WIDTH]: rem(3),
        [MIN_WIDTH]: rem(3),
        [MAX_WIDTH]: rem(3)
      },
      "th.sorted": { [BACKGROUND]: cssVar("bg3") },
      "td.extra": { [TEXT_ALIGN]: RIGHT },
      "tbody button": {
        [BACKGROUND]: NONE,
        [BORDER]: NONE,
        [FONT_SIZE]: 0,
        [WIDTH]: rem(0.8),
        [HEIGHT]: rem(0.8),
        [COLOR]: cssVar("fg2"),
        [MARGIN]: rem(0, 0.25, 0, -0.25),
        "line-height": rem(0.8)
      },
      "tbody button:first-letter": { [FONT_SIZE]: rem(0.8) },
      input: {
        [BACKGROUND]: cssVar("bg2"),
        [COLOR]: UNSET,
        [PADDING]: px(4),
        [BORDER]: 0,
        [MARGIN]: px(-4, 0),
        [FONT_SIZE]: UNSET,
        [MAX_WIDTH]: rem(6)
      },
      "input:focus": { "outline-width": 0 },
      'input[type="number"]': { [WIDTH]: rem(3) },
      'input[type="checkbox"]': { [VERTICAL_ALIGN]: px(-2) },
      ".editableCell": { [DISPLAY]: "inline-block", [MARGIN_RIGHT]: px(2) },
      "button.next": { [MARGIN_RIGHT]: rem(0.5) },
      "img.add": ADD_SVG,
      "img.clone": CLONE_SVG,
      "img.delete": DELETE_SVG,
      "img.done": DONE_SVG,
      "img.edit": EDIT_SVG,
      "img.ok": OK_SVG,
      "img.okDis": OK_SVG_DISABLED,
      "img.cancel": CANCEL_SVG,
      "span.warn": { [MARGIN]: rem(2, 0.25), [COLOR]: "#d81b60" }
    },
    (css, selector) => `#${UNIQUE_ID} ${selector}{${arrayJoin(
      objToArray(css, (value, property) => `${property}:${value};`)
    )}}`
  )
);
var ERROR_STORE_TYPE = 0;
var ERROR_CONTENT = 1;
var errorNew = (code, details) => new Error(
  TINYBASE2 + ":" + code + (isUndefined2(details) ? EMPTY_STRING2 : (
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
var tryCatch2 = async (action, onError) => {
  try {
    return await action();
  } catch (error) {
    onError?.(error);
  }
};
var tryCatchIgnore = (action, onIgnoredError) => tryCatch2(action, (error) => void tryCatch2(() => onIgnoredError?.(error)));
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
var tryFinallyAsync2 = async (action, finallyAction) => {
  try {
    return await action();
  } finally {
    await finallyAction();
  }
};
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
var collIsEmpty = (coll) => isUndefined2(coll) || collSize(coll) == 0;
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
var map = Map;
var mapNew = (entries) => new map(entries);
var mapKeys = (map2) => [...map2?.keys() ?? []];
var mapGet = (map2, key) => map2?.get(key);
var mapForEach = (map2, cb) => collForEach(map2, (value, key) => cb(key, value));
var mapMap = (coll, cb) => {
  const mapped = [];
  mapForEach(coll, (key, value) => arrayPush(mapped, cb(value, key)));
  return mapped;
};
var mapSet = (map2, key, value) => isUndefined2(value) ? (collDel(map2, key), map2) : map2?.set(key, value);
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
  mapForEach(map2, (id2) => objHas2(obj, id2) ? 0 : del(map2, id2));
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
var visitTree = (node, path, ensureLeaf, pruneLeaf, p = 0) => ifNotUndefined2(
  (ensureLeaf ? mapEnsure : mapGet)(
    node,
    path[p],
    p > size2(path) - 2 ? ensureLeaf : mapNew
  ),
  (nodeOrLeaf) => {
    if (p > size2(path) - 2) {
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
    (reuse) => (reuse ? arrayShift(pool) : null) ?? EMPTY_STRING2 + nextId++,
    (id2) => {
      if (test(INTEGER, id2) && size2(pool) < 1e3) {
        arrayPush(pool, id2);
      }
    }
  ];
};
var setNew = (entryOrEntries) => new Set(
  isArray2(entryOrEntries) || isUndefined2(entryOrEntries) ? entryOrEntries : [entryOrEntries]
);
var setAdd = (set, value) => set?.add(value);
var getWildcardedLeaves = (deepIdSet, path = [EMPTY_STRING2]) => {
  const leaves = [];
  const deep = (node, p) => p == size2(path) ? arrayPush(leaves, node) : isNull(path[p]) ? collForEach(node, (node2) => deep(node2, p + 1)) : arrayForEach([path[p], null], (id2) => deep(mapGet(node, id2), p + 1));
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
    setAdd(visitTree(idSetNode, path ?? [EMPTY_STRING2], setNew), id2);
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
  const delListener = (id2) => ifNotUndefined2(mapGet(allListeners, id2), ([, idSetNode, idOrNulls]) => {
    visitTree(idSetNode, idOrNulls ?? [EMPTY_STRING2], void 0, (idSet) => {
      collDel(idSet, id2);
      return collIsEmpty(idSet) ? 1 : 0;
    });
    mapSet(allListeners, id2);
    releaseId(id2);
    return idOrNulls;
  });
  const callListener = (id2) => ifNotUndefined2(
    mapGet(allListeners, id2),
    ([listener, , path = [], pathGetters, extraArgsGetter]) => {
      const callWithIds = (...ids) => {
        const index = size2(ids);
        if (index == size2(path)) {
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
      await tryFinallyAsync2(
        async () => {
          while (actionIndex < size2(scheduledActions)) {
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
    if (isMergeableStore && isArray2(contentOrChanges?.[0])) {
      if (!(contentOrChanges?.[2] === 1 || !arrayIsEqual2(store.getMergeableContentHashes(), [0, 0]) ? store.__[4] : store.__[3])(contentOrChanges, !isSynchronizer)) ;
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
              [{}, EMPTY_STRING2, 0],
              [{}, EMPTY_STRING2, 0]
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
  const trackAutoLoadPromise = (newAutoLoadPromise) => tryFinallyAsync2(
    () => autoLoadPromise = newAutoLoadPromise,
    () => {
      if (autoLoadPromise == newAutoLoadPromise) {
        autoLoadPromise = void 0;
      }
    }
  );
  const load = async (initialContent) => {
    while (status == 2) {
      await tryCatch2(() => saving);
    }
    await tryFinallyAsync2(
      async () => {
        setStatus(
          1
          /* Loading */
        );
        loads++;
        await schedule(
          () => tryCatch2(
            async () => {
              const content = await getPersisted();
              if (isArray2(content)) {
                setContentOrChanges(content);
              } else if (isUndefined2(content) && initialContent) {
                whileApplying(() => setDefaultContent(initialContent));
              } else if (!isUndefined2(content)) {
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
      const listenerPromise = tryCatch2(async () => {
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
                await tryFinallyAsync2(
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
        } else if (!isUndefined2(handle)) {
          await delPersisterListener(handle);
        }
      }, onIgnoredError);
      await trackAutoLoadPromise(listenerPromise);
      if (generation == autoLoadGeneration && !destroyed) {
        await tryFinallyAsync2(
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
      tryFinallyAsync2(
        async () => {
          await listenerPromise;
        },
        async () => {
          if (!isUndefined2(handle)) {
            await tryCatch2(() => delPersisterListener(handle), onIgnoredError);
          }
        }
      )
    );
    return persister;
  };
  const isAutoLoading = () => !isUndefined2(autoLoadHandle);
  const save = async (changes) => {
    if (status != 1) {
      const thisSave = saving = tryFinallyAsync2(
        async () => {
          savesInFlight++;
          setStatus(
            2
            /* Saving */
          );
          saves++;
          await schedule(
            () => tryCatch2(() => setPersisted(getContent, changes), onIgnoredError)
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
      await tryFinallyAsync2(() => thisSave, runAutoLoadAfterSave);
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
              void tryCatch2(() => save(changes));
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
    if (!isUndefined2(listenerId)) {
      store.delListener(listenerId);
    }
    return persister;
  };
  const isAutoSaving = () => !isUndefined2(autoSaveListenerId);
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
    await tryFinallyAsync2(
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
        ...arrayMap2(actions, (action, index) => {
          const last = index == size2(actions) - 1;
          return [
            async () => {
              let completeActiveAction;
              activeAction = promiseNew(
                (resolve2) => completeActiveAction = resolve2
              );
              await tryFinallyAsync2(
                async () => {
                  try {
                    await tryCatch2(action, onIgnoredError);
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
    if (isUndefined2(destroying)) {
      destroyed = 1;
      destroying = (async () => {
        const scheduledActions = mapGet(scheduleActions, scheduleId);
        const remainingActions = arrayFilter2(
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
        await tryFinallyAsync2(
          () => tryFinallyAsync2(
            () => tryFinallyAsync2(stopAutoPersisting, () => actionToAwait),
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
  const getPersisted = async () => ifNotNullish2(storage.getItem(storageName), jsonParseWithUndefined);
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
var createSessionPersister = (store, storageName, onIgnoredError) => createStoragePersister(store, storageName, sessionStorage, onIgnoredError);
var getCellOrValueType = (cellOrValue) => {
  if (isNull(cellOrValue)) {
    return NULL;
  }
  if (isArray2(cellOrValue)) {
    return ARRAY;
  }
  if (isObject2(cellOrValue)) {
    return OBJECT;
  }
  const type = getTypeOf2(cellOrValue);
  return isTypeStringOrBoolean(type) || type == NUMBER && isFiniteNumber(cellOrValue) ? type : void 0;
};
var isJsonType = (type) => type == OBJECT || type == ARRAY;
var isCellOrValueSchemaType = (type) => isTypeStringOrBoolean(type) || type == NUMBER || isJsonType(type);
var isCellOrValueSchemaTypes = (types) => isArray2(types) ? !isUndefined2(types[0]) && arrayEvery2(types, isCellOrValueSchemaType) : isCellOrValueSchemaType(types);
var cellOrValueSchemaTypeIncludes = (types, type) => isArray2(types) ? arrayHas(types, type) : types == type;
var encodeIfJson = (value) => isObject2(value) || isArray2(value) ? JSON_PREFIX + jsonString2(value) : value;
var isEncodedJson = (value) => isString2(value) && value[0] == JSON_PREFIX;
var isReservedString = (value, encoded = 0) => value === UNDEFINED || !encoded && isEncodedJson(value);
var decodeIfJson = (raw, _id, encoded) => !encoded && isEncodedJson(raw) ? jsonParse(slice(raw, 1)) : raw;
var getTypeCase = (type, stringCase, numberCase, booleanCase, objectCase, arrayCase) => type == STRING2 ? stringCase : type == NUMBER ? numberCase : type == BOOLEAN ? booleanCase : type == OBJECT ? objectCase : type == ARRAY ? arrayCase : null;
var ENCODE = strSplit(
  "-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz"
);
mapNew(arrayMap2(ENCODE, (char, index) => [char, index]));
new GLOBAL2.TextEncoder();
var defaultSorter = (sortKey1, sortKey2) => (sortKey1 ?? 0) < (sortKey2 ?? 0) ? -1 : 1;
var pairNew = (value) => [value, value];
var pairCollSize2 = (pair, func = collSize2) => func(pair[0]) + func(pair[1]);
var pairNewMap = () => [mapNew(), mapNew()];
var pairClone = (array) => [...array];
var pairIsEqual = ([entry1, entry2]) => entry1 === entry2;
var cloneSchema = (schema) => isArray2(schema) ? arrayMap2(schema, cloneSchema) : isObject2(schema) ? objMap(schema, cloneSchema) : schema;
var decodeSchema = (schema) => objMap(
  schema,
  (value, id2) => id2 == DEFAULT ? decodeIfJson(value) : value
);
var idsChanged = (changedIds, id2, addedOrRemoved) => mapSet(
  changedIds,
  id2,
  mapGet(changedIds, id2) == -addedOrRemoved ? void 0 : addedOrRemoved
);
var contentOrChangesIsEqual = ([tables1, values1], [tables2, values2]) => objIsEqual2(tables1, tables2) && objIsEqual2(values1, values2);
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
  const ifTransformed = (snapshot, getResult, then, isEqual3 = Object.is) => ifNotUndefined2(
    getResult(),
    (result) => snapshot === result || isEqual3(snapshot, result) ? then(result) : whileMutating(() => then(result))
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
    if (isUndefined2(enumValues) ? !isCellOrValueSchemaTypes(type) : !isUndefined2(type) || !isArray2(enumValues) || isUndefined2(enumValues[0]) || !arrayEvery2(enumValues, (enumValue) => {
      const enumType = getCellOrValueType(enumValue);
      return !isNull(enumValue) && !isUndefined2(enumType) && !isJsonType(enumType) && !isReservedString(enumValue);
    })) {
      return false;
    }
    const defaultValue = schema[DEFAULT];
    if (isNull(defaultValue) && !schema[ALLOW_NULL]) {
      return false;
    }
    if (!isNull(defaultValue)) {
      if ((isUndefined2(enumValues) ? !cellOrValueSchemaTypeIncludes(
        type,
        getCellOrValueType(defaultValue)
      ) : !arrayHas(enumValues, defaultValue)) || isReservedString(defaultValue)) {
        objDel(schema, DEFAULT);
      } else {
        ifNotUndefined2(
          tryReturn(() => encodeIfJson(defaultValue)),
          (defaultValue2) => schema[DEFAULT] = defaultValue2,
          () => objDel(schema, DEFAULT)
        );
      }
    }
    return true;
  };
  const encodeValid = (cellOrValue, invalid) => ifNotUndefined2(
    tryReturn(() => encodeIfJson(cellOrValue)),
    (cellOrValue2) => cellOrValue2,
    invalid
  );
  const cloneRow = (row) => isObject2(row) ? objMap(row, getArg) : row;
  const cloneTable = (table) => isObject2(table) ? objMap(table, cloneRow) : table;
  const cloneTables = (tables) => isObject2(tables) ? objMap(tables, cloneTable) : tables;
  const cloneValues = (values) => isObject2(values) ? objMap(values, getArg) : values;
  const isValidEncodedJson = (cellOrValue, types) => acceptingEncodedData == 1 && isEncodedJson(cellOrValue) && tryReturn(() => {
    const encodedType = getCellOrValueType(decodeIfJson(cellOrValue));
    return isJsonType(encodedType) && (isUndefined2(types) || cellOrValueSchemaTypeIncludes(types, encodedType));
  }, false) == true;
  const validateContent = isArray2;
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
      (cell, cellId) => ifNotUndefined2(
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
      (cellId) => objHas2(rowWithDefaults, cellId)
    ));
  };
  const getValidatedCell = (tableId, rowId, cellId, cell) => hasTablesSchema ? ifNotUndefined2(
    mapGet(mapGet(tablesSchemaMap, tableId), cellId),
    (cellSchema) => isNull(cell) ? cellSchema[ALLOW_NULL] ? cell : cellInvalid(tableId, rowId, cellId, cell, cellSchema[DEFAULT]) : isReservedString(cell, acceptingEncodedData) ? cellInvalid(tableId, rowId, cellId, cell, cellSchema[DEFAULT]) : isEncodedJson(cell) ? isUndefined2(cellSchema[ENUM]) && isValidEncodedJson(cell, cellSchema[TYPE]) ? cell : cellInvalid(
      tableId,
      rowId,
      cellId,
      cell,
      cellSchema[DEFAULT]
    ) : isUndefined2(cellSchema[ENUM]) ? cellOrValueSchemaTypeIncludes(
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
  ) : isUndefined2(getCellOrValueType(cell)) || isReservedString(cell, acceptingEncodedData) || isEncodedJson(cell) && !isValidEncodedJson(cell) ? cellInvalid(tableId, rowId, cellId, cell) : encodeValid(cell, () => cellInvalid(tableId, rowId, cellId, cell));
  const validateValues = (values, skipDefaults) => {
    const valuesWithDefaults = skipDefaults ? values : addDefaultsToValues(values);
    return objValidate(
      valuesWithDefaults,
      (value, valueId) => ifNotUndefined2(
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
      (valueId) => objHas2(valuesWithDefaults, valueId)
    ));
  };
  const getValidatedValue = (valueId, value) => hasValuesSchema ? ifNotUndefined2(
    mapGet(valuesSchemaMap, valueId),
    (valueSchema) => isNull(value) ? valueSchema[ALLOW_NULL] ? value : valueInvalid(valueId, value, valueSchema[DEFAULT]) : isReservedString(value, acceptingEncodedData) ? valueInvalid(valueId, value, valueSchema[DEFAULT]) : isEncodedJson(value) ? isUndefined2(valueSchema[ENUM]) && isValidEncodedJson(value, valueSchema[TYPE]) ? value : valueInvalid(valueId, value, valueSchema[DEFAULT]) : isUndefined2(valueSchema[ENUM]) ? cellOrValueSchemaTypeIncludes(
      valueSchema[TYPE],
      getCellOrValueType(value)
    ) ? encodeValid(
      value,
      () => valueInvalid(valueId, value, valueSchema[DEFAULT])
    ) : valueInvalid(valueId, value, valueSchema[DEFAULT]) : arrayHas(valueSchema[ENUM], value) ? value : valueInvalid(valueId, value, valueSchema[DEFAULT]),
    () => valueInvalid(valueId, value)
  ) : isUndefined2(getCellOrValueType(value)) || isReservedString(value, acceptingEncodedData) || isEncodedJson(value) && !isValidEncodedJson(value) ? valueInvalid(valueId, value) : encodeValid(value, () => valueInvalid(valueId, value));
  const addDefaultsToRow = (row, tableId, rowId) => {
    ifNotUndefined2(
      mapGet(tablesSchemaRowCache, tableId),
      ([rowDefaulted, rowNonDefaulted]) => {
        collForEach(rowDefaulted, (cell, cellId) => {
          if (!objHas2(row, cellId)) {
            objSet(row, cellId, cell);
            ifNotUndefined2(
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
          if (!objHas2(row, cellId)) {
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
        if (!objHas2(values, valueId)) {
          objSet(values, valueId, value);
          setAdd(defaultedValues, valueId);
        }
      });
      collForEach(valuesNonDefaulted, (valueId) => {
        if (!objHas2(values, valueId)) {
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
          ifNotUndefined2(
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
      ifNotUndefined2(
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
  const setOrDelCell = (tableId, rowId, cellId, cell, skipMiddleware, skipRowMiddleware) => isUndefined2(cell) ? delCell(tableId, rowId, cellId, true, skipMiddleware) : setCell(
    tableId,
    rowId,
    cellId,
    cell,
    skipMiddleware,
    skipRowMiddleware
  );
  const setOrDelValues = (values) => objIsEmpty(values) ? delValues() : setValues(values);
  const setOrDelValue = (valueId, value, skipMiddleware) => isUndefined2(value) ? delValue(valueId, skipMiddleware) : setValue(valueId, value, skipMiddleware);
  const setValidContent = (content) => ifTransformed(
    content,
    () => ifNotUndefined2(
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
    () => forceDel ? tables : ifNotUndefined2(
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
    objIsEqual2
  );
  const setValidTable = (tableId, table, forceDel) => ifTransformed(
    table,
    () => forceDel ? table : ifNotUndefined2(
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
    objIsEqual2
  );
  const setValidRow = (tableId, tableMap, rowId, row, forceDel) => ifTransformed(
    row,
    () => forceDel ? row : ifNotUndefined2(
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
    objIsEqual2
  );
  const applyRowDirectly = (tableId, tableMap, rowId, row, skipMiddleware) => {
    mapMatch(
      mapEnsure(tableMap, rowId, () => {
        rowIdsChanged(tableId, rowId, 1);
        return mapNew();
      }),
      row,
      (rowMap, cellId, cell) => ifNotUndefined2(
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
    () => ifNotUndefined2(
      skipMiddleware ? void 0 : middleware[4],
      (willSetCell) => whileMutating(() => willSetCell(tableId, rowId, cellId, cell)),
      () => cell
    ),
    (cell2) => ifNotUndefined2(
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
  const setCellIntoNewRow = (tableId, tableMap, rowId, cellId, validCell, skipMiddleware) => ifNotUndefined2(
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
    () => forceDel ? values : ifNotUndefined2(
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
    objIsEqual2
  );
  const setValidValue = (valueId, value, skipMiddleware) => ifTransformed(
    value,
    () => ifNotUndefined2(
      skipMiddleware ? void 0 : middleware[6],
      (willSetValue) => whileMutating(() => willSetValue(valueId, value)),
      () => value
    ),
    (value2) => ifNotUndefined2(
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
    if (!isUndefined2(defaultCell) && !forceDel) {
      return setValidCell(tableId, rowId, row, cellId, defaultCell);
    }
    if (skipMiddleware || (whileMutating(() => middleware[10]?.(tableId, rowId, cellId)) ?? true)) {
      const delCell2 = (cellId2) => {
        cellChanged(tableId, rowId, cellId2, mapGet(row, cellId2));
        cellIdsChanged(tableId, rowId, cellId2, -1);
        mapSet(row, cellId2);
      };
      if (isUndefined2(defaultCell)) {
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
    if (!isUndefined2(defaultValue)) {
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
    const defaulted = collHas(mapGet(mapGet(defaultedCells, tableId), rowId), cellId) && isUndefined2(oldCell) ? 1 : 0;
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
    const defaulted = collHas(defaultedValues, valueId) && isUndefined2(oldValue) ? 1 : 0;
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
  const getCellChange = (tableId, rowId, cellId) => ifNotUndefined2(
    mapGet(mapGet(mapGet(changedCells, tableId), rowId), cellId),
    ([oldCell, newCell]) => [
      true,
      decodeIfJson(oldCell),
      decodeIfJson(newCell)
    ],
    () => [false, ...pairNew(getCell(tableId, rowId, cellId))]
  );
  const getValueChange = (valueId) => ifNotUndefined2(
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
    transaction(() => actions(...arrayMap2(args, id)));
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
        if (!arrayIsEqual2(newSortedRowIds, sortedRowIds)) {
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
          ([, newCell]) => decodeIfJson(newCell, EMPTY_STRING2, encoded),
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
      ([, newValue]) => decodeIfJson(newValue, EMPTY_STRING2, encoded),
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
  const getSortedRowIds = (tableIdOrArgs, cellId, descending, offset = 0, limit, sorter = defaultSorter) => isObject2(tableIdOrArgs) ? getSortedRowIds(
    tableIdOrArgs.tableId,
    tableIdOrArgs.cellId,
    tableIdOrArgs.descending,
    tableIdOrArgs.offset,
    tableIdOrArgs.limit,
    tableIdOrArgs.sorter
  ) : arrayMap2(
    slice(
      arraySort(
        mapMap(mapGet(tablesMap, id(tableIdOrArgs)), (row, rowId) => [
          isUndefined2(cellId) ? rowId : decodeIfJson(mapGet(row, id(cellId))),
          rowId
        ]),
        ([cell1], [cell2]) => sorter(cell1, cell2) * (descending ? -1 : 1)
      ),
      offset,
      isUndefined2(limit) ? limit : offset + limit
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
    const content2 = isFunction2(content) ? content() : content;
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
    (tableId2, rowId2, cellId2) => ifNotUndefined2(
      getValidatedCell(
        tableId2,
        rowId2,
        cellId2,
        isFunction2(cell) ? cell(getCell(tableId2, rowId2, cellId2)) : cell
      ),
      (validCell) => {
        const tableMap = getOrCreateTable(tableId2);
        ifNotUndefined2(
          skipMiddleware || skipRowMiddleware || !middleware[14]?.() ? void 0 : middleware[3],
          (willSetRow) => {
            const existingRowMap = mapGet(tableMap, rowId2);
            const prospectiveRow = {
              ...existingRowMap ? mapToObj(existingRowMap) : {},
              [cellId2]: validCell
            };
            ifNotUndefined2(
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
    (valueId2) => ifNotUndefined2(
      getValidatedValue(
        valueId2,
        isFunction2(value) ? value(getValue(valueId2)) : value
      ),
      (validValue) => setValidValue(valueId2, validValue, skipMiddleware)
    ),
    valueId
  );
  const applyChanges = (changes) => fluentTransaction(
    () => ifTransformed(
      changes,
      () => ifNotUndefined2(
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
          (table, tableId) => isUndefined2(table) ? delTable(tableId) : objForEach(
            table,
            (row, rowId) => isUndefined2(row) ? delRow(tableId, rowId) : objForEach(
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
    (tableId2, rowId2) => ifNotUndefined2(
      mapGet(tablesMap, tableId2),
      (tableMap) => collHas(tableMap, rowId2) ? delValidRow(tableId2, tableMap, rowId2) : 0
    ),
    tableId,
    rowId
  );
  const delCell = (tableId, rowId, cellId, forceDel, skipMiddleware) => fluentTransaction(
    (tableId2, rowId2, cellId2) => ifNotUndefined2(
      mapGet(tablesMap, tableId2),
      (tableMap) => ifNotUndefined2(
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
    ifNotUndefined2(oldTablesSchema, ([hasSchema, schema]) => {
      setValidTablesSchema(schema);
      hasTablesSchema = hasSchema;
    });
    ifNotUndefined2(oldValuesSchema, ([hasSchema, schema]) => {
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
  const addSortedRowIdsListener = (tableIdOrArgs, cellIdOrListener, descendingOrMutator, offset, limit, listener, mutator) => isObject2(tableIdOrArgs) ? addSortedRowIdsListenerImpl(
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
      [HAS2 + TABLES2]: [0, hasTablesListeners, [], () => [hasTables()]],
      [TABLES2]: [0, tablesListeners],
      [TABLE_IDS2]: [0, tableIdsListeners],
      [HAS2 + TABLE2]: [
        1,
        hasTableListeners,
        [getTableIds],
        (ids) => [hasTable(...ids)]
      ],
      [TABLE2]: [1, tableListeners, [getTableIds]],
      [TABLE2 + CELL_IDS2]: [1, tableCellIdsListeners, [getTableIds]],
      [HAS2 + TABLE2 + CELL2]: [
        2,
        hasTableCellListeners,
        [getTableIds, getTableCellIds],
        (ids) => [hasTableCell(...ids)]
      ],
      [ROW_COUNT2]: [1, rowCountListeners, [getTableIds]],
      [ROW_IDS2]: [1, rowIdsListeners, [getTableIds]],
      [HAS2 + ROW2]: [
        2,
        hasRowListeners,
        [getTableIds, getRowIds],
        (ids) => [hasRow(...ids)]
      ],
      [ROW2]: [2, rowListeners, [getTableIds, getRowIds]],
      [CELL_IDS2]: [2, cellIdsListeners, [getTableIds, getRowIds]],
      [HAS2 + CELL2]: [
        3,
        hasCellListeners,
        [getTableIds, getRowIds, getCellIds],
        (ids) => [hasCell(...ids)]
      ],
      [CELL2]: [
        3,
        cellListeners,
        [getTableIds, getRowIds, getCellIds],
        (ids) => pairNew(getCell(...ids))
      ],
      InvalidCell: [3, invalidCellListeners],
      [HAS2 + VALUES2]: [0, hasValuesListeners, [], () => [hasValues()]],
      [VALUES2]: [0, valuesListeners],
      [VALUE_IDS2]: [0, valueIdsListeners],
      [HAS2 + VALUE2]: [
        1,
        hasValueListeners,
        [getValueIds],
        (ids) => [hasValue(...ids)]
      ],
      [VALUE2]: [
        1,
        valueListeners,
        [getValueIds],
        (ids) => pairNew(getValue(ids[0]))
      ],
      InvalidValue: [1, invalidValueListeners]
    },
    ([argumentCount, idSetNode, pathGetters, extraArgsGetter], listenable) => {
      store[ADD2 + listenable + LISTENER2] = (...args) => addListener(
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
var Nub = ({ s }) => {
  const position = useValue(POSITION_VALUE, s) ?? 1;
  const handleOpen = useSetValueCallback(OPEN_VALUE, () => true, [], s);
  return useValue(OPEN_VALUE, s) ? null : /* @__PURE__ */ jsx2("img", {
    onClick: handleOpen,
    title: TITLE,
    "data-position": position
  });
};
var requestInspectorIdleCallback = (callback) => globalThis.requestIdleCallback?.(callback) ?? setTimeout(
  () => callback({
    didTimeout: false,
    timeRemaining: () => 0
  }),
  0
);
var cancelInspectorIdleCallback = (id2) => globalThis.cancelIdleCallback?.(id2) ?? clearTimeout(id2);
var {
  Children: Children2,
  Fragment: Fragment2,
  PureComponent: PureComponent2,
  createContext: createContext2,
  isValidElement: isValidElement2,
  useCallback: useCallback2,
  useContext: useContext2,
  useEffect: useEffect2,
  useLayoutEffect: useLayoutEffect2,
  useMemo: useMemo2,
  useRef: useRef2,
  useState: useState2,
  useSyncExternalStore: useSyncExternalStore2
} = React2;
var getProps2 = (getProps22, ...ids) => isUndefined2(getProps22) ? {} : getProps22(...ids);
var getRelationshipsStoreTableIds = (relationships, relationshipId) => [
  relationships,
  relationships?.getStore(),
  relationships?.getLocalTableId(relationshipId),
  relationships?.getRemoteTableId(relationshipId)
];
var getIndexStoreTableId = (indexes, indexId) => [
  indexes,
  indexes?.getStore(),
  indexes?.getTableId(indexId)
];
var TINYBASE_CONTEXT2 = TINYBASE2 + "_uirc";
var Context2 = GLOBAL2[TINYBASE_CONTEXT2] ? (
  /* istanbul ignore next */
  GLOBAL2[TINYBASE_CONTEXT2]
) : GLOBAL2[TINYBASE_CONTEXT2] = createContext2([]);
var useThing2 = (id2, offset) => {
  const contextValue = useContext2(Context2);
  return isUndefined2(id2) ? contextValue[offset * 2] : isString2(id2) ? objGet2(contextValue[offset * 2 + 1], id2) : id2;
};
var useThingOrThingById2 = (thingOrThingId, offset) => {
  const thing = useThing2(thingOrThingId, offset);
  return isUndefined2(thingOrThingId) || isString2(thingOrThingId) ? thing : thingOrThingId;
};
var OFFSET_STORE2 = 0;
var OFFSET_INDEXES2 = 2;
var OFFSET_RELATIONSHIPS2 = 3;
var OFFSET_QUERIES2 = 4;
var EMPTY_ARRAY2 = [];
var DEFAULTS2 = [
  {},
  [],
  [EMPTY_ARRAY2, void 0, EMPTY_ARRAY2],
  {},
  void 0,
  void 0,
  false,
  0
];
var cellOrValueEqual2 = (thing1, thing2) => thing1 === thing2 || (isObject2(thing1) || isArray2(thing1)) && jsonString2(thing1) === jsonString2(thing2);
var IS_EQUALS2 = [
  (obj1, obj2) => objIsEqual2(obj1, obj2, cellOrValueEqual2),
  arrayIsEqual2,
  ([backwardIds1, currentId1, forwardIds1], [backwardIds2, currentId2, forwardIds2]) => currentId1 === currentId2 && arrayIsEqual2(backwardIds1, backwardIds2) && arrayIsEqual2(forwardIds1, forwardIds2),
  (paramValues1, paramValues2) => objIsEqual2(paramValues1, paramValues2, arrayOrValueEqual2),
  arrayOrValueEqual2,
  cellOrValueEqual2
];
var isEqual2 = (thing1, thing2) => thing1 === thing2;
var addAndDelListener2 = (thing, listenable, ...args) => {
  const listenerId = thing?.[ADD2 + listenable + LISTENER2]?.(...args);
  return () => thing?.delListener?.(listenerId);
};
var useListenable2 = (listenable, thing, returnType, args = EMPTY_ARRAY2) => {
  const lastResultRef = useRef2(DEFAULTS2[returnType]);
  const getResult = useCallback2(
    () => {
      const nextResult = thing?.[(returnType == 6 ? _HAS2 : GET2) + listenable]?.(
        ...args
      ) ?? DEFAULTS2[returnType];
      return !(IS_EQUALS2[returnType] ?? isEqual2)(
        nextResult,
        lastResultRef.current
      ) ? lastResultRef.current = nextResult : lastResultRef.current;
    },
    /* eslint-disable-next-line react-hooks/exhaustive-deps */
    [thing, returnType, listenable, ...args]
  );
  const subscribe = useCallback2(
    (listener) => addAndDelListener2(
      thing,
      (returnType == 6 ? HAS2 : EMPTY_STRING2) + listenable,
      ...args,
      listener
    ),
    /* eslint-disable-next-line react-hooks/exhaustive-deps */
    [thing, returnType, listenable, ...args]
  );
  return useSyncExternalStore2(subscribe, getResult, getResult);
};
var useSetCallback2 = (storeOrQueries, settable, get, getDeps = EMPTY_ARRAY2, then = getUndefined2, thenDeps = EMPTY_ARRAY2, methodPrefix, ...args) => useCallback2(
  (parameter) => ifNotUndefined2(
    storeOrQueries,
    (obj) => ifNotUndefined2(
      get(parameter, obj),
      (thing) => then(
        obj[methodPrefix + settable](
          ...argsOrGetArgs2(args, obj, parameter),
          thing
        ),
        thing
      )
    )
  ),
  /* eslint-disable react-hooks/exhaustive-deps */
  [
    storeOrQueries,
    settable,
    ...getDeps,
    ...thenDeps,
    methodPrefix,
    ...nonFunctionDeps2(args)
  ]
  /* eslint-enable react-hooks/exhaustive-deps */
);
var useStoreSetCallback2 = (storeOrStoreId, settable, get, getDeps, then, thenDeps, ...args) => useSetCallback2(
  useStoreOrStoreById2(storeOrStoreId),
  settable,
  get,
  getDeps,
  then,
  thenDeps,
  SET2,
  ...args
);
var argsOrGetArgs2 = (args, store, parameter) => arrayMap2(args, (arg) => isFunction2(arg) ? arg(parameter, store) : arg);
var nonFunctionDeps2 = (args) => arrayFilter2(args, (arg) => !isFunction2(arg));
var useDel = (storeOrStoreId, deletable, then = getUndefined2, thenDeps = EMPTY_ARRAY2, ...args) => {
  const store = useStoreOrStoreById2(storeOrStoreId);
  return useCallback2(
    (parameter) => then(store?.[DEL + deletable](...argsOrGetArgs2(args, store, parameter))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [store, deletable, ...thenDeps, ...nonFunctionDeps2(args)]
  );
};
var useSortedRowIdsImpl = (tableId, cellId, descending, offset, limit, sorter, storeOrStoreId) => {
  const sortedRowIdsArgs = useMemo2(
    () => ({
      tableId,
      cellId,
      descending: descending ?? false,
      offset: offset ?? 0,
      limit,
      sorter
    }),
    [tableId, cellId, descending, offset, limit, sorter]
  );
  return useListenable2(
    SORTED_ROW_IDS2,
    useStoreOrStoreById2(storeOrStoreId),
    1,
    isUndefined2(sorter) ? [tableId, cellId, descending, offset, limit] : [sortedRowIdsArgs]
  );
};
var useStoreOrStoreById2 = (storeOrStoreId) => useThingOrThingById2(storeOrStoreId, OFFSET_STORE2);
var useHasTables = (storeOrStoreId) => useListenable2(
  TABLES2,
  useStoreOrStoreById2(storeOrStoreId),
  6,
  []
);
var useTableCellIds2 = (tableId, storeOrStoreId) => useListenable2(
  TABLE2 + CELL_IDS2,
  useStoreOrStoreById2(storeOrStoreId),
  1,
  [tableId]
);
var useRowCount = (tableId, storeOrStoreId) => useListenable2(
  ROW_COUNT2,
  useStoreOrStoreById2(storeOrStoreId),
  7,
  [tableId]
);
var useRowIds = (tableId, storeOrStoreId) => useListenable2(ROW_IDS2, useStoreOrStoreById2(storeOrStoreId), 1, [
  tableId
]);
var useSortedRowIds = (tableIdOrArgs, cellIdOrStoreOrStoreId, descending, offset, limit, sorterOrStoreOrStoreId, storeOrStoreId) => useSortedRowIdsImpl(
  ...isObject2(tableIdOrArgs) ? [
    tableIdOrArgs.tableId,
    tableIdOrArgs.cellId,
    tableIdOrArgs.descending ?? false,
    tableIdOrArgs.offset ?? 0,
    tableIdOrArgs.limit,
    tableIdOrArgs.sorter,
    cellIdOrStoreOrStoreId
  ] : [
    tableIdOrArgs,
    cellIdOrStoreOrStoreId,
    descending,
    offset,
    limit,
    isFunction2(sorterOrStoreOrStoreId) ? sorterOrStoreOrStoreId : void 0,
    isFunction2(sorterOrStoreOrStoreId) ? storeOrStoreId : sorterOrStoreOrStoreId
  ]
);
var useCell2 = (tableId, rowId, cellId, storeOrStoreId) => useListenable2(
  CELL2,
  useStoreOrStoreById2(storeOrStoreId),
  5,
  [tableId, rowId, cellId]
);
var useCellState = (tableId, rowId, cellId, storeOrStoreId) => [
  useCell2(tableId, rowId, cellId, storeOrStoreId),
  useSetCellCallback2(tableId, rowId, cellId, getArg, [], storeOrStoreId)
];
var useHasValues = (storeOrStoreId) => useListenable2(
  VALUES2,
  useStoreOrStoreById2(storeOrStoreId),
  6,
  []
);
var useValueIds2 = (storeOrStoreId) => useListenable2(
  VALUE_IDS2,
  useStoreOrStoreById2(storeOrStoreId),
  1
  /* Array */
);
var useValue2 = (valueId, storeOrStoreId) => useListenable2(
  VALUE2,
  useStoreOrStoreById2(storeOrStoreId),
  5,
  [valueId]
);
var useValueState = (valueId, storeOrStoreId) => [
  useValue2(valueId, storeOrStoreId),
  useSetValueCallback2(valueId, getArg, [], storeOrStoreId)
];
var useSetTableCallback = (tableId, getTable, getTableDeps, storeOrStoreId, then, thenDeps) => useStoreSetCallback2(
  storeOrStoreId,
  TABLE2,
  getTable,
  getTableDeps,
  then,
  thenDeps,
  tableId
);
var useSetRowCallback = (tableId, rowId, getRow, getRowDeps, storeOrStoreId, then, thenDeps) => useStoreSetCallback2(
  storeOrStoreId,
  ROW2,
  getRow,
  getRowDeps,
  then,
  thenDeps,
  tableId,
  rowId
);
var useSetCellCallback2 = (tableId, rowId, cellId, getCell, getCellDeps, storeOrStoreId, then, thenDeps) => useStoreSetCallback2(
  storeOrStoreId,
  CELL2,
  getCell,
  getCellDeps,
  then,
  thenDeps,
  tableId,
  rowId,
  cellId
);
var useSetValueCallback2 = (valueId, getValue, getValueDeps, storeOrStoreId, then, thenDeps) => useStoreSetCallback2(
  storeOrStoreId,
  VALUE2,
  getValue,
  getValueDeps,
  then,
  thenDeps,
  valueId
);
var useDelTablesCallback = (storeOrStoreId, then, thenDeps) => useDel(storeOrStoreId, TABLES2, then, thenDeps);
var useDelTableCallback = (tableId, storeOrStoreId, then, thenDeps) => useDel(storeOrStoreId, TABLE2, then, thenDeps, tableId);
var useDelRowCallback = (tableId, rowId, storeOrStoreId, then, thenDeps) => useDel(storeOrStoreId, ROW2, then, thenDeps, tableId, rowId);
var useDelCellCallback = (tableId, rowId, cellId, forceDel, storeOrStoreId, then, thenDeps) => useDel(
  storeOrStoreId,
  CELL2,
  then,
  thenDeps,
  tableId,
  rowId,
  cellId,
  forceDel
);
var useDelValuesCallback = (storeOrStoreId, then, thenDeps) => useDel(storeOrStoreId, VALUES2, then, thenDeps);
var useDelValueCallback = (valueId, storeOrStoreId, then, thenDeps) => useDel(storeOrStoreId, VALUE2, then, thenDeps, valueId);
var useIndexesOrIndexesById2 = (indexesOrIndexesId) => useThingOrThingById2(indexesOrIndexesId, OFFSET_INDEXES2);
var useSliceRowIds = (indexId, sliceId, indexesOrIndexesId) => useListenable2(
  SLICE2 + ROW_IDS2,
  useIndexesOrIndexesById2(indexesOrIndexesId),
  1,
  [indexId, sliceId]
);
var useRelationshipsOrRelationshipsById2 = (relationshipsOrRelationshipsId) => useThingOrThingById2(relationshipsOrRelationshipsId, OFFSET_RELATIONSHIPS2);
var useRemoteRowId = (relationshipId, localRowId, relationshipsOrRelationshipsId) => useListenable2(
  REMOTE_ROW_ID2,
  useRelationshipsOrRelationshipsById2(relationshipsOrRelationshipsId),
  5,
  [relationshipId, localRowId]
);
var useQueriesOrQueriesById2 = (queriesOrQueriesId) => useThingOrThingById2(queriesOrQueriesId, OFFSET_QUERIES2);
var useResultTableCellIds = (queryId, queriesOrQueriesId) => useListenable2(
  RESULT2 + TABLE2 + CELL_IDS2,
  useQueriesOrQueriesById2(queriesOrQueriesId),
  1,
  [queryId]
);
var useResultRowCount = (queryId, queriesOrQueriesId) => useListenable2(
  RESULT2 + ROW_COUNT2,
  useQueriesOrQueriesById2(queriesOrQueriesId),
  7,
  [queryId]
);
var useResultSortedRowIds = (queryId, cellId, descending, offset = 0, limit, queriesOrQueriesId) => useListenable2(
  RESULT2 + SORTED_ROW_IDS2,
  useQueriesOrQueriesById2(queriesOrQueriesId),
  1,
  [queryId, cellId, descending, offset, limit]
);
var useStoreCellComponentProps = (store, tableId) => useMemo2(() => ({ store, tableId }), [store, tableId]);
var useQueriesCellComponentProps = (queries, queryId) => useMemo2(() => ({ queries, queryId }), [queries, queryId]);
var useCallbackOrUndefined = (callback, deps, test2) => {
  const returnCallback = useCallback2(callback, deps);
  return test2 ? returnCallback : void 0;
};
var useParams = (...args) => useMemo2(
  () => args,
  // eslint-disable-next-line react-hooks/exhaustive-deps
  args
);
var useCells = (defaultCellIds, customCells, defaultCellComponent) => useMemo2(() => {
  const cellIds = customCells ?? defaultCellIds;
  return objMap(
    isArray2(cellIds) ? objNew(arrayMap2(cellIds, (cellId) => [cellId, cellId])) : cellIds,
    (labelOrCustomCell, cellId) => ({
      ...{ label: cellId, component: defaultCellComponent },
      ...isString2(labelOrCustomCell) ? { label: labelOrCustomCell } : labelOrCustomCell
    })
  );
}, [customCells, defaultCellComponent, defaultCellIds]);
var UP_ARROW = "\u2191";
var DOWN_ARROW = "\u2193";
var EDITABLE = "editable";
var extraRowCells = (extraRowCells2 = [], extraRowCellProps, after = 0) => arrayMap2(
  extraRowCells2,
  ({ component: Component }, index) => /* @__PURE__ */ jsx2(
    "td",
    {
      className: EXTRA,
      children: /* @__PURE__ */ jsx2(Component, { ...extraRowCellProps })
    },
    extraKey(index, after)
  )
);
var extraKey = (index, after) => (after ? ">" : "<") + index;
var extraHeaders = (extraCells = [], after = 0) => arrayMap2(
  extraCells,
  ({ label }, index) => /* @__PURE__ */ jsx2(
    "th",
    { className: EXTRA, children: label },
    extraKey(index, after)
  )
);
var HtmlHeaderCell = ({
  cellId,
  sort: [sortCellId, sortDescending],
  label = cellId ?? EMPTY_STRING2,
  onClick
}) => /* @__PURE__ */ jsxs("th", {
  onClick: useCallbackOrUndefined(
    () => onClick?.(cellId),
    [onClick, cellId],
    onClick
  ),
  className: isUndefined2(sortDescending) || sortCellId != cellId ? void 0 : `sorted ${sortDescending ? "de" : "a"}scending`,
  children: [
    isUndefined2(sortDescending) || sortCellId != cellId ? null : (sortDescending ? DOWN_ARROW : UP_ARROW) + " ",
    label
  ]
});
var HtmlTable = ({
  className,
  headerRow,
  idColumn,
  params: [
    cells,
    cellComponentProps,
    rowIds,
    extraCellsBefore,
    extraCellsAfter,
    sortAndOffset,
    handleSort,
    paginatorComponent
  ]
}) => /* @__PURE__ */ jsxs("table", {
  className,
  children: [
    paginatorComponent ? /* @__PURE__ */ jsx2("caption", { children: paginatorComponent }) : null,
    headerRow === false ? null : /* @__PURE__ */ jsx2("thead", {
      children: /* @__PURE__ */ jsxs("tr", {
        children: [
          extraHeaders(extraCellsBefore),
          idColumn === false ? null : /* @__PURE__ */ jsx2(HtmlHeaderCell, {
            sort: sortAndOffset ?? [],
            label: "Id",
            onClick: handleSort
          }),
          objToArray(
            cells,
            ({ label }, cellId) => /* @__PURE__ */ jsx2(
              HtmlHeaderCell,
              {
                cellId,
                label,
                sort: sortAndOffset ?? [],
                onClick: handleSort
              },
              cellId
            )
          ),
          extraHeaders(extraCellsAfter, 1)
        ]
      })
    }),
    /* @__PURE__ */ jsx2("tbody", {
      children: arrayMap2(rowIds, (rowId) => {
        const rowProps = { ...cellComponentProps, rowId };
        return /* @__PURE__ */ jsxs(
          "tr",
          {
            children: [
              extraRowCells(extraCellsBefore, rowProps),
              isFalse(idColumn) ? null : /* @__PURE__ */ jsx2("th", { title: rowId, children: rowId }),
              objToArray(
                cells,
                ({ component: CellView2, getComponentProps }, cellId) => /* @__PURE__ */ jsx2(
                  "td",
                  {
                    children: /* @__PURE__ */ jsx2(CellView2, {
                      ...getProps2(getComponentProps, rowId, cellId),
                      ...rowProps,
                      cellId
                    })
                  },
                  cellId
                )
              ),
              extraRowCells(extraCellsAfter, rowProps, 1)
            ]
          },
          rowId
        );
      })
    })
  ]
});
var EditableThing = ({
  thing,
  onThingChange,
  className,
  hasSchema,
  showType = true
}) => {
  const [thingType, setThingType] = useState2();
  const [currentThing, setCurrentThing] = useState2();
  const [stringThing, setStringThing] = useState2();
  const [numberThing, setNumberThing] = useState2();
  const [booleanThing, setBooleanThing] = useState2();
  const [objectThing, setObjectThing] = useState2("{}");
  const [arrayThing, setArrayThing] = useState2("[]");
  const [objectClassName, setObjectClassName] = useState2("");
  const [arrayClassName, setArrayClassName] = useState2("");
  if (currentThing !== thing) {
    setThingType(getCellOrValueType(thing));
    setCurrentThing(thing);
    if (isObject2(thing)) {
      setObjectThing(jsonString2(thing));
    } else if (isArray2(thing)) {
      setArrayThing(jsonString2(thing));
    } else {
      setStringThing(string(thing));
      setNumberThing(number(thing) || 0);
      setBooleanThing(boolean(thing));
    }
  }
  const handleThingChange = useCallback2(
    (thing2, setTypedThing) => {
      setTypedThing(thing2);
      setCurrentThing(thing2);
      onThingChange(thing2);
    },
    [onThingChange]
  );
  const handleJsonThingChange = useCallback2(
    (value, setTypedThing, isThing, setTypedClassName) => {
      setTypedThing(value);
      tryCatchSync(
        () => {
          const object3 = jsonParse(value);
          if (isThing(object3)) {
            setCurrentThing(object3);
            onThingChange(object3);
            setTypedClassName("");
          } else {
            setTypedClassName("invalid");
          }
        },
        () => setTypedClassName("invalid")
      );
    },
    [onThingChange]
  );
  const handleTypeChange = useCallback2(() => {
    if (!hasSchema?.()) {
      const nextType = getTypeCase(
        thingType,
        NUMBER,
        BOOLEAN,
        OBJECT,
        ARRAY,
        STRING2
      );
      const thing2 = getTypeCase(
        nextType,
        stringThing,
        numberThing,
        booleanThing,
        tryReturn(() => jsonParse(objectThing), {}),
        tryReturn(() => jsonParse(arrayThing), [])
      );
      setThingType(nextType);
      setCurrentThing(thing2);
      onThingChange(thing2);
    }
  }, [
    hasSchema,
    onThingChange,
    stringThing,
    numberThing,
    booleanThing,
    objectThing,
    arrayThing,
    thingType
  ]);
  const widget = getTypeCase(
    thingType,
    /* @__PURE__ */ jsx2(
      "input",
      {
        value: stringThing,
        onChange: useCallback2(
          (event) => handleThingChange(
            string(event[CURRENT_TARGET][_VALUE]),
            setStringThing
          ),
          [handleThingChange]
        )
      },
      thingType
    ),
    /* @__PURE__ */ jsx2(
      "input",
      {
        type: "number",
        value: numberThing,
        onChange: useCallback2(
          (event) => handleThingChange(
            number(event[CURRENT_TARGET][_VALUE] || 0),
            setNumberThing
          ),
          [handleThingChange]
        )
      },
      thingType
    ),
    /* @__PURE__ */ jsx2(
      "input",
      {
        type: "checkbox",
        checked: booleanThing,
        onChange: useCallback2(
          (event) => handleThingChange(
            boolean(event[CURRENT_TARGET].checked),
            setBooleanThing
          ),
          [handleThingChange]
        )
      },
      thingType
    ),
    /* @__PURE__ */ jsx2(
      "input",
      {
        value: objectThing,
        className: objectClassName,
        onChange: useCallback2(
          (event) => handleJsonThingChange(
            event[CURRENT_TARGET][_VALUE],
            setObjectThing,
            isObject2,
            setObjectClassName
          ),
          [handleJsonThingChange]
        )
      },
      thingType
    ),
    /* @__PURE__ */ jsx2(
      "input",
      {
        value: arrayThing,
        className: arrayClassName,
        onChange: useCallback2(
          (event) => handleJsonThingChange(
            event[CURRENT_TARGET][_VALUE],
            setArrayThing,
            isArray2,
            setArrayClassName
          ),
          [handleJsonThingChange]
        )
      },
      thingType
    )
  );
  return /* @__PURE__ */ jsxs("div", {
    className,
    children: [
      showType && widget ? /* @__PURE__ */ jsx2("button", {
        title: thingType,
        className: thingType,
        onClick: handleTypeChange,
        children: thingType
      }) : null,
      widget
    ]
  });
};
var EditableCellView = ({
  tableId,
  rowId,
  cellId,
  store,
  className,
  showType
}) => {
  const [cell, setCell] = useCellState(tableId, rowId, cellId, store);
  return /* @__PURE__ */ jsx2(EditableThing, {
    thing: cell,
    onThingChange: setCell,
    className: className ?? EDITABLE + CELL2,
    showType,
    hasSchema: useStoreOrStoreById2(store)?.hasTablesSchema
  });
};
var EditableValueView = ({ valueId, store, className, showType }) => {
  const [value, setValue] = useValueState(valueId, store);
  return /* @__PURE__ */ jsx2(EditableThing, {
    thing: value,
    onThingChange: setValue,
    className: className ?? EDITABLE + VALUE2,
    showType,
    hasSchema: useStoreOrStoreById2(store)?.hasValuesSchema
  });
};
var useDottedCellIds = (tableId, store) => arrayMap2(useTableCellIds2(tableId, store), (cellId) => tableId + DOT + cellId);
var RelationshipInHtmlRow = ({
  localRowId,
  params: [
    idColumn,
    cells,
    localTableId,
    remoteTableId,
    relationshipId,
    relationships,
    store,
    extraCellsBefore,
    extraCellsAfter
  ]
}) => {
  const remoteRowId = useRemoteRowId(relationshipId, localRowId, relationships);
  const rowProps = {
    tableId: localTableId ?? "",
    rowId: localRowId,
    store
  };
  return /* @__PURE__ */ jsxs("tr", {
    children: [
      extraRowCells(extraCellsBefore, rowProps),
      isFalse(idColumn) ? null : /* @__PURE__ */ jsxs(Fragment$1, {
        children: [
          /* @__PURE__ */ jsx2("th", {
            title: localRowId,
            children: localRowId
          }),
          /* @__PURE__ */ jsx2("th", {
            title: remoteRowId,
            children: remoteRowId
          })
        ]
      }),
      objToArray(
        cells,
        ({ component: CellView2, getComponentProps }, compoundCellId) => {
          const [tableId, cellId] = strSplit(compoundCellId, DOT, 2);
          const rowId = tableId === localTableId ? localRowId : tableId === remoteTableId ? remoteRowId : void 0;
          return isUndefined2(rowId) ? null : /* @__PURE__ */ jsx2(
            "td",
            {
              children: /* @__PURE__ */ jsx2(CellView2, {
                ...getProps2(getComponentProps, rowId, cellId),
                store,
                tableId,
                rowId,
                cellId
              })
            },
            compoundCellId
          );
        }
      ),
      extraRowCells(extraCellsAfter, rowProps, 1)
    ]
  });
};
var RelationshipInHtmlTable = ({
  relationshipId,
  relationships,
  editable,
  customCells,
  extraCellsBefore,
  extraCellsAfter,
  className,
  headerRow,
  idColumn = true
}) => {
  const [resolvedRelationships, store, localTableId, remoteTableId] = getRelationshipsStoreTableIds(
    useRelationshipsOrRelationshipsById2(relationships),
    relationshipId
  );
  const cells = useCells(
    [
      ...useDottedCellIds(localTableId, store),
      ...useDottedCellIds(remoteTableId, store)
    ],
    customCells,
    editable ? EditableCellView : CellView
  );
  const params = useParams(
    idColumn,
    cells,
    localTableId,
    remoteTableId,
    relationshipId,
    resolvedRelationships,
    store,
    extraCellsBefore,
    extraCellsAfter
  );
  return /* @__PURE__ */ jsxs("table", {
    className,
    children: [
      isFalse(headerRow) ? null : /* @__PURE__ */ jsx2("thead", {
        children: /* @__PURE__ */ jsxs("tr", {
          children: [
            extraHeaders(extraCellsBefore),
            isFalse(idColumn) ? null : /* @__PURE__ */ jsxs(Fragment$1, {
              children: [
                /* @__PURE__ */ jsxs("th", {
                  children: [localTableId, ".Id"]
                }),
                /* @__PURE__ */ jsxs("th", {
                  children: [remoteTableId, ".Id"]
                })
              ]
            }),
            objToArray(
              cells,
              ({ label }, cellId) => /* @__PURE__ */ jsx2("th", { children: label }, cellId)
            ),
            extraHeaders(extraCellsAfter, 1)
          ]
        })
      }),
      /* @__PURE__ */ jsx2("tbody", {
        children: arrayMap2(
          useRowIds(localTableId, store),
          (localRowId) => /* @__PURE__ */ jsx2(
            RelationshipInHtmlRow,
            {
              localRowId,
              params
            },
            localRowId
          )
        )
      })
    ]
  });
};
var LEFT_ARROW = "\u2190";
var RIGHT_ARROW = "\u2192";
var useSortingAndPagination = (cellId, descending = false, sortOnClick, offset = 0, limit, total, paginator, onChange) => {
  const [[currentCellId, currentDescending, currentOffset], setState] = useState2([cellId, descending, offset]);
  const setStateAndChange = useCallback2(
    (sortAndOffset) => {
      setState(sortAndOffset);
      onChange?.(sortAndOffset);
    },
    [onChange]
  );
  const handleSort = useCallbackOrUndefined(
    (cellId2) => setStateAndChange([
      cellId2,
      cellId2 == currentCellId ? !currentDescending : false,
      currentOffset
    ]),
    [setStateAndChange, currentCellId, currentDescending, currentOffset],
    sortOnClick
  );
  const handleChangeOffset = useCallback2(
    (offset2) => setStateAndChange([currentCellId, currentDescending, offset2]),
    [setStateAndChange, currentCellId, currentDescending]
  );
  const PaginatorComponent = isTrue(paginator) ? SortedTablePaginator : paginator;
  return [
    [currentCellId, currentDescending, currentOffset],
    handleSort,
    useMemo2(
      () => isFalse(paginator) ? null : /* @__PURE__ */ jsx2(PaginatorComponent, {
        offset: currentOffset,
        limit,
        total,
        onChange: handleChangeOffset
      }),
      [
        paginator,
        PaginatorComponent,
        currentOffset,
        limit,
        total,
        handleChangeOffset
      ]
    )
  ];
};
var SortedTablePaginator = ({
  onChange,
  total,
  offset = 0,
  limit = total,
  singular = "row",
  plural = singular + "s"
}) => {
  const invalidOffset = offset < 0 || offset > 0 && offset >= total;
  useEffect2(() => {
    if (invalidOffset) {
      onChange(0);
    }
  }, [invalidOffset, onChange, offset, total]);
  if (invalidOffset) {
    offset = 0;
  }
  const handlePrevClick = useCallbackOrUndefined(
    () => onChange(mathMax(0, offset - limit)),
    [onChange, offset, limit],
    offset > 0
  );
  const handleNextClick = useCallbackOrUndefined(
    () => onChange(offset + limit),
    [onChange, offset, limit],
    offset + limit < total
  );
  return /* @__PURE__ */ jsxs(Fragment$1, {
    children: [
      total > limit && /* @__PURE__ */ jsxs(Fragment$1, {
        children: [
          /* @__PURE__ */ jsx2("button", {
            className: "previous",
            disabled: offset == 0,
            onClick: handlePrevClick,
            children: LEFT_ARROW
          }),
          /* @__PURE__ */ jsx2("button", {
            className: "next",
            disabled: offset + limit >= total,
            onClick: handleNextClick,
            children: RIGHT_ARROW
          }),
          offset + 1,
          " to ",
          mathMin(total, offset + limit),
          " of "
        ]
      }),
      total,
      " ",
      total != 1 ? plural : singular
    ]
  });
};
var ResultSortedTableInHtmlTable = ({
  queryId,
  cellId,
  descending,
  offset,
  limit,
  queries,
  sortOnClick,
  paginator = false,
  customCells,
  extraCellsBefore,
  extraCellsAfter,
  onChange,
  ...props
}) => {
  const [sortAndOffset, handleSort, paginatorComponent] = useSortingAndPagination(
    cellId,
    descending,
    sortOnClick,
    offset,
    limit,
    useResultRowCount(queryId, queries),
    paginator,
    onChange
  );
  return /* @__PURE__ */ jsx2(HtmlTable, {
    ...props,
    params: useParams(
      useCells(
        useResultTableCellIds(queryId, queries),
        customCells,
        ResultCellView
      ),
      useQueriesCellComponentProps(queries, queryId),
      useResultSortedRowIds(queryId, ...sortAndOffset, limit, queries),
      extraCellsBefore,
      extraCellsAfter,
      sortAndOffset,
      handleSort,
      paginatorComponent
    )
  });
};
var SliceInHtmlTable = ({
  indexId,
  sliceId,
  indexes,
  editable,
  customCells,
  extraCellsBefore,
  extraCellsAfter,
  ...props
}) => {
  const [resolvedIndexes, store, tableId] = getIndexStoreTableId(
    useIndexesOrIndexesById2(indexes),
    indexId
  );
  return /* @__PURE__ */ jsx2(HtmlTable, {
    ...props,
    params: useParams(
      useCells(
        useTableCellIds2(tableId, store),
        customCells,
        editable ? EditableCellView : CellView
      ),
      useStoreCellComponentProps(store, tableId),
      useSliceRowIds(indexId, sliceId, resolvedIndexes),
      extraCellsBefore,
      extraCellsAfter
    )
  });
};
var SortedTableInHtmlTable = ({
  tableId,
  cellId,
  descending,
  offset,
  limit,
  store,
  editable,
  sortOnClick,
  paginator = false,
  onChange,
  customCells,
  extraCellsBefore,
  extraCellsAfter,
  ...props
}) => {
  const [sortAndOffset, handleSort, paginatorComponent] = useSortingAndPagination(
    cellId,
    descending,
    sortOnClick,
    offset,
    limit,
    useRowCount(tableId, store),
    paginator,
    onChange
  );
  return /* @__PURE__ */ jsx2(HtmlTable, {
    ...props,
    params: useParams(
      useCells(
        useTableCellIds2(tableId, store),
        customCells,
        editable ? EditableCellView : CellView
      ),
      useStoreCellComponentProps(store, tableId),
      useSortedRowIds(tableId, ...sortAndOffset, limit, store),
      extraCellsBefore,
      extraCellsAfter,
      sortAndOffset,
      handleSort,
      paginatorComponent
    )
  });
};
var extraValueCells = (extraValueCells2 = [], extraValueCellProps, after = 0) => arrayMap2(
  extraValueCells2,
  ({ component: Component }, index) => /* @__PURE__ */ jsx2(
    "td",
    {
      className: EXTRA,
      children: /* @__PURE__ */ jsx2(Component, { ...extraValueCellProps })
    },
    extraKey(index, after)
  )
);
var ValuesInHtmlTable = ({
  store,
  editable = false,
  valueComponent: Value = editable ? EditableValueView : ValueView,
  getValueComponentProps,
  extraCellsBefore,
  extraCellsAfter,
  className,
  headerRow,
  idColumn
}) => /* @__PURE__ */ jsxs("table", {
  className,
  children: [
    headerRow === false ? null : /* @__PURE__ */ jsx2("thead", {
      children: /* @__PURE__ */ jsxs("tr", {
        children: [
          extraHeaders(extraCellsBefore),
          idColumn === false ? null : /* @__PURE__ */ jsx2("th", { children: "Id" }),
          /* @__PURE__ */ jsx2("th", { children: VALUE2 }),
          extraHeaders(extraCellsAfter, 1)
        ]
      })
    }),
    /* @__PURE__ */ jsx2("tbody", {
      children: arrayMap2(useValueIds2(store), (valueId) => {
        const valueProps = { valueId, store };
        return /* @__PURE__ */ jsxs(
          "tr",
          {
            children: [
              extraValueCells(extraCellsBefore, valueProps),
              isFalse(idColumn) ? null : /* @__PURE__ */ jsx2("th", {
                title: valueId,
                children: valueId
              }),
              /* @__PURE__ */ jsx2("td", {
                children: /* @__PURE__ */ jsx2(Value, {
                  ...getProps2(getValueComponentProps, valueId),
                  ...valueProps
                })
              }),
              extraValueCells(extraCellsAfter, valueProps, 1)
            ]
          },
          valueId
        );
      })
    })
  ]
});
var Details = ({ uniqueId, title, editable, handleEditable, children, s }) => {
  const open2 = !!useCell(STATE_TABLE, uniqueId, OPEN_CELL, s);
  const handleToggle = useSetCellCallback(
    STATE_TABLE,
    uniqueId,
    OPEN_CELL,
    (event) => event[CURRENT_TARGET].open,
    [],
    s
  );
  return /* @__PURE__ */ jsxs("details", {
    open: open2,
    onToggle: handleToggle,
    children: [
      /* @__PURE__ */ jsxs("summary", {
        children: [
          /* @__PURE__ */ jsx2("span", { children: title }),
          handleEditable ? /* @__PURE__ */ jsx2("img", {
            onClick: handleEditable,
            className: editable ? "done" : "edit",
            title: editable ? "Done editing" : "Edit"
          }) : null
        ]
      }),
      /* @__PURE__ */ jsx2("div", { children })
    ]
  });
};
var useEditable = (uniqueId, s) => [
  !!useCell(STATE_TABLE, uniqueId, EDITABLE_CELL, s),
  useCallback2(
    (event) => {
      s.setCell(STATE_TABLE, uniqueId, EDITABLE_CELL, (editable) => !editable);
      event.preventDefault();
    },
    [s, uniqueId]
  )
];
var IndexView = ({ indexes, indexesId, indexId, s }) => /* @__PURE__ */ jsx2(Details, {
  uniqueId: getUniqueId("i", indexesId, indexId),
  title: "Index: " + indexId,
  s,
  children: arrayMap2(
    useSliceIds(indexId, indexes),
    (sliceId) => /* @__PURE__ */ jsx2(
      SliceView,
      {
        indexes,
        indexesId,
        indexId,
        sliceId,
        s
      },
      sliceId
    )
  )
});
var SliceView = ({ indexes, indexesId, indexId, sliceId, s }) => {
  const uniqueId = getUniqueId("i", indexesId, indexId, sliceId);
  const [editable, handleEditable] = useEditable(uniqueId, s);
  return /* @__PURE__ */ jsx2(Details, {
    uniqueId,
    title: "Slice: " + sliceId,
    editable,
    handleEditable,
    s,
    children: /* @__PURE__ */ jsx2(SliceInHtmlTable, {
      sliceId,
      indexId,
      indexes,
      editable
    })
  });
};
var IndexesView = ({ indexesId, s }) => {
  const indexes = useIndexes(indexesId);
  const indexIds = useIndexIds(indexes);
  return isUndefined2(indexes) ? null : /* @__PURE__ */ jsx2(Details, {
    uniqueId: getUniqueId("i", indexesId),
    title: "Indexes: " + (indexesId ?? DEFAULT),
    s,
    children: isEmpty(indexIds) ? "No indexes defined" : sortedIdsMap(
      indexIds,
      (indexId) => /* @__PURE__ */ jsx2(
        IndexView,
        {
          indexes,
          indexesId,
          indexId,
          s
        },
        indexId
      )
    )
  });
};
var MetricRow = ({ metrics, metricId }) => /* @__PURE__ */ jsxs("tr", {
  children: [
    /* @__PURE__ */ jsx2("th", { title: metricId, children: metricId }),
    /* @__PURE__ */ jsx2("td", { children: metrics?.getTableId(metricId) }),
    /* @__PURE__ */ jsx2("td", { children: useMetric(metricId, metrics) })
  ]
});
var MetricsView = ({ metricsId, s }) => {
  const metrics = useMetrics(metricsId);
  const metricIds = useMetricIds(metrics);
  return isUndefined2(metrics) ? null : /* @__PURE__ */ jsx2(Details, {
    uniqueId: getUniqueId("m", metricsId),
    title: "Metrics: " + (metricsId ?? DEFAULT),
    s,
    children: isEmpty(metricIds) ? "No metrics defined" : /* @__PURE__ */ jsxs("table", {
      children: [
        /* @__PURE__ */ jsxs("thead", {
          children: [
            /* @__PURE__ */ jsx2("th", { children: "Metric Id" }),
            /* @__PURE__ */ jsx2("th", { children: "Table Id" }),
            /* @__PURE__ */ jsx2("th", { children: "Metric" })
          ]
        }),
        /* @__PURE__ */ jsx2("tbody", {
          children: arrayMap2(
            metricIds,
            (metricId) => /* @__PURE__ */ jsx2(
              MetricRow,
              { metrics, metricId },
              metricId
            )
          )
        })
      ]
    })
  });
};
var QueryView = ({ queries, queriesId, queryId, s }) => {
  const uniqueId = getUniqueId("q", queriesId, queryId);
  const [cellId, descending, offset] = jsonParse(
    useCell(STATE_TABLE, uniqueId, SORT_CELL, s) ?? "[]"
  );
  const handleChange = useSetCellCallback(
    STATE_TABLE,
    uniqueId,
    SORT_CELL,
    jsonStringWithMap,
    [],
    s
  );
  return /* @__PURE__ */ jsx2(Details, {
    uniqueId,
    title: "Query: " + queryId,
    s,
    children: /* @__PURE__ */ jsx2(ResultSortedTableInHtmlTable, {
      queryId,
      queries,
      cellId,
      descending,
      offset,
      limit: 10,
      paginator: true,
      sortOnClick: true,
      onChange: handleChange
    })
  });
};
var QueriesView = ({ queriesId, s }) => {
  const queries = useQueries(queriesId);
  const queryIds = useQueryIds(queries);
  return isUndefined2(queries) ? null : /* @__PURE__ */ jsx2(Details, {
    uniqueId: getUniqueId("q", queriesId),
    title: "Queries: " + (queriesId ?? DEFAULT),
    s,
    children: isEmpty(queryIds) ? "No queries defined" : sortedIdsMap(
      queryIds,
      (queryId) => /* @__PURE__ */ jsx2(
        QueryView,
        {
          queries,
          queriesId,
          queryId,
          s
        },
        queryId
      )
    )
  });
};
var RelationshipView = ({
  relationships,
  relationshipsId,
  relationshipId,
  s
}) => {
  const uniqueId = getUniqueId("r", relationshipsId, relationshipId);
  const [editable, handleEditable] = useEditable(uniqueId, s);
  return /* @__PURE__ */ jsx2(Details, {
    uniqueId,
    title: "Relationship: " + relationshipId,
    editable,
    handleEditable,
    s,
    children: /* @__PURE__ */ jsx2(RelationshipInHtmlTable, {
      relationshipId,
      relationships,
      editable
    })
  });
};
var RelationshipsView = ({ relationshipsId, s }) => {
  const relationships = useRelationships(relationshipsId);
  const relationshipIds = useRelationshipIds(relationships);
  return isUndefined2(relationships) ? null : /* @__PURE__ */ jsx2(Details, {
    uniqueId: getUniqueId("r", relationshipsId),
    title: "Relationships: " + (relationshipsId ?? DEFAULT),
    s,
    children: isEmpty(relationshipIds) ? "No relationships defined" : sortedIdsMap(
      relationshipIds,
      (relationshipId) => /* @__PURE__ */ jsx2(
        RelationshipView,
        {
          relationships,
          relationshipsId,
          relationshipId,
          s
        },
        relationshipId
      )
    )
  });
};
var getNewIdFromSuggestedId = (suggestedId, has) => {
  let newId;
  let suffix = 0;
  while (has(
    newId = suggestedId + (suffix > 0 ? " (copy" + (suffix > 1 ? " " + suffix : "") + ")" : "")
  )) {
    suffix++;
  }
  return newId;
};
var ConfirmableActions = ({ actions, ...props }) => {
  const [confirming, setConfirming] = useState2();
  const handleDone = useCallback2(() => setConfirming(void 0), []);
  useEffect2(() => {
    if (!isUndefined2(confirming)) {
      return addEventListener(document, KEYDOWN, (event) => {
        if (!isUndefined2(confirming) && event.key === "Escape") {
          event.preventDefault();
          handleDone();
        }
      });
    }
  }, [confirming, handleDone]);
  if (!isUndefined2(confirming)) {
    const [, , Component] = actions[confirming];
    return /* @__PURE__ */ jsxs(Fragment$1, {
      children: [
        /* @__PURE__ */ jsx2(Component, { onDone: handleDone, ...props }),
        /* @__PURE__ */ jsx2("img", {
          onClick: handleDone,
          title: "Cancel",
          className: "cancel"
        })
      ]
    });
  } else {
    return arrayMap2(
      actions,
      ([icon, title], index) => /* @__PURE__ */ jsx2(
        "img",
        {
          title,
          className: icon,
          onClick: () => setConfirming(index)
        },
        index
      )
    );
  }
};
var NewId = ({ onDone, suggestedId, has, set, prompt = "New Id" }) => {
  const [newId, setNewId] = useState2(suggestedId);
  const [newIdOk, setNewIdOk] = useState2(true);
  const [previousSuggestedId, setPreviousSuggestedNewId] = useState2(suggestedId);
  const handleNewIdChange = (e) => {
    setNewId(e.target.value);
    setNewIdOk(!has(e.target.value));
  };
  const handleClick = useCallback2(() => {
    if (has(newId)) {
      setNewIdOk(false);
    } else {
      set(newId);
      onDone();
    }
  }, [onDone, setNewIdOk, has, set, newId]);
  const handleKeyDown = useCallback2(
    (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleClick();
      }
    },
    [handleClick]
  );
  if (suggestedId != previousSuggestedId) {
    setNewId(suggestedId);
    setPreviousSuggestedNewId(suggestedId);
  }
  return /* @__PURE__ */ jsxs(Fragment$1, {
    children: [
      prompt + ": ",
      /* @__PURE__ */ jsx2("input", {
        type: "text",
        value: newId,
        onChange: handleNewIdChange,
        onKeyDown: handleKeyDown,
        autoFocus: true
      }),
      " ",
      /* @__PURE__ */ jsx2("img", {
        onClick: handleClick,
        title: newIdOk ? "Confirm" : "Id already exists",
        className: newIdOk ? "ok" : "okDis"
      })
    ]
  });
};
var Delete = ({ onClick, prompt = "Delete" }) => {
  useEffect2(
    () => addEventListener(document, KEYDOWN, (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        onClick();
      }
    }),
    [onClick]
  );
  return /* @__PURE__ */ jsxs(Fragment$1, {
    children: [
      prompt,
      "? ",
      /* @__PURE__ */ jsx2("img", { onClick, title: "Confirm", className: "ok" })
    ]
  });
};
var Actions = ({ left, right }) => /* @__PURE__ */ jsxs("div", {
  className: "actions",
  children: [
    /* @__PURE__ */ jsx2("div", { children: left }),
    /* @__PURE__ */ jsx2("div", { children: right })
  ]
});
var useHasTableCallback = (storeOrStoreId) => {
  const store = useStoreOrStoreById2(storeOrStoreId);
  return useCallback2((tableId) => store?.hasTable(tableId) ?? false, [store]);
};
var AddTable = ({ onDone, store }) => {
  const has = useHasTableCallback(store);
  return /* @__PURE__ */ jsx2(NewId, {
    onDone,
    suggestedId: getNewIdFromSuggestedId("table", has),
    has,
    set: useSetTableCallback(
      (newId) => newId,
      () => ({ row: { cell: "" } }),
      [],
      store
    ),
    prompt: "Add table"
  });
};
var DeleteTables = ({ onDone, store }) => /* @__PURE__ */ jsx2(Delete, {
  onClick: useDelTablesCallback(store, onDone),
  prompt: "Delete all tables"
});
var TablesActions = ({ store }) => /* @__PURE__ */ jsx2(Actions, {
  left: /* @__PURE__ */ jsx2(ConfirmableActions, {
    actions: [["add", "Add table", AddTable]],
    store
  }),
  right: useHasTables(store) ? /* @__PURE__ */ jsx2(ConfirmableActions, {
    actions: [["delete", "Delete all tables", DeleteTables]],
    store
  }) : null
});
var AddRow = ({ onDone, tableId, store }) => {
  const has = useHasRowCallback(store, tableId);
  return /* @__PURE__ */ jsx2(NewId, {
    onDone,
    suggestedId: getNewIdFromSuggestedId("row", has),
    has,
    set: useSetRowCallback(
      tableId,
      (newId) => newId,
      (_, store2) => objNew(
        arrayMap2(store2.getTableCellIds(tableId), (cellId) => [cellId, ""])
      )
    ),
    prompt: "Add row"
  });
};
var CloneTable = ({ onDone, tableId, store: storeOrStoreId }) => {
  const store = useStoreOrStoreById2(storeOrStoreId);
  const has = useHasTableCallback(store);
  return /* @__PURE__ */ jsx2(NewId, {
    onDone,
    suggestedId: getNewIdFromSuggestedId(tableId, has),
    has,
    set: useSetTableCallback(
      (tableId2) => tableId2,
      (_, store2) => store2.getTable(tableId)
    ),
    prompt: "Clone table to"
  });
};
var DeleteTable = ({ onDone, tableId, store }) => /* @__PURE__ */ jsx2(Delete, {
  onClick: useDelTableCallback(tableId, store, onDone),
  prompt: "Delete table"
});
var TableActions1 = ({ tableId, store }) => /* @__PURE__ */ jsx2(ConfirmableActions, {
  actions: [["add", "Add row", AddRow]],
  store,
  tableId
});
var TableActions2 = ({ tableId, store }) => /* @__PURE__ */ jsx2(ConfirmableActions, {
  actions: [
    ["clone", "Clone table", CloneTable],
    ["delete", "Delete table", DeleteTable]
  ],
  store,
  tableId
});
var useHasRowCallback = (storeOrStoreId, tableId) => {
  const store = useStoreOrStoreById2(storeOrStoreId);
  return useCallback2(
    (rowId) => store?.hasRow(tableId, rowId) ?? false,
    [store, tableId]
  );
};
var AddCell = ({ onDone, tableId, rowId, store: storeOrStoreId }) => {
  const store = useStoreOrStoreById2(storeOrStoreId);
  const has = useCallback2(
    (cellId) => store.hasCell(tableId, rowId, cellId),
    [store, tableId, rowId]
  );
  return /* @__PURE__ */ jsx2(NewId, {
    onDone,
    suggestedId: getNewIdFromSuggestedId("cell", has),
    has,
    set: useSetCellCallback2(
      tableId,
      rowId,
      (newId) => newId,
      () => "",
      [],
      store
    ),
    prompt: "Add cell"
  });
};
var CloneRow = ({ onDone, tableId, rowId, store: storeOrStoreId }) => {
  const store = useStoreOrStoreById2(storeOrStoreId);
  const has = useHasRowCallback(store, tableId);
  return /* @__PURE__ */ jsx2(NewId, {
    onDone,
    suggestedId: getNewIdFromSuggestedId(rowId, has),
    has,
    set: useSetRowCallback(
      tableId,
      (newId) => newId,
      (_, store2) => store2.getRow(tableId, rowId),
      [rowId]
    ),
    prompt: "Clone row to"
  });
};
var DeleteRow = ({ onDone, tableId, rowId, store }) => /* @__PURE__ */ jsx2(Delete, {
  onClick: useDelRowCallback(tableId, rowId, store, onDone),
  prompt: "Delete row"
});
var RowActions = ({ tableId, rowId, store }) => /* @__PURE__ */ jsx2(ConfirmableActions, {
  actions: [
    ["add", "Add cell", AddCell],
    ["clone", "Clone row", CloneRow],
    ["delete", "Delete row", DeleteRow]
  ],
  store,
  tableId,
  rowId
});
var CellDelete = ({ onDone, tableId, rowId, cellId, store }) => /* @__PURE__ */ jsx2(Delete, {
  onClick: useDelCellCallback(tableId, rowId, cellId, true, store, onDone),
  prompt: "Delete cell"
});
var CellActions = ({ tableId, rowId, cellId, store }) => /* @__PURE__ */ jsx2(ConfirmableActions, {
  actions: [["delete", "Delete cell", CellDelete]],
  store,
  tableId,
  rowId,
  cellId
});
var rowActions = [{ label: "", component: RowActions }];
var EditableCellViewWithActions = (props) => /* @__PURE__ */ jsxs(Fragment$1, {
  children: [
    /* @__PURE__ */ jsx2(EditableCellView, { ...props }),
    useHasCell(props.tableId, props.rowId, props.cellId, props.store) && /* @__PURE__ */ jsx2(CellActions, { ...props })
  ]
});
var TableView = ({ tableId, store, storeId, s }) => {
  const uniqueId = getUniqueId("t", storeId, tableId);
  const [cellId, descending, offset] = jsonParse(
    useCell(STATE_TABLE, uniqueId, SORT_CELL, s) ?? "[]"
  );
  const handleChange = useSetCellCallback(
    STATE_TABLE,
    uniqueId,
    SORT_CELL,
    jsonStringWithMap,
    [],
    s
  );
  const [editable, handleEditable] = useEditable(uniqueId, s);
  const CellComponent = editable ? EditableCellViewWithActions : CellView;
  return /* @__PURE__ */ jsxs(Details, {
    uniqueId,
    title: TABLE2 + ": " + tableId,
    editable,
    handleEditable,
    s,
    children: [
      /* @__PURE__ */ jsx2(SortedTableInHtmlTable, {
        tableId,
        store,
        cellId,
        descending,
        offset,
        limit: 10,
        paginator: true,
        sortOnClick: true,
        onChange: handleChange,
        editable,
        extraCellsAfter: editable ? rowActions : [],
        customCells: objNew(
          arrayMap2(useTableCellIds(tableId, store), (cellId2) => [
            cellId2,
            { label: cellId2, component: CellComponent }
          ])
        )
      }),
      editable ? /* @__PURE__ */ jsxs("div", {
        className: "actions",
        children: [
          /* @__PURE__ */ jsx2("div", {
            children: /* @__PURE__ */ jsx2(TableActions1, { tableId, store })
          }),
          /* @__PURE__ */ jsx2("div", {
            children: /* @__PURE__ */ jsx2(TableActions2, { tableId, store })
          })
        ]
      }) : null
    ]
  });
};
var TablesView = ({ store, storeId, s }) => {
  const uniqueId = getUniqueId("ts", storeId);
  const [editable, handleEditable] = useEditable(uniqueId, s);
  const tableIds = useTableIds(store);
  return /* @__PURE__ */ jsxs(Details, {
    uniqueId,
    title: TABLES2,
    editable,
    handleEditable,
    s,
    children: [
      isEmpty(tableIds) ? /* @__PURE__ */ jsx2("p", { children: "No tables." }) : sortedIdsMap(
        tableIds,
        (tableId) => /* @__PURE__ */ jsx2(
          TableView,
          {
            store,
            storeId,
            tableId,
            s
          },
          tableId
        )
      ),
      editable ? /* @__PURE__ */ jsx2(TablesActions, { store }) : null
    ]
  });
};
var useHasValueCallback = (storeOrStoreId) => {
  const store = useStoreOrStoreById2(storeOrStoreId);
  return useCallback2((valueId) => store?.hasValue(valueId) ?? false, [store]);
};
var AddValue = ({ onDone, store }) => {
  const has = useHasValueCallback(store);
  return /* @__PURE__ */ jsx2(NewId, {
    onDone,
    suggestedId: getNewIdFromSuggestedId("value", has),
    has,
    set: useSetValueCallback2(
      (newId) => newId,
      () => "",
      [],
      store
    ),
    prompt: "Add value"
  });
};
var DeleteValues = ({ onDone, store }) => /* @__PURE__ */ jsx2(Delete, {
  onClick: useDelValuesCallback(store, onDone),
  prompt: "Delete all values"
});
var ValuesActions = ({ store }) => /* @__PURE__ */ jsx2(Actions, {
  left: /* @__PURE__ */ jsx2(ConfirmableActions, {
    actions: [["add", "Add value", AddValue]],
    store
  }),
  right: useHasValues(store) ? /* @__PURE__ */ jsx2(ConfirmableActions, {
    actions: [["delete", "Delete all values", DeleteValues]],
    store
  }) : null
});
var CloneValue = ({ onDone, valueId, store }) => {
  const has = useHasValueCallback(store);
  return /* @__PURE__ */ jsx2(NewId, {
    onDone,
    suggestedId: getNewIdFromSuggestedId(valueId, has),
    has,
    set: useSetValueCallback2(
      (newId) => newId,
      (_, store2) => store2.getValue(valueId) ?? "",
      [valueId],
      store
    ),
    prompt: "Clone value to"
  });
};
var DeleteValue = ({ onDone, valueId, store }) => /* @__PURE__ */ jsx2(Delete, {
  onClick: useDelValueCallback(valueId, store, onDone),
  prompt: "Delete value"
});
var ValueActions = ({ valueId, store }) => /* @__PURE__ */ jsx2(ConfirmableActions, {
  actions: [
    ["clone", "Clone value", CloneValue],
    ["delete", "Delete value", DeleteValue]
  ],
  store,
  valueId
});
var valueActions = [{ label: "", component: ValueActions }];
var ValuesView = ({ store, storeId, s }) => {
  const uniqueId = getUniqueId("v", storeId);
  const [editable, handleEditable] = useEditable(uniqueId, s);
  return /* @__PURE__ */ jsxs(Details, {
    uniqueId,
    title: VALUES2,
    editable,
    handleEditable,
    s,
    children: [
      isEmpty(useValueIds(store)) ? /* @__PURE__ */ jsx2("p", { children: "No values." }) : /* @__PURE__ */ jsx2(ValuesInHtmlTable, {
        store,
        editable,
        extraCellsAfter: editable ? valueActions : []
      }),
      editable ? /* @__PURE__ */ jsx2(ValuesActions, { store }) : null
    ]
  });
};
var StoreView = ({ storeId, s }) => {
  const store = useStore(storeId);
  return isUndefined2(store) ? null : /* @__PURE__ */ jsxs(Details, {
    uniqueId: getUniqueId("s", storeId),
    title: (store.isMergeable() ? "Mergeable" : "") + "Store: " + (storeId ?? DEFAULT),
    s,
    children: [
      /* @__PURE__ */ jsx2(ValuesView, { storeId, store, s }),
      /* @__PURE__ */ jsx2(TablesView, { storeId, store, s })
    ]
  });
};
var Body = ({ s }) => {
  const articleRef = useRef2(null);
  const idleCallbackRef = useRef2(0);
  const [scrolled, setScrolled] = useState2(false);
  const { scrollLeft, scrollTop } = useValues(s);
  useLayoutEffect2(() => {
    const article = articleRef.current;
    if (article && !scrolled) {
      const observer = new MutationObserver(() => {
        if (article.scrollWidth >= mathFloor(scrollLeft) + article.clientWidth && article.scrollHeight >= mathFloor(scrollTop) + article.clientHeight) {
          article.scrollTo(scrollLeft, scrollTop);
        }
      });
      observer.observe(article, { childList: true, subtree: true });
      return () => observer.disconnect();
    }
  }, [scrolled, scrollLeft, scrollTop]);
  const handleScroll = useCallback2(
    (event) => {
      const { scrollLeft: scrollLeft2, scrollTop: scrollTop2 } = event[CURRENT_TARGET];
      cancelInspectorIdleCallback(idleCallbackRef.current);
      idleCallbackRef.current = requestInspectorIdleCallback(() => {
        setScrolled(true);
        s.setPartialValues({ scrollLeft: scrollLeft2, scrollTop: scrollTop2 });
      });
    },
    [s]
  );
  const store = useStore();
  const storeIds = useStoreIds();
  const metrics = useMetrics();
  const metricsIds = useMetricsIds();
  const indexes = useIndexes();
  const indexesIds = useIndexesIds();
  const relationships = useRelationships();
  const relationshipsIds = useRelationshipsIds();
  const queries = useQueries();
  const queriesIds = useQueriesIds();
  return isUndefined2(store) && isEmpty(storeIds) && isUndefined2(metrics) && isEmpty(metricsIds) && isUndefined2(indexes) && isEmpty(indexesIds) && isUndefined2(relationships) && isEmpty(relationshipsIds) && isUndefined2(queries) && isEmpty(queriesIds) ? /* @__PURE__ */ jsx2("span", {
    className: "warn",
    children: NO_PROVIDED_OBJECTS_MESSAGE
  }) : /* @__PURE__ */ jsxs("article", {
    ref: articleRef,
    onScroll: handleScroll,
    children: [
      /* @__PURE__ */ jsx2(StoreView, { s }),
      arrayMap2(
        storeIds,
        (storeId) => /* @__PURE__ */ jsx2(StoreView, { storeId, s }, storeId)
      ),
      /* @__PURE__ */ jsx2(MetricsView, { s }),
      arrayMap2(
        metricsIds,
        (metricsId) => /* @__PURE__ */ jsx2(MetricsView, { metricsId, s }, metricsId)
      ),
      /* @__PURE__ */ jsx2(IndexesView, { s }),
      arrayMap2(
        indexesIds,
        (indexesId) => /* @__PURE__ */ jsx2(IndexesView, { indexesId, s }, indexesId)
      ),
      /* @__PURE__ */ jsx2(RelationshipsView, { s }),
      arrayMap2(
        relationshipsIds,
        (relationshipsId) => /* @__PURE__ */ jsx2(
          RelationshipsView,
          {
            relationshipsId,
            s
          },
          relationshipsId
        )
      ),
      /* @__PURE__ */ jsx2(QueriesView, { s }),
      arrayMap2(
        queriesIds,
        (queriesId) => /* @__PURE__ */ jsx2(QueriesView, { queriesId, s }, queriesId)
      )
    ]
  });
};
var ErrorBoundary = class extends PureComponent2 {
  constructor(props) {
    super(props);
    this.state = { e: 0 };
  }
  static getDerivedStateFromError() {
    return { e: 1 };
  }
  // eslint-disable-next-line react/no-arrow-function-lifecycle
  componentDidCatch = (error, info) => (
    // eslint-disable-next-line no-console
    console.error(error, info.componentStack)
  );
  render() {
    return this.state.e ? /* @__PURE__ */ jsx2("span", {
      className: "warn",
      children: INSPECTOR_ERROR_MESSAGE
    }) : this.props.children;
  }
};
var Header = ({ s }) => {
  const position = useValue(POSITION_VALUE, s) ?? 1;
  const handleClick = () => open("https://tinybase.org", "_blank");
  const handleClose = useSetValueCallback(OPEN_VALUE, () => false, [], s);
  const handleDock = useSetValueCallback(
    POSITION_VALUE,
    (event) => number(event[CURRENT_TARGET].dataset.id),
    [],
    s
  );
  return /* @__PURE__ */ jsxs("header", {
    children: [
      /* @__PURE__ */ jsx2("img", {
        className: "flat",
        title: TITLE,
        onClick: handleClick
      }),
      /* @__PURE__ */ jsx2("span", { children: TITLE }),
      arrayMap2(
        POSITIONS,
        (name, p) => p == position ? null : /* @__PURE__ */ jsx2(
          "img",
          {
            onClick: handleDock,
            "data-id": p,
            title: "Dock to " + name
          },
          p
        )
      ),
      /* @__PURE__ */ jsx2("img", {
        className: "flat",
        onClick: handleClose,
        title: "Close"
      })
    ]
  });
};
var Panel = ({ s }) => {
  const position = useValue(POSITION_VALUE, s) ?? 1;
  return useValue(OPEN_VALUE, s) ? /* @__PURE__ */ jsxs("main", {
    "data-position": position,
    children: [
      /* @__PURE__ */ jsx2(Header, { s }),
      /* @__PURE__ */ jsx2(ErrorBoundary, {
        children: /* @__PURE__ */ jsx2(Body, { s })
      })
    ]
  }) : null;
};
var Inspector = ({ position = "right", open: open2 = false, hue = 270 }) => {
  const s = useCreateStore(createStore);
  useCreatePersister(
    s,
    (s2) => createSessionPersister(s2, UNIQUE_ID),
    void 0,
    async (persister) => {
      await persister.load([
        {},
        {
          position: getInitialPosition(position),
          open: !!open2
        }
      ]);
      await persister.startAutoSave();
    }
  );
  return /* @__PURE__ */ jsxs(Fragment$1, {
    children: [
      /* @__PURE__ */ jsxs("aside", {
        id: UNIQUE_ID,
        style: { "--hue": hue },
        children: [
          /* @__PURE__ */ jsx2(Nub, { s }),
          /* @__PURE__ */ jsx2(Panel, { s })
        ]
      }),
      /* @__PURE__ */ jsx2("style", { children: APP_STYLESHEET })
    ]
  });
};
export {
  Inspector
};
