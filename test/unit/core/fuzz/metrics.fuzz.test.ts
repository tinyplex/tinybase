import type {
  Cell,
  GetCell,
  Id,
  MetricAggregate,
  MetricAggregateAdd,
  MetricAggregateRemove,
  MetricAggregateReplace,
  Metrics,
  Row,
  Store,
  Table,
  Tables,
} from 'tinybase';
import {createMetrics, createStore} from 'tinybase';
import {test} from 'vitest';
import type {Random, Trace} from '../../common/fuzz.ts';
import {code, expectSame, forEachSeed} from '../../common/fuzz.ts';

type Metric = number | undefined;
type MetricsObject = {[metricId: Id]: Metric};
type GetNumber = (getCell: GetCell, rowId: Id) => number;
type Shortcuts = [
  MetricAggregateAdd,
  MetricAggregateRemove,
  MetricAggregateReplace,
];

// The arguments of setMetricDefinition that follow the two Ids.
type DefinitionArgs = [
  aggregate?: 'sum' | 'avg' | 'min' | 'max' | MetricAggregate,
  getNumber?: Id | GetNumber,
  aggregateAdd?: MetricAggregateAdd,
  aggregateRemove?: MetricAggregateRemove,
  aggregateReplace?: MetricAggregateReplace,
];
type Definition = {tableId: Id; args: DefinitionArgs};

type World = {
  store: Store;
  metrics: Metrics;
  definitions: Map<Id, Definition>;
  calls: [listenedId: Id | null, metricId: Id, ...changed: unknown[]][];
  idsCalls: number;
};

type Op = {
  code: string;
  run: (world: World) => void;
  // Whether it is one that should leave every metric as it was.
  inert?: boolean;
};

// What a test generates.
type Profile = {
  // The number of operations in each sequence.
  steps: number;
  // Makes a Cell.
  cell: (random: Random) => Cell;
  exact: boolean;
  // The largest magnitude that a Cell can have.
  magnitude: number;
  tolerance: (numbers: number[], largest: number) => number;
  // The aggregates and the sources of numbers that definitions choose from.
  aggregates: readonly AggregateChoice[];
  getNumbers: readonly DefinitionArgs[1][];
  // Chooses each operation, where a test needs its own mix of them.
  op?: (random: Random, profile: Profile, world: World) => Op;
};

type AggregateChoice = {
  aggregate: DefinitionArgs[0];
  shortcuts?: Shortcuts;
  exact: 'always' | 'integers' | 'never';
};

type Oracle = (
  world: World,
  profile: Profile,
  op: Op,
  before: MetricsObject,
) => void;

const TABLE_IDS = ['pets', 'species'];
const ROW_IDS: {[tableId: Id]: Id[]} = {
  pets: ['fido', 'felix', 'rex', 'tom', 'polly', 'nemo'],
  species: ['dog', 'cat', 'fish', 'bird', 'worm', 'horse'],
};
const CELL_IDS = ['price', 'weight', 'name'];
const METRIC_IDS = [
  'priceMetric',
  'weightMetric',
  'stockMetric',
  'salesMetric',
];

// Above the 3e-11 that rounding allows, below the 1/30 between averages.
const TOLERANCE = 1e-9;

const HUGE = 2 ** 1000;

// ---- Custom aggregates, and their shortcuts.

const sumOf = (numbers: number[]): number => {
  const unit = numbers.some((number) => Math.abs(number) > HUGE) ? 2 ** 20 : 1;
  return numbers.reduce((total, number) => total + number / unit, 0) * unit;
};
const meanOf = (numbers: number[]): number => {
  const unit = numbers.some((number) => Math.abs(number) > HUGE) ? 2 ** 20 : 1;
  return (
    (numbers.reduce((total, number) => total + number / unit, 0) /
      numbers.length) *
    unit
  );
};

// The spread of the numbers, which has no shortcuts.
const range: MetricAggregate = (numbers) =>
  Math.max(...numbers) - Math.min(...numbers);

// The sum of the squares of the numbers, with a shortcut for every change.
const squares: MetricAggregate = (numbers) =>
  sumOf(numbers.map((number) => number * number));
const addSquare: MetricAggregateAdd = (metric, add) => metric + add * add;
const removeSquare: MetricAggregateRemove = (metric, remove) =>
  metric - remove * remove;
