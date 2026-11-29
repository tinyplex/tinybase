import type {Id, MergeableStore} from 'tinybase';
import {createMergeableStore} from 'tinybase';
import {test} from 'vitest';
import type {Random, Trace} from '../../common/fuzz.ts';
import {code, expectSame, forEachSeed} from '../../common/fuzz.ts';

// Seeded fuzz tests of the changes that a MergeableStore reports for each of
// its transactions, which are all that a Persister then saves, and all that a
// Synchronizer then sends, while saving automatically.
//
// Several MergeableStores make random changes and merge each other's content.
// Each has a replica that is given nothing but the changes that it reported,
// and so must always have the same content, with the same stamps and hashes.
// That includes stamps that change nothing else: those of a Cell or Value set
// to what it was already, or of the deletion of one that was never there.
//
// Merging the same content again must then change nothing, or MergeableStores
// that synchronize with each other would never stop.
//
//   FUZZ_RUNS=3000 npx vitest run --project unit \
//     test/unit/core/fuzz/mergeable-store.fuzz.test.ts

const RUNS = 60;
const STEPS = 60;
const START_TIME = Date.UTC(2026, 0, 1);

// The clocks of the stores disagree, but by less than the five minutes beyond
// which a MergeableStore refuses what another has stamped.
const STORES: readonly (readonly [storeId: Id, clockOffset: number])[] = [
  ['alice', 0],
  ['bob', 60000],
  ['carol', -90000],
];

// There are few things to set, so that many are set to what they were already.
const TABLE_IDS = ['pets', 'species'];
const ROW_IDS = ['fido', 'felix'];
const CELL_IDS = ['species', 'price'];
const VALUE_IDS = ['open', 'employees'];
const THINGS = ['dog', 1, null, ['a', 'b'], {legs: 4}];

type World = {
  readonly storeId: Id;
  readonly store: MergeableStore;
  readonly replica: MergeableStore;
};

const getWrite = (random: Random): [method: string, ...args: unknown[]] => {
  const tableId = random.pick(TABLE_IDS);
  const rowId = random.pick(ROW_IDS);
  const cellId = random.pick(CELL_IDS);
  const valueId = random.pick(VALUE_IDS);
  return random.weighted<() => [method: string, ...args: unknown[]]>([
    [8, () => ['setCell', tableId, rowId, cellId, random.pick(THINGS)]],
    [2, () => ['setRow', tableId, rowId, {[cellId]: random.pick(THINGS)}]],
    [4, () => ['delCell', tableId, rowId, cellId, true]],
    [2, () => ['delRow', tableId, rowId]],
    [1, () => ['delTable', tableId]],
    [4, () => ['setValue', valueId, random.pick(THINGS)]],
    [2, () => ['delValue', valueId]],
  ])();
};

const getEmptyChanges = () => [[{}], [{}], 1];

const fuzz = (random: Random, trace: Trace): void => {
  let now = START_TIME;

  const worlds: World[] = STORES.map(([storeId, clockOffset]) => {
    const store = createMergeableStore(storeId, () => now + clockOffset);
    const replica = createMergeableStore(
      storeId + 'Replica',
      () => now + 240000,
    );
    store.addDidFinishTransactionListener(() =>
      replica.applyMergeableChanges(store.getTransactionMergeableChanges()),
    );
    return {storeId, store, replica};
  });

  const write = ({storeId, store}: World): void => {
    const [method, ...args] = getWrite(random);
    trace(`${storeId}.${method}(${args.map(code).join(', ')});`);
    (store as any)[method](...structuredClone(args));
  };

  const merge = (into: World, from: World): void => {
    trace(
      `${into.storeId}.applyMergeableChanges(` +
        `${from.storeId}.getMergeableContent());`,
    );
    into.store.applyMergeableChanges(from.store.getMergeableContent());
  };

  for (let step = 0; step < STEPS; step++) {
    const [world, otherWorld] = random.shuffle(worlds);
    random.weighted<() => unknown>([
      [10, () => write(world)],
      [5, () => merge(world, otherWorld)],
      [
        2,
        () => {
          const rollback = random.bool();
          trace(`${world.storeId}.startTransaction();`);
          world.store.startTransaction();
          for (let count = 1 + random.int(4); count > 0; count--) {
            if (random.bool(0.3)) {
              merge(world, otherWorld);
            } else {
              write(world);
            }
          }
          trace(`${world.storeId}.finishTransaction(() => ${rollback});`);
          world.store.finishTransaction(() => rollback);
        },
      ],
      [3, () => (now += random.pick([1, 1000, 60000]))],
    ])();

    worlds.forEach(({storeId, store, replica}) =>
      expectSame(
        replica.getMergeableContent(),
        store.getMergeableContent(),
        `content, stamps and hashes of ${storeId}, and of its changes`,
      ),
    );

    let changes: unknown = getEmptyChanges();
    const listenerId = world.store.addDidFinishTransactionListener(
      () => (changes = world.store.getTransactionMergeableChanges()),
    );
    world.store.applyMergeableChanges(world.store.getMergeableContent());
    world.store.delListener(listenerId);
    expectSame(changes, getEmptyChanges(), `${world.storeId} merging itself`);
  }
};

test('the changes of every transaction make up the content', async () => {
  await forEachSeed(RUNS, fuzz);
});