const replaceSquare: MetricAggregateReplace = (metric, add, remove) =>
  metric + add * add - remove * remove;

const lowestOver2: MetricAggregate = (numbers) =>
  Math.min(...numbers.filter((number) => number > 2));
const addOver2: MetricAggregateAdd = (metric, add) =>
  add > 2 ? Math.min(metric, add) : metric;
const removeOver2: MetricAggregateRemove = (metric, remove) =>
  remove == metric ? undefined : metric;
const replaceOver2: MetricAggregateReplace = (metric, add, remove) =>
  remove == metric ? undefined : add > 2 ? Math.min(metric, add) : metric;

const count: MetricAggregate = (_numbers, length) => length;
const addCount: MetricAggregateAdd = (_metric, _add, length) => length + 1;
const removeCount: MetricAggregateRemove = (_metric, _remove, length) =>
  length - 1;
const replaceCount: MetricAggregateReplace = (_metric, _add, _remove, length) =>
  length;

const BUILT_IN: AggregateChoice[] = [
  {aggregate: undefined, exact: 'integers'},
  {aggregate: 'sum', exact: 'integers'},
  {aggregate: 'avg', exact: 'never'},
  {aggregate: 'min', exact: 'always'},
  {aggregate: 'max', exact: 'always'},
];
const RANGE: AggregateChoice = {aggregate: range, exact: 'always'};
const SQUARES: AggregateChoice = {
  aggregate: squares,
  shortcuts: [addSquare, removeSquare, replaceSquare],
  exact: 'integers',
};
const LOWEST_OVER_2: AggregateChoice = {
  aggregate: lowestOver2,
  shortcuts: [addOver2, removeOver2, replaceOver2],
  exact: 'always',
};
const COUNT: AggregateChoice = {
  aggregate: count,
  shortcuts: [addCount, removeCount, replaceCount],
  exact: 'always',
};
const AGGREGATES = [...BUILT_IN, RANGE, SQUARES, LOWEST_OVER_2, COUNT];

// ---- Custom sources of numbers.

const numberIn = (cell: unknown): number =>
  typeof cell == 'number' ? cell : 0;

// A number for every Row, from two of its Cells.
const pricePlusWeight: GetNumber = (getCell) =>
  numberIn(getCell('price')) + numberIn(getCell('weight'));

// A number for every Row, from its Id alone.
const idLength: GetNumber = (_getCell, rowId) => rowId.length;

const pricePerWeight: GetNumber = (getCell) =>
  (getCell('price') as number) / (getCell('weight') as number);

const GET_NUMBERS = [undefined, 'price', 'weight', pricePlusWeight, idLength];

// ---- Cells.

// Cells that the documentation leaves no doubt are not numbers.
const NOT_NUMBERS: Cell[] = ['dog', '', true, false];

const NEARLY_NUMBERS: Cell[] = [
  '7',
  ' 4 ',
  '0x9',
  '-3',
  ' ',
  'Infinity',
  '-Infinity',
  null,
  -0,
  [],
  [7],
  {},
];

const integer = (random: Random): number => random.int(19) - 9;

const cellOf =
  (number: (random: Random) => number, others = NOT_NUMBERS) =>
  (random: Random): Cell =>
    random.bool(0.85) ? number(random) : random.pick(others);

// ---- Profiles.

const INTEGERS: Profile = {
  steps: 32,
  cell: cellOf(integer),
  exact: true,
  magnitude: 9,
  tolerance: (_numbers, largest) => TOLERANCE * largest,
  aggregates: AGGREGATES,
  getNumbers: GET_NUMBERS,
};

// The same, with Cells and numbers of every awkward kind as well.
const ANYTHING: Profile = {
  ...INTEGERS,
  cell: cellOf(integer, [...NOT_NUMBERS, ...NEARLY_NUMBERS]),
  getNumbers: [...GET_NUMBERS, pricePerWeight],
};

const SCALES = [2 ** -1022, 2 ** -511, 1, 2 ** 511, 2 ** 1016];
const scaled = (random: Random): Profile => {
  const scale = random.pick(SCALES);
  return {
    ...INTEGERS,
    cell: cellOf((random) => integer(random) * scale),
    magnitude: 9 * scale,
    aggregates: [...BUILT_IN, RANGE, LOWEST_OVER_2, COUNT],
  };
};

// The numbers at the edges of what a Cell can hold.
const EXTREMES = [
  1e308,
  -1e308,
  Number.MAX_VALUE,
  -Number.MAX_VALUE,
  Number.MAX_SAFE_INTEGER,
  -Number.MAX_SAFE_INTEGER,
  2 ** 53,
  5e-324,
  -5e-324,
  0,
  -0,
  1,
  -1,
  3,
];
const EXTREME: Profile = {
  ...INTEGERS,
  cell: cellOf((random) => random.pick(EXTREMES)),
  exact: false,
  tolerance: (numbers) => TOLERANCE * Math.max(...numbers.map(Math.abs)),
  aggregates: [
    {aggregate: 'min', exact: 'always'},
    {aggregate: 'max', exact: 'always'},
    RANGE,
    LOWEST_OVER_2,
    COUNT,
  ],
  getNumbers: [undefined, 'price', 'weight', idLength],
};

// Numbers with fractions, whose sums are rounded.
const FLOATS: Profile = {
  ...INTEGERS,
  cell: cellOf((random) => (random.bool() ? 1 : -1) * (1 + random.next() * 63)),
  exact: false,
  tolerance: (numbers) => TOLERANCE * Math.max(...numbers.map(Math.abs)),
  aggregates: [...BUILT_IN, RANGE, LOWEST_OVER_2, COUNT],
  getNumbers: [undefined, 'price', 'weight'],
};

// ---- Formatting.

// Formats a value as it would be written in code.
const js = (value: unknown): string =>
  typeof value == 'function'
    ? value.name
    : Object.is(value, -0)
      ? '-0'
      : value != null && typeof value == 'object' && !Array.isArray(value)
        ? '{' +
          Object.entries(value)
            .map(([key, child]) => key + ': ' + js(child))
            .join(', ') +
          '}'
        : code(value);

// ---- Operations.

const call = (
  target: 'store' | 'metrics',
  method: string,
  ...args: unknown[]
): Op => ({
  code: `${target}.${method}(${args.map(js).join(', ')});`,
  run: (world) => (world[target] as any)[method](...args),
});

const transactionOf = (
  ops: Op[],
  doRollback?: boolean,
  inert = doRollback == true,
): Op => ({
  code:
    'store.transaction(() => {' +
    ops.map(({code}) => ' ' + code).join('') +
    (doRollback == null ? ' });' : ` }, () => ${doRollback});`),
  run: (world) =>
    world.store.transaction(
      () => ops.forEach((op) => op.run(world)),
      doRollback == null ? undefined : () => doRollback,
    ),
  inert,
});

const randomRow = (random: Random, {cell}: Profile): Row => {
  const row: Row = {};
  CELL_IDS.forEach((cellId) => {
    if (random.bool(0.6)) {
      row[cellId] = cell(random);
    }
  });
  return row;
};

const randomTable = (random: Random, profile: Profile, tableId: Id): Table => {
  const table: Table = {};
  random
    .shuffle(ROW_IDS[tableId])
    .slice(0, random.int(7))
    .forEach((rowId) => (table[rowId] = randomRow(random, profile)));
  return table;
};

const randomTables = (random: Random, profile: Profile): Tables => {
  const tables: Tables = {};
  TABLE_IDS.forEach((tableId) => {
    if (random.bool(0.7)) {
      tables[tableId] = randomTable(random, profile, tableId);
    }
  });
  return tables;
};

// One change to the Store.
const randomChange = (random: Random, profile: Profile): Op => {
  const tableId = random.pick(TABLE_IDS);
  const rowId = random.pick(ROW_IDS[tableId]);
  const cellId = random.pick(CELL_IDS);
  return random.weighted<() => Op>([
    [
      8,
      () =>
        call('store', 'setCell', tableId, rowId, cellId, profile.cell(random)),
    ],
    [3, () => call('store', 'delCell', tableId, rowId, cellId)],
    [
      3,
      () => call('store', 'setRow', tableId, rowId, randomRow(random, profile)),
    ],
    [
      2,
      () =>
        call(
          'store',
          'setPartialRow',
          tableId,
          rowId,
          randomRow(random, profile),
        ),
    ],
    [3, () => call('store', 'delRow', tableId, rowId)],
    [
      2,
      () =>
        call(
          'store',
          'setTable',
          tableId,
          randomTable(random, profile, tableId),
        ),
    ],
    [1, () => call('store', 'delTable', tableId)],
    [1, () => call('store', 'setTables', randomTables(random, profile))],
    [0.5, () => call('store', 'delTables')],
  ])();
};

const randomChanges = (random: Random, profile: Profile): Op[] =>
  Array.from({length: 1 + random.int(4)}, () => randomChange(random, profile));

// A transaction that commits.
const randomTransaction = (random: Random, profile: Profile): Op =>
  transactionOf(
    randomChanges(random, profile),
    random.bool(0.3) ? false : undefined,
  );

const randomInert = (random: Random, profile: Profile, {store}: World): Op => {
  const tableId = random.pick(TABLE_IDS);
  const rowId = random.pick(ROW_IDS[tableId]);
  const cellId = random.pick(CELL_IDS);
  const cell = store.getCell(tableId, rowId, cellId);
  const row = store.getRow(tableId, rowId);
  const op = random.weighted<() => Op>([
    [5, () => transactionOf(randomChanges(random, profile), true)],
    [1, () => transactionOf([])],
    [
      3,
      () =>
        transactionOf([
          call(
            'store',
            'setCell',
            tableId,
            rowId,
            cellId,
            profile.cell(random),
          ),
          cell === undefined
            ? call('store', 'delCell', tableId, rowId, cellId)
            : call('store', 'setCell', tableId, rowId, cellId, cell),
        ]),
    ],
    // This one moves the Row to the end of its Table.
    [
      3,
      () =>
        transactionOf([
          call('store', 'delRow', tableId, rowId),
          call('store', 'setRow', tableId, rowId, row),
        ]),
    ],
    [1, () => call('store', 'setRow', tableId, rowId, row)],
    [1, () => call('store', 'setTable', tableId, store.getTable(tableId))],
    [1, () => call('store', 'setTables', store.getTables())],
  ])();
  return {...op, inert: true};
};

// Sets a definition, whether or not there is one with that Id already.
const randomDefinition = (
  random: Random,
  {aggregates, getNumbers}: Profile,
  metricId = random.pick(METRIC_IDS),
): Op => {
  const tableId = random.weighted([
    [5, 'pets'],
    [3, 'species'],
    [1, 'owners'],
  ]);
  const {aggregate, shortcuts = []} = random.pick(aggregates);
  const args: DefinitionArgs = [
    aggregate,
    random.pick(getNumbers),
    ...shortcuts.map((shortcut) => (random.bool(0.6) ? shortcut : undefined)),
  ] as any;
  return definitionOf(metricId, tableId, args);
};

const definitionOf = (metricId: Id, tableId: Id, args: DefinitionArgs): Op => {
  while (args.length > 0 && args[args.length - 1] === undefined) {
    args.pop();
  }
  return {
    code:
      'metrics.setMetricDefinition(' +
      [metricId, tableId, ...args].map(js).join(', ') +
      ');',
    run: ({metrics, definitions}) => {
      metrics.setMetricDefinition(metricId, tableId, ...args);
      definitions.set(metricId, {tableId, args});
    },
  };
};

const removalOf = (metricId: Id): Op => ({
  code: `metrics.delMetricDefinition(${js(metricId)});`,
  run: ({metrics, definitions}) => {
    metrics.delMetricDefinition(metricId);
    definitions.delete(metricId);
  },
});

// Any operation at all, with more definitions being set while there are few.
const randomOp = (random: Random, profile: Profile, world: World): Op =>
  random.weighted<() => Op>([
    [10, () => randomChange(random, profile)],
    [3, () => randomTransaction(random, profile)],
    [3, () => randomInert(random, profile, world)],
    [
      world.definitions.size < 2 ? 8 : 2,
      () => randomDefinition(random, profile),
    ],
    [1, () => removalOf(random.pick(METRIC_IDS))],
  ])();

// ---- The model.

const modelNumber = (
  getNumber: DefinitionArgs[1],
  row: Row,
  rowId: Id,
): Metric => {
  if (getNumber === undefined) {
    return 1;
  }
  if (typeof getNumber == 'function') {
    return getNumber((cellId) => row[cellId], rowId);
  }
  const cell = row[getNumber];
  return typeof cell == 'number' ? cell : undefined;
};

const modelNumbers = (
  {tableId, args: [, getNumber]}: Definition,
  tables: Tables,
): number[] =>
  Object.entries(tables[tableId] ?? {})
    .map(([rowId, row]) => modelNumber(getNumber, row, rowId))
    .filter((number) => number !== undefined);

const modelMetric = (
  {args: [aggregate]}: Definition,
  numbers: number[],
): Metric => {
  if (numbers.length == 0) {
    return undefined;
  }
  const metric =
    typeof aggregate == 'function'
      ? aggregate(numbers, numbers.length)
      : aggregate == 'avg'
        ? meanOf(numbers)
        : aggregate == 'min'
          ? Math.min(...numbers)
          : aggregate == 'max'
            ? Math.max(...numbers)
            : sumOf(numbers);
  return Number.isFinite(metric) ? metric : undefined;
};

// How far the metric of a definition may be from the value expected.
const toleranceOf = (
  {exact, magnitude, tolerance}: Profile,
  {args: [aggregate, getNumber]}: Definition,
  numbers: number[] = [],
): number => {
  const choice = AGGREGATES.find((choice) => choice.aggregate === aggregate);
  return choice?.exact == 'always' ||
    (choice?.exact == 'integers' && exact && getNumber != pricePerWeight)
    ? 0
    : tolerance(
        numbers,
        getNumber === undefined
          ? 1
          : getNumber == idLength
            ? 5
            : getNumber == pricePlusWeight
              ? 2 * magnitude
              : magnitude,
      );
};

const near = (actual: Metric, expected: Metric, tolerance: number): Metric =>
  actual !== undefined &&
  expected !== undefined &&
  Math.abs(actual - expected) <= tolerance
    ? actual
    : expected;

// ---- The things under test.

const createWorld = (trace: Trace): World => {
  trace('const store = createStore();');
  trace('const metrics = createMetrics(store);');
  const store = createStore();
  const metrics = createMetrics(store);
  const world: World = {
    store,
    metrics,
    definitions: new Map(),
    calls: [],
    idsCalls: 0,
  };
  [...METRIC_IDS, null].forEach((listenedId) =>
    metrics.addMetricListener(
      listenedId,
      (calledMetrics, metricId, newMetric, oldMetric) =>
        world.calls.push([
          listenedId,
          metricId,
          newMetric,
          oldMetric,
          calledMetrics === metrics,
        ]),
    ),
  );
  metrics.addMetricIdsListener(() => world.idsCalls++);
  return world;
};

const getMetrics = (metrics: Metrics): MetricsObject =>
  Object.fromEntries(
    METRIC_IDS.map((metricId) => [metricId, metrics.getMetric(metricId)]),
  );

// Applies a sequence of operations, checking something after each one.
const fuzz =
  (getProfile: Profile | ((random: Random) => Profile), oracle: Oracle) =>
  (random: Random, trace: Trace): void => {
    const profile =
      typeof getProfile == 'function' ? getProfile(random) : getProfile;
    const world = createWorld(trace);
    for (let step = 0; step < profile.steps; step++) {
      const op = (profile.op ?? randomOp)(random, profile, world);
      const before = getMetrics(world.metrics);
      world.calls = [];
      world.idsCalls = 0;
      trace(op.code);
      op.run(world);
      oracle(world, profile, op, before);
    }
  };

// ---- Oracles.

const expectAsNew: Oracle = ({store, metrics, definitions}, profile) => {
  const fresh = createMetrics({...store});
  const actual = getMetrics(metrics);
  const expected: MetricsObject = {};
  definitions.forEach((definition, metricId) => {
    fresh.setMetricDefinition(metricId, definition.tableId, ...definition.args);
    expected[metricId] = near(
      actual[metricId],
      fresh.getMetric(metricId),
      toleranceOf(profile, definition),
    );
  });
  fresh.destroy();
  expectSame(actual, expected, 'metrics, against a new Metrics object');
};

// Every metric has the value that a naive aggregation of its Table has.
const expectAsModel: Oracle = ({store, metrics, definitions}, profile) => {
  const tables = store.getTables();
  const actual = getMetrics(metrics);
  const expected: MetricsObject = {};
  definitions.forEach((definition, metricId) => {
    const numbers = modelNumbers(definition, tables);
    expected[metricId] = near(
      actual[metricId],
      modelMetric(definition, numbers),
      toleranceOf(profile, definition, numbers),
    );
  });
  expectSame(actual, expected, 'metrics, against a naive model');
};

const expectCalls: Oracle = ({metrics, calls}, _profile, _op, before) => {
  const after = getMetrics(metrics);
  const changedIds = METRIC_IDS.filter(
    (metricId) => after[metricId] !== before[metricId],
  );
  const sorted = (rows: World['calls']): World['calls'] =>
    rows.sort((row1, row2) => (js(row1) < js(row2) ? -1 : 1));
  expectSame(
    sorted(calls),
    sorted(
      [...METRIC_IDS, null].flatMap((listenedId) =>
        changedIds
          .filter((metricId) => listenedId == null || listenedId == metricId)
          .map((metricId): World['calls'][number] => [
            listenedId,
            metricId,
            after[metricId],
            before[metricId],
            true,
          ]),
      ),
    ),
    'calls to listeners',
  );
};

const expectIds: Oracle = ({metrics, definitions}) => {
  const each: [Id, Metric][] = [];
  metrics.forEachMetric((metricId, metric) => each.push([metricId, metric]));
  const ids = [...METRIC_IDS, 'noMetric'];
  const valued = ids.filter(
    (metricId) => metrics.getMetric(metricId) !== undefined,
  );
  expectSame(
    {
      ids: [...metrics.getMetricIds()].sort(),
      tableIds: ids.map((metricId) => metrics.getTableId(metricId)),
      has: ids.filter((metricId) => metrics.hasMetric(metricId)),
      each: each.sort(),
      undefinedButValued: valued.filter(
        (metricId) => !definitions.has(metricId),
      ),
    },
    {
      ids: [...definitions.keys()].sort(),
      tableIds: ids.map((metricId) => definitions.get(metricId)?.tableId),
      has: valued,
      each: valued
        .map((metricId): [Id, Metric] => [
          metricId,
          metrics.getMetric(metricId),
        ])
        .sort(),
      undefinedButValued: [],
    },
    'the definitions',
  );
};

const expectInert: Oracle = ({metrics, calls}, _profile, op, before) => {
  if (op.inert) {
    expectSame(
      {metrics: getMetrics(metrics), calls},
      {metrics: before, calls: []},
      'metrics and calls to listeners, after an operation that changes nothing',
    );
  }
};

// ---- Tests.

// An incrementally maintained metric equals one worked out from scratch.
test('metrics match those of a new Metrics object', async () => {
  await forEachSeed(60, fuzz(ANYTHING, expectAsNew));
});

// A metric is the documented aggregate of the numbers in its Table.
test('metrics match a naive model', async () => {
  await forEachSeed(60, fuzz(INTEGERS, expectAsModel));
});

// A MetricListener is called exactly when its metric changes, with its values.
test('listeners are called once for each metric that changes', async () => {
  await forEachSeed(60, fuzz(ANYTHING, expectCalls));
});

// getMetricIds, getTableId, hasMetric and forEachMetric tell one story.
test('definitions and their values are described consistently', async () => {
  await forEachSeed(60, fuzz(ANYTHING, expectIds));
});

// A transaction that rolls back, or changes nothing, leaves no trace.
test('rolled back and empty transactions change no metric', async () => {
  await forEachSeed(
    60,
    fuzz(
      {
        ...ANYTHING,
        op: (random, profile, world) =>
          random.bool(0.5)
            ? randomInert(random, profile, world)
            : randomOp(random, profile, world),
      },
      expectInert,
    ),
  );
});

// The same holds when every number is at one extreme of the range.
test('metrics match a naive model at any scale', async () => {
  await forEachSeed(60, fuzz(scaled, expectAsModel));
});

// Minimums, maximums and counts are right for the most extreme numbers.
test('metrics of extreme numbers match a naive model', async () => {
  await forEachSeed(60, fuzz(EXTREME, expectAsModel));
});

// A sum or an average is as accurate as the numbers it now has allow.
test('metrics of fractions stay close to a naive model', async () => {
  await forEachSeed(60, fuzz(FLOATS, expectAsModel));
});
