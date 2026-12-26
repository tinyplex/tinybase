import {beforeAll, beforeEach, describe, expect, test} from 'vitest';

/* eslint-disable @typescript-eslint/ban-ts-comment */
import type {
  MergeableChanges,
  MergeableContent,
  MergeableStore,
} from 'tinybase';
import {createMergeableStore, createMiddleware} from 'tinybase';
import {
  getTimeFunctions,
  nullStamped,
  stamped,
  time,
} from '../../common/mergeable.ts';

const [reset, getNow, pause] = getTimeFunctions();

const permute = (arr: any[]): any[] => {
  if (arr.length == 1) {
    return [arr[0]];
  }
  const permutations: any[] = [];
  arr.forEach((item, i) =>
    permute([...arr.slice(0, i), ...arr.slice(i + 1)]).forEach((other) =>
      permutations.push([item, other].flat()),
    ),
  );
  return permutations;
};

beforeEach(() => {
  reset();
});

test('isMergeable', () => {
  const store = createMergeableStore();
  expect(store.isMergeable()).toEqual(true);
});

test('merges object and array cells', () => {
  const store1 = createMergeableStore('s1', getNow);
  store1.setCell('t1', 'r1', 'c1', {k1: 'v'});
  pause(1);
  const store2 = createMergeableStore('s2', getNow);
  store2.setCell('t1', 'r1', 'c2', [1, 2, 3]);
  store1.merge(store2);
  expect(store1.getContent()).toEqual([
    {t1: {r1: {c1: {k1: 'v'}, c2: [1, 2, 3]}}},
    {},
  ]);
  expect(store2.getContent()).toEqual([
    {t1: {r1: {c1: {k1: 'v'}, c2: [1, 2, 3]}}},
    {},
  ]);
});

test('Protocol basics', () => {
  const store1 = createMergeableStore('s1', getNow).setContent([
    {t1: {r1: {c1: 1}}},
    {},
  ]);
  const store2 = createMergeableStore('s2', getNow).setContent([
    {t1: {r1: {c2: 2}, r2: {c2: 2}}, t2: {r2: {c2: 2}}},
    {},
  ]);
  expect(store1.getMergeableContent()).toMatchSnapshot();
  expect(store2.getMergeableContent()).toMatchSnapshot();

  expect(store1.getMergeableContentHashes()).toEqual([1771939739, 0]);
  expect(store2.getMergeableContentHashes()).toEqual([1389102422, 0]);

  expect(store1.getMergeableTableHashes()).toEqual({t1: 1072852846});
  expect(store2.getMergeableTableHashes()).toEqual({
    t1: 185085751,
    t2: 433370072,
  });

  expect(store1.getMergeableTableDiff({t1: 185085751, t2: 433370072})).toEqual([
    [{}],
    {t1: 1072852846},
  ]);
  expect(store2.getMergeableTableDiff({t1: 1072852846})).toEqual([
    [{t2: [{r2: [{c2: [2, 'Nn1JUF----14JQFF']}]}]}],
    {t1: 185085751},
  ]);

  expect(store1.getMergeableRowHashes({t1: 185085751})).toEqual({
    t1: {r1: 550994372},
  });
  expect(store2.getMergeableRowHashes({t1: 1072852846})).toEqual({
    t1: {r1: 3956621994, r2: 1493348312},
  });
  expect(store2.getMergeableRowHashes({t1: 185085751})).toEqual({});

  expect(
    store1.getMergeableRowDiff({t1: {r1: 3956621994, r2: 1493348312}}),
  ).toEqual([[{}], {t1: {r1: 550994372}}]);
  expect(store2.getMergeableRowDiff({t1: {r1: 550994372}})).toEqual([
    [{t1: [{r2: [{c2: [2, 'Nn1JUF----04JQFF']}]}]}],
    {t1: {r1: 3956621994}},
  ]);

  expect(store1.getMergeableCellHashes({t1: {r1: 3956621994}})).toEqual({
    t1: {r1: {c1: 1003668370}},
  });
  expect(store2.getMergeableCellHashes({t1: {r1: 550994372}})).toEqual({
    t1: {r1: {c2: 3611282601}},
  });
  expect(store2.getMergeableCellHashes({t1: {r1: 3956621994}})).toEqual({});

  expect(store1.getMergeableCellDiff({t1: {r1: {c2: 3611282601}}})).toEqual([
    {t1: [{r1: [{c1: [1, 'Nn1JUF-----7JQY8']}]}]},
  ]);
  expect(
    store2.getMergeableCellDiff({
      t1: {r1: {c1: 1003668370}},
    }),
  ).toEqual([{t1: [{r1: [{c2: [2, 'Nn1JUF-----4JQFF']}]}]}]);
});

test('Create, with uniqueId', () => {
  const store = createMergeableStore('s1', getNow);
  expect(store.getJson()).toEqual(JSON.stringify([{}, {}]));
  store.setCell('t1', 'r1', 'c1', 1).setValue('v1', 1);
  expect(store.getMergeableContent()).toEqual([
    [
      {
        t1: [
          {r1: [{c1: [1, 'Nn1JUF-----7JQY8', 1003668370]}, '', 550994372]},
          '',
          1072852846,
        ],
      },
      '',
      1771939739,
    ],
    [{v1: [1, 'Nn1JUF----07JQY8', 1130939691]}, '', 3877632732],
  ]);
});

test('Create, no uniqueId', () => {
  const store = createMergeableStore(undefined, getNow);
  expect(store.getJson()).toEqual(JSON.stringify([{}, {}]));
  store.setCell('t1', 'r1', 'c1', 1);
  const hlc = store.getMergeableContent()[0][0].t1[0].r1[0].c1[1];
  expect(hlc.substring(0, 11)).toEqual('Nn1JUF-----');
  expect(hlc.substring(11, 16)).not.toEqual('7JQY8');
});

describe('Fluency of inherited methods', () => {
  let store: MergeableStore;
  beforeEach(() => {
    store = createMergeableStore('s1', getNow);
  });
  test('Setters', () => {
    expect(store.setContent([{}, {}])).toEqual(store);
    expect(store.setTables({})).toEqual(store);
    expect(store.setTable('t1', {})).toEqual(store);
    expect(store.setRow('t1', 'r1', {})).toEqual(store);
    expect(store.setPartialRow('t1', 'r1', {})).toEqual(store);
    expect(store.setCell('t1', 'r1', 'c1', 1)).toEqual(store);
    expect(store.setValues({})).toEqual(store);
    expect(store.setPartialValues({})).toEqual(store);
    expect(store.setValue('v1', 1)).toEqual(store);
    expect(store.applyChanges([{}, {}, 1])).toEqual(store);
    expect(store.setTablesJson('{}')).toEqual(store);
    expect(store.setValuesJson('{}')).toEqual(store);
    expect(store.setJson('[{}, {}]')).toEqual(store);
    expect(store.setTablesSchema({})).toEqual(store);
    expect(store.setValuesSchema({})).toEqual(store);
    expect(store.setSchema({}, {})).toEqual(store);
  });
  test('Deleters', () => {
    expect(store.delTables()).toEqual(store);
    expect(store.delTable('t1')).toEqual(store);
    expect(store.delRow('t1', 'r1')).toEqual(store);
    expect(store.delCell('t1', 'r1', 'c1')).toEqual(store);
    expect(store.delValues()).toEqual(store);
    expect(store.delValue('v1')).toEqual(store);
    expect(store.delTablesSchema()).toEqual(store);
    expect(store.delValuesSchema()).toEqual(store);
    expect(store.delSchema()).toEqual(store);
    expect(store.delListener('0')).toEqual(store);
  });
  test('Other', () => {
    expect(store.callListener('0')).toEqual(store);
    expect(store.startTransaction()).toEqual(store);
    expect(store.finishTransaction()).toEqual(store);
  });
});

describe('getMergeableContent', () => {
  let store: MergeableStore;

  beforeEach(() => {
    store = createMergeableStore('s1', getNow);
  });

  test('Initialize', () => {
    expect(store.getMergeableContent()).toMatchSnapshot();
  });

  test('Set together', () => {
    store.setContent([
      {t1: {r1: {c1: 0, c2: 1}, r2: {c1: 2}}, t2: {r1: {c1: 3}}},
      {v1: 4, v2: 5},
    ]);
    expect(store.getMergeableContent()).toMatchSnapshot();
  });

  test('Set in sequence', () => {
    store
      .setCell('t1', 'r1', 'c1', 0)
      .setCell('t1', 'r1', 'c2', 1)
      .setCell('t1', 'r2', 'c1', 2)
      .setCell('t2', 'r1', 'c1', 3)
      .setValue('v1', 4)
      .setValue('v2', 5);
    expect(store.getMergeableContent()).toMatchSnapshot();
  });

  test('Mutate', () => {
    store
      .setContent([
        {t1: {r1: {c1: 0, c2: 1}, r2: {c1: 2}}, t2: {r1: {c1: 3}}},
        {v1: 4, v2: 5},
      ])
      .setCell('t1', 'r1', 'c1', 1)
      .delCell('t1', 'r1', 'c2')
      .delRow('t1', 'r2')
      .delTable('t2')
      .setValue('v1', 5)
      .delValue('v2');
    expect(store.getMergeableContent()).toMatchSnapshot();
  });

  test('Empty transaction', () => {
    store.startTransaction().finishTransaction();
    expect(store.getMergeableContent()).toMatchSnapshot();
  });

  test('Rollback restores mergeable stamps', () => {
    store.setContent([{t1: {r1: {c1: 1}}}, {v1: 1}]);
    const content = store.getMergeableContent();
    const error = new Error('transaction error');

    expect(() =>
      store.transaction(() => {
        store.delCell('t1', 'r1', 'c1').setValue('v1', 2);
        throw error;
      }),
    ).toThrow(error);
    expect(store.getMergeableContent()).toEqual(content);

    store.transaction(
      () => store.setCell('t1', 'r1', 'c1', 2).delValue('v1'),
      () => true,
    );
    expect(store.getMergeableContent()).toEqual(content);
  });

  test('Rollback finalizes mergeable changes before did listeners', () => {
    let changesDuringDid: any;
    store.addDidFinishTransactionListener(
      () => (changesDuringDid = store.getTransactionMergeableChanges()),
    );

    store.transaction(
      () => store.setCell('t1', 'r1', 'c1', 1),
      () => true,
    );

    expect(changesDuringDid).toEqual(store.getTransactionMergeableChanges());
  });

  test('Immutability', () => {
    store.setContent([
      {t1: {r1: {c1: 0, c2: 1}, r2: {c1: 2}}, t2: {r1: {c1: 3}}},
      {v1: 4, v2: 5},
    ]);
    const mergeableContent = store.getMergeableContent();

    let was;

    was = store.getMergeableContent()[0][1];
    mergeableContent[0][1] = time(0, 1, 's1');
    expect(store.getMergeableContent()[0][1]).toEqual(was);

    was = mergeableContent[0][0].t1[1];
    mergeableContent[0][0].t1[1] = time(0, 1, 's1');
    expect(store.getMergeableContent()[0][0].t1[1]).toEqual(was);

    was = store.getMergeableContent()[0][0].t1[0].r1[1];
    mergeableContent[0][0].t1[0].r1[1] = time(0, 1, 's1');
    expect(store.getMergeableContent()[0][0].t1[0].r1[1]).toEqual(was);

    was = store.getMergeableContent()[0][0].t1[0].r1[0].c1[1];
    mergeableContent[0][0].t1[0].r1[0].c1[1] = time(0, 1, 's1');
    expect(store.getMergeableContent()[0][0].t1[0].r1[0].c1[1]).toEqual(was);

    was = store.getMergeableContent()[1][0].v1[1];
    mergeableContent[1][0].v1[1] = time(0, 1, 's1');
    expect(store.getMergeableContent()[1][0].v1[1]).toEqual(was);
  });
});

describe('Deltas & Hashes', () => {
  let store1: MergeableStore;
  let store2: MergeableStore;

  beforeEach(() => {
    store1 = createMergeableStore('s1', getNow);
    store2 = createMergeableStore('s2', getNow);
  });

  describe('getMergeableContentHashes', () => {
    test('Empty', () => {
      expect(store1.getMergeableContentHashes()).toMatchSnapshot();
    });

    test('Non-empty', () => {
      store1.setContent([
        {t1: {r1: {c1: 1, c2: 2}, r2: {c2: 2}}, t2: {r2: {c2: 2}}},
        {v1: 1, v2: 2},
      ]);
      expect(store1.getMergeableContentHashes()).toMatchSnapshot();
    });
  });

  describe('getMergeableTableHashes', () => {
    test('Empty', () => {
      expect(store1.getMergeableTableHashes()).toMatchSnapshot();
    });

    test('Non-empty', () => {
      store1.setTables({
        t1: {r1: {c1: 1, c2: 2}, r2: {c2: 2}},
        t2: {r2: {c2: 2}},
      });
      expect(store1.getMergeableTableHashes()).toMatchSnapshot();
    });
  });

  describe('getMergeableRowHashes', () => {
    test('Empty', () => {
      expect(store1.getMergeableRowHashes({t1: 0})).toMatchSnapshot();
    });

    test('Non-empty', () => {
      store1.setTables({
        t1: {r1: {c1: 1, c2: 2}, r2: {c2: 2}},
        t2: {r2: {c2: 2}},
      });
      expect(store1.getMergeableRowHashes({t1: 0})).toMatchSnapshot();
    });
  });

  describe('getMergeableCellHashes', () => {
    test('Empty', () => {
      expect(store1.getMergeableCellHashes({t1: {r1: 0}})).toMatchSnapshot();
    });

    test('Non-empty', () => {
      store1.setTables({
        t1: {r1: {c1: 1, c2: 2}, r2: {c2: 2}},
        t2: {r2: {c2: 2}},
      });
      expect(store1.getMergeableCellHashes({t1: {r1: 0}})).toMatchSnapshot();
    });
  });

  describe('getMergeableValueHashes', () => {
    test('Empty', () => {
      expect(store1.getMergeableValueHashes()).toMatchSnapshot();
    });

    test('Non-empty', () => {
      store1.setValues({v1: 1, v2: 2});
      expect(store1.getMergeableValueHashes()).toMatchSnapshot();
    });
  });

  const expectDeltas = () => {
    expect(
      store1.getMergeableTableDiff(store2.getMergeableTableHashes()),
    ).toMatchSnapshot('getMergeableTableDiff');
    expect(
      store1.getMergeableRowDiff(store2.getMergeableRowHashes({t1: 0})),
    ).toMatchSnapshot('getMergeableRowDiff t1');
    expect(
      store1.getMergeableRowDiff(store2.getMergeableRowHashes({t2: 0})),
    ).toMatchSnapshot('getMergeableRowDiff t2');
    expect(
      store1.getMergeableCellDiff(store2.getMergeableCellHashes({t1: {r1: 0}})),
    ).toMatchSnapshot('getMergeableCellDiff t1 r1');
    expect(
      store1.getMergeableCellDiff(store2.getMergeableCellHashes({t1: {r1: 0}})),
    ).toMatchSnapshot('getMergeableCellDiff t1 r2');
    expect(
      store1.getMergeableValueDiff(store2.getMergeableValueHashes()),
    ).toMatchSnapshot('getMergeableValueDiff');
  };

  describe('Deltas', () => {
    test('Both empty', () => {
      expectDeltas();
    });

    test('Both match', () => {
      store1.setContent([
        {t1: {r1: {c1: 1, c2: 2}, r2: {c2: 2}}, t2: {r2: {c2: 2}}},
        {v1: 2, v2: 2},
      ]);
      store2.merge(store1);
      expectDeltas();
    });

    describe('No match', () => {
      test('store1 empty', () => {
        store2.setContent([
          {t1: {r1: {c1: 1, c2: 2}, r2: {c2: 2}}, t2: {r2: {c2: 2}}},
          {v1: 1, v2: 2},
        ]);
        expectDeltas();
      });

      test('store2 empty', () => {
        store1.setContent([
          {t1: {r1: {c1: 1, c2: 2}, r2: {c2: 2}}, t2: {r2: {c2: 2}}},
          {v1: 1, v2: 2},
        ]);
        expectDeltas();
      });

      test('store1 missing tables', () => {
        store2.setTables({
          t1: {r1: {c1: 1, c2: 2}, r2: {c2: 2}},
          t2: {r2: {c2: 2}},
        });
        expectDeltas();
      });

      test('store2 missing tables', () => {
        store1.setTables({
          t1: {r1: {c1: 1, c2: 2}, r2: {c2: 2}},
          t2: {r2: {c2: 2}},
        });
        expectDeltas();
      });

      test('different tables', () => {
        store1.setTable('t1', {r1: {c1: 1, c2: 2}, r2: {c2: 2}});
        store2.setTable('t2', {r2: {c2: 2}});
        expectDeltas();
      });

      test('store1 missing table', () => {
        store2.setTables({t1: {r1: {c1: 1, c2: 2}, r2: {c2: 2}}});
        store1.merge(store2);
        store2.setTable('t2', {r2: {c2: 2}});
        expectDeltas();
      });

      test('store2 missing table', () => {
        store1.setTables({t1: {r1: {c1: 1, c2: 2}, r2: {c2: 2}}});
        store2.merge(store1);
        store1.setTable('t2', {r2: {c2: 2}});
        expectDeltas();
      });

      test('different table', () => {
        store1.setRow('t1', 'r1', {c1: 1, c2: 2});
        store2.setRow('t1', 'r2', {c2: 2});
        expectDeltas();
      });

      test('store1 missing row', () => {
        store2.setTable('t1', {r1: {c1: 1, c2: 2}});
        store1.merge(store2);
        store2.setRow('t1', 'r2', {c2: 2});
        expectDeltas();
      });

      test('store2 missing row', () => {
        store1.setTable('t1', {r1: {c1: 1, c2: 2}});
        store2.merge(store1);
        store1.setRow('t1', 'r2', {c2: 2});
        expectDeltas();
      });

      test('different row', () => {
        store1.setCell('t1', 'r1', 'c1', 1);
        store2.setCell('t1', 'r1', 'c2', 2);
        expectDeltas();
      });

      test('store1 missing cell', () => {
        store1.setRow('t1', 'r1', {c1: 1});
        store1.merge(store2);
        store2.setCell('t1', 'r1', 'c2', 2);
        expectDeltas();
      });

      test('store2 missing cell', () => {
        store2.setRow('t1', 'r1', {c1: 1});
        store2.merge(store1);
        store1.setCell('t1', 'r1', 'c2', 2);
        expectDeltas();
      });

      test('different cell', () => {
        store1.setCell('t1', 'r1', 'c1', 1);
        store2.setCell('t1', 'r1', 'c1', 2);
        expectDeltas();
      });

      test('store1 missing values', () => {
        store2.setValues({v1: 1, v2: 2});
        expectDeltas();
      });

      test('store2 missing values', () => {
        store1.setValues({v1: 1, v2: 2});
        expectDeltas();
      });

      test('different values', () => {
        store1.setValue('v1', 1);
        store2.setValue('v2', 2);
        expectDeltas();
      });

      test('store1 missing value', () => {
        store2.setValues({v1: 1});
        store1.merge(store2);
        store2.setValue('v2', 2);
        expectDeltas();
      });

      test('store2 missing value', () => {
        store1.setValues({v1: 1});
        store2.merge(store1);
        store1.setValue('v2', 2);
        expectDeltas();
      });

      test('different value', () => {
        store1.setValue('v1', 1);
        store2.setValue('v1', 2);
        expectDeltas();
      });
    });
  });
});

describe('getTransactionMergeableChanges', () => {
  let store: MergeableStore;

  beforeEach(() => {
    store = createMergeableStore('s1', getNow);
  });

  test('Outside transaction', () => {
    expect(store.getTransactionMergeableChanges()).toMatchSnapshot();
  });

  test('Inside noop transaction', () => {
    store.startTransaction();
    expect(store.getTransactionMergeableChanges()).toMatchSnapshot();
    store.finishTransaction();
  });

  test('Inside net noop transaction', () => {
    store.startTransaction();
    store.setCell('t1', 'r1', 'c1', 1).setValue('v1', 1);
    expect(store.getTransactionMergeableChanges()).toMatchSnapshot();
    store.delCell('t1', 'r1', 'c1').delValue('v1');
    expect(store.getTransactionMergeableChanges()).toMatchSnapshot();
    store.finishTransaction();
    expect(store.getTransactionMergeableChanges()).toMatchSnapshot();
  });

  test('After net noop transaction', () => {
    store.addDidFinishTransactionListener(() => {
      expect(store.getTransactionMergeableChanges()).toMatchSnapshot();
    });
    store.startTransaction();
    store.setCell('t1', 'r1', 'c1', 1).setValue('v1', 1);
    store.delCell('t1', 'r1', 'c1').delValue('v1');
    store.finishTransaction();
    expect(store.getTransactionMergeableChanges()).toMatchSnapshot();
  });

  test('After transaction', () => {
    store.addDidFinishTransactionListener(() => {
      expect(store.getTransactionMergeableChanges()).toMatchSnapshot();
    });
    store.startTransaction();
    store.setCell('t1', 'r1', 'c1', 1).setValue('v1', 1);
    store.finishTransaction();
    expect(store.getTransactionMergeableChanges()).toMatchSnapshot();
  });

  test('During and after transaction', () => {
    store.addDidFinishTransactionListener(() => {
      expect(store.getTransactionMergeableChanges()).toMatchSnapshot();
    });
    store.startTransaction();
    store.setCell('t1', 'r1', 'c1', 1).setValue('v1', 1);
    expect(store.getTransactionMergeableChanges()).toMatchSnapshot();
    store.finishTransaction();
    expect(store.getTransactionMergeableChanges()).toMatchSnapshot();
  });

  test('After multiple transactions', () => {
    store.addDidFinishTransactionListener(() => {
      expect(store.getTransactionMergeableChanges()).toMatchSnapshot();
      expect(store.getMergeableContent()).toMatchSnapshot();
    });
    store.setCell('t0', 'r0', 'c0', 0);
    store.setCell('t1', 'r1', 'c1', 1);
    store.setValue('v0', 0);
    store.setValue('v1', 1);
    expect(store.getTransactionMergeableChanges()).toMatchSnapshot();
  });

  test('With hashes', () => {
    store.setCell('t1', 'r1', 'c1', 1).setValue('v1', 1);
    expect(store.getTransactionMergeableChanges(true)).toMatchSnapshot();
  });
});

describe('applyMergeableChanges/setMergeableContent', () => {
  let store: MergeableStore;

  beforeEach(() => {
    store = createMergeableStore('s1', getNow);
  });

  test('apply into empty store', () => {
    store.applyMergeableChanges([
      stamped(0, 0, {
        t1: stamped(0, 0, {r1: stamped(0, 0, {c1: stamped(0, 0, 1)})}),
      }),
      stamped(0, 0, {v1: stamped(0, 0, 1)}),
    ] as MergeableContent);
    expect(store.getContent()).toEqual([{t1: {r1: {c1: 1}}}, {v1: 1}]);
    expect(store.getMergeableContent()).toMatchSnapshot();
  });

  test('hashes objects and arrays alike, however they arrive', () => {
    const store1 = createMergeableStore('s1', getNow)
      .setCell('t1', 'r1', 'c1', ['a', {b: 1}])
      .setCell('t1', 'r1', 'c2', {a: [1]})
      .setValue('v1', ['a', {b: 1}])
      .setValue('v2', {a: [1]});
    const content = store1.getMergeableContent();
    const hashes = store1.getMergeableContentHashes();

    const store2 = createMergeableStore('s2', getNow);
    store2.applyMergeableChanges(content);
    const store3 = createMergeableStore('s3', getNow);
    store3.merge(store1);
    const store4 = createMergeableStore('s4', getNow);
    store4.setMergeableContent(content);
    const store5 = createMergeableStore('s5', getNow);
    store5.applyMergeableChanges(store4.getMergeableContent());

    [store2, store3, store4, store5].forEach((store) => {
      expect(store.getContent()).toEqual(store1.getContent());
      expect(store.getMergeableContent()).toEqual(content);
      expect(store.getMergeableContentHashes()).toEqual(hashes);
    });
    expect(store1.getMergeableContent()).toEqual(content);
  });

  test('restores raw change listening after apply error', () => {
    const error = new Error('listener error');
    const listenerId = store.addValueListener('v1', () => {
      throw error;
    });
    expect(() =>
      store.applyMergeableChanges([
        stamped(0, 0, {}),
        stamped(0, 0, {v1: stamped(0, 0, 1)}),
      ] as MergeableContent),
    ).toThrow(error);
    store.delListener(listenerId).setValue('v2', 2);
    expect(store.getMergeableContent()[1][0].v2[0]).toEqual(2);
  });

  test('rolls back mergeable stamps after apply error', () => {
    store.setValue('v0', 0);
    const content = store.getMergeableContent();
    const error = new Error('listener error');
    const listenerId = store.addValueListener(
      'v1',
      () => {
        throw error;
      },
      true,
    );
    expect(() =>
      store.applyMergeableChanges([
        stamped(0, 0, {}),
        stamped(0, 0, {v1: stamped(0, 0, 1)}),
      ] as MergeableContent),
    ).toThrow(error);
    expect(store.getMergeableContent()).toEqual(content);
    store.delListener(listenerId).setValue('v2', 2);
    expect(store.getMergeableContent()[1][0].v2[0]).toEqual(2);
  });

  test('apply with missing cell hlc', () => {
    store.applyMergeableChanges([
      // @ts-ignore
      stamped(0, 0, {t1: stamped(0, 0, {r1: stamped(0, 0, {c1: [1]})})}),
      // @ts-ignore
      stamped(0, 0, {v1: [1]}),
    ] as MergeableContent);
    expect(store.getContent()).toEqual([{t1: {r1: {c1: 1}}}, {v1: 1}]);
  });

  test('apply over existing content', () => {
    store.setContent([{t1: {r1: {c0: 0}}}, {v0: 0}]);
    store.applyMergeableChanges([
      stamped(0, 1, {
        t1: stamped(0, 1, {r1: stamped(0, 1, {c1: stamped(0, 1, 1)})}),
      }),
      stamped(0, 1, {v1: stamped(0, 1, 1)}),
    ] as MergeableContent);
    expect(store.getContent()).toEqual([
      {t1: {r1: {c0: 0, c1: 1}}},
      {v0: 0, v1: 1},
    ]);
    expect(store.getMergeableContent()).toMatchSnapshot();
  });

  test('reject invalid and overly future hlcs', () => {
    store.setCell('t1', 'r1', 'c1', 1);
    const content = store.getMergeableContent();

    store.applyMergeableChanges([
      [{t1: [{r1: [{c1: [2, '~~~~~~~~~~~~~~~~']}]}]}],
      [{}],
      1,
    ] as MergeableChanges);
    store.applyMergeableChanges([
      [{t1: [{r1: [{c1: [3, time(300001, 0, 's2')]}]}]}],
      [{}],
      1,
    ] as MergeableChanges);

    expect(store.getCell('t1', 'r1', 'c1')).toEqual(1);
    expect(store.getMergeableContent()).toEqual(content);
  });

  test('apply what is in time, and leave what is too far ahead', () => {
    store.applyMergeableChanges([
      [
        {
          t1: [
            {
              r1: [
                {
                  c1: [1, time(1, 0, 's2')],
                  c2: [2, time(300001, 0, 's2')],
                },
              ],
              r2: [{c1: [3, time(300001, 0, 's2')]}],
            },
          ],
        },
      ],
      [{v1: [1, time(1, 0, 's2')], v2: [2, time(300001, 0, 's2')]}],
      1,
    ] as MergeableChanges);
    expect(store.getContent()).toEqual([{t1: {r1: {c1: 1}}}, {v1: 1}]);

    store.applyMergeableChanges([
      [
        {
          t1: [
            {r3: [{c1: [3, time(2, 0, 's2')], c2: [4]}, time(300001, 0, 's2')]},
            time(300001, 0, 's2'),
          ],
        },
      ],
      [{}],
      1,
    ] as MergeableChanges);
    expect(store.getTables()).toEqual({
      t1: {r1: {c1: 1}, r3: {c1: 3, c2: 4}},
    });
  });

  test('take a clock skew to allow', () => {
    const changes = [
      [{t1: [{r1: [{c1: [1, time(3600000, 0, 's2')]}]}]}],
      [{v1: [1, time(3600001, 0, 's2')]}],
      1,
    ] as MergeableChanges;
    expect(
      createMergeableStore('s1', getNow, 3600)
        .applyMergeableChanges(changes)
        .getContent(),
    ).toEqual([{t1: {r1: {c1: 1}}}, {}]);
    expect(
      createMergeableStore('s1', getNow, Infinity)
        .applyMergeableChanges(changes)
        .getContent(),
    ).toEqual([{t1: {r1: {c1: 1}}}, {v1: 1}]);
    expect(
      createMergeableStore('s1', getNow, 3600)
        .setMergeableContent(
          createMergeableStore('s2', () => getNow() + 3600001)
            .setCell('t1', 'r1', 'c1', 1)
            .getMergeableContent(),
        )
        .getContent(),
    ).toEqual([{}, {}]);
  });

  test('reject reserved strings before changing mergeable state', () => {
    store.setCell('t1', 'r1', 'c1', 1).setValue('v1', 1);
    const content = store.getMergeableContent();

    ['\uFFFD{}', '\uFFFC'].forEach((reserved, index) =>
      store.applyMergeableChanges([
        [
          {
            t1: [
              {
                r1: [{c1: [reserved, time(index + 1, 0, 's2')]}],
              },
            ],
          },
        ],
        [{v1: [reserved, time(index + 1, 0, 's2')]}],
        1,
      ] as MergeableChanges),
    );

    expect(store.getContent()).toEqual([{t1: {r1: {c1: 1}}}, {v1: 1}]);
    expect(store.getMergeableContent()).toEqual(content);
  });

  test('carries a remote maximum counter into a local write', () => {
    const remoteChanges: MergeableChanges = [
      [
        {
          t1: [{r1: [{c1: [1, time(0, 2 ** 24 - 1, 's2')]}]}],
        },
      ],
      [{}],
      1,
    ];
    store.applyMergeableChanges(remoteChanges);
    store.setCell('t1', 'r1', 'c1', 2);
    store.applyMergeableChanges(remoteChanges);

    const cellStamp = store.getMergeableContent()[0][0].t1[0].r1[0].c1;
    expect(store.getCell('t1', 'r1', 'c1')).toEqual(2);
    expect(cellStamp[0]).toEqual(2);
    expect(cellStamp[1]).toEqual(time(1, 0));
  });

  test('does not diverge when the hlc range is exhausted', () => {
    const maxHlc = 'zzzzzzzzzzzzzzzz';
    const maxTime = 2 ** 42 - 1;
    const cellStore = createMergeableStore('s1', () => maxTime);
    const valueStore = createMergeableStore('s1', () => maxTime);

    cellStore.applyMergeableChanges([
      [{t1: [{r1: [{c1: [1, maxHlc]}]}]}],
      [{}],
      1,
    ] as MergeableChanges);
    valueStore.applyMergeableChanges([
      [{}],
      [{v1: [1, maxHlc]}],
      1,
    ] as MergeableChanges);

    expect(() => cellStore.setCell('t1', 'r1', 'c1', 2)).toThrowError(
      'tinybase:13',
    );
    expect(() => valueStore.setValue('v1', 2)).toThrowError('tinybase:13');
    expect(cellStore.getCell('t1', 'r1', 'c1')).toEqual(1);
    expect(valueStore.getValue('v1')).toEqual(1);
    expect(cellStore.getMergeableContent()[0][0].t1[0].r1[0].c1[0]).toEqual(1);
    expect(valueStore.getMergeableContent()[1][0].v1[0]).toEqual(1);
  });

  test('set into empty store', () => {
    store.setMergeableContent([
      [
        {
          t1: [
            {
              r1: [{c1: [1, 'Nn1JUF-----7JQY8', 1003668370]}, '', 1279994494],
            },
            '',
            1293085726,
          ],
        },
        '',
        4033596827,
      ],
      [{v1: [1, 'Nn1JUF-----7JQY8', 1003668370]}, '', 2304392760],
    ] as MergeableContent);
    expect(store.getContent()).toEqual([{t1: {r1: {c1: 1}}}, {v1: 1}]);
    expect(store.getMergeableContent()).toMatchSnapshot();
  });

  test('set default', () => {
    store.setDefaultContent([{t0: {r0: {c0: 0}}}, {v0: 0}]);
    expect(store.getContent()).toEqual([{t0: {r0: {c0: 0}}}, {v0: 0}]);
    expect(store.getMergeableContent()).toMatchSnapshot();
  });

  test('restores defaulting state after error', () => {
    const error = new Error('middleware error');
    createMiddleware(store).addWillSetContentCallback(() => {
      throw error;
    });
    expect(() => store.setDefaultContent([{}, {v0: 0}])).toThrow(error);
    store.setValue('v1', 1);
    expect(store.getMergeableContent()[1][0].v1[1]).not.toEqual('');
  });

  test('set tables schema default', () => {
    store.setTablesSchema({t0: {c0: {type: 'number', default: 0}}});
    expect(store.getContent()).toEqual([{}, {}]);
    store.setRow('t0', 'r0', {});
    expect(store.getContent()).toEqual([{t0: {r0: {c0: 0}}}, {}]);
    expect(store.getMergeableContent()[0][0].t0[0].r0[0].c0[1]).toEqual('');
    store.setCell('t0', 'r0', 'c0', 1);
    const writtenHlc = store.getMergeableContent()[0][0].t0[0].r0[0].c0[1];
    expect(writtenHlc).not.toEqual('');
    store.setRow('t0', 'r0', {});
    expect(store.getContent()).toEqual([{t0: {r0: {c0: 0}}}, {}]);
    expect(store.getMergeableContent()[0][0].t0[0].r0[0].c0[1]).not.toEqual('');
    expect(store.getMergeableContent()[0][0].t0[0].r0[0].c0[1]).not.toEqual(
      writtenHlc,
    );
  });

  test('set values schema default', () => {
    store.setValuesSchema({v0: {type: 'number', default: 0}});
    expect(store.getContent()).toEqual([{}, {v0: 0}]);
    expect(store.getMergeableContent()[1][0].v0[1]).toEqual('');
    store.setValue('v0', 1);
    const writtenHlc = store.getMergeableContent()[1][0].v0[1];
    expect(writtenHlc).not.toEqual('');
    store.setValues({});
    expect(store.getContent()).toEqual([{}, {v0: 0}]);
    expect(store.getMergeableContent()[1][0].v0[1]).not.toEqual('');
    expect(store.getMergeableContent()[1][0].v0[1]).not.toEqual(writtenHlc);
  });

  test('set over existing content', () => {
    store.setContent([{t1: {r1: {c0: 0}}}, {v0: 0}]);
    store.setMergeableContent([
      [
        {
          t1: [
            {
              r1: [{c1: [1, 'Nn1JUF----07JQY8', 3207404266]}, '', 1254797189],
            },
            '',
            423436526,
          ],
        },
        '',
        639574078,
      ],
      [{v1: [1, 'Nn1JUF----07JQY8', 3207404266]}, '', 2404136035],
    ] as MergeableContent);
    expect(store.getContent()).toEqual([{t1: {r1: {c1: 1}}}, {v1: 1}]);
    expect(store.getMergeableContent()).toMatchSnapshot();
    store.setCell('t1', 'r1', 'c2', 2);
    expect(store.getContent()).toEqual([{t1: {r1: {c1: 1, c2: 2}}}, {v1: 1}]);
    expect(store.getMergeableContent()).toMatchSnapshot();
  });

  test('set with wrong hashes', () => {
    store.setMergeableContent([
      [
        {
          t1: [{r1: [{c1: [1, 'Nn1JUF----07JQY8', 1]}, '', 2]}, '', 3],
        },
        '',
        4,
      ],
      [{v1: [1, 'Nn1JUF----07JQY8', 5]}, '', 6],
    ] as MergeableContent);
    expect(store.getContent()).toEqual([{t1: {r1: {c1: 1}}}, {v1: 1}]);
    expect(store.getMergeableContent()).toMatchSnapshot();
  });

  test('rejects changes atomically without modifying them', () => {
    store.setContent([{t0: {r0: {c0: 0}}}, {v0: 0}]);
    const content = store.getMergeableContent();
    const changes = [
      stamped(1, 0, {
        t1: stamped(1, 0, {
          r1: stamped(1, 0, {
            c1: stamped(1, 0, 1),
            c2: stamped(1, 0, '\uFFFC'),
          }),
        }),
      }),
      stamped(1, 0, {v1: stamped(1, 0, 1)}),
      1,
    ] as MergeableChanges;
    const originalChanges = structuredClone(changes);

    store.applyMergeableChanges(changes);

    expect(changes).toEqual(originalChanges);
    expect(store.getMergeableContent()).toEqual(content);
  });

  test('rejects content atomically without modifying it', () => {
    store.setContent([{t0: {r0: {c0: 0}}}, {v0: 0}]);
    const content = store.getMergeableContent();
    const incomingStore = createMergeableStore('s2', getNow).setContent([
      {t1: {r1: {c1: 1, c2: 2}}},
      {v1: 1},
    ]);
    const invalidContent = incomingStore.getMergeableContent();
    invalidContent[0][0].t1[0].r1[0].c2[0] = '\uFFFC';
    const originalInvalidContent = structuredClone(invalidContent);

    store.setMergeableContent(invalidContent);

    expect(invalidContent).toEqual(originalInvalidContent);
    expect(store.getMergeableContent()).toEqual(content);
  });

  test.each([
    [''],
    [1],
    [true],
    [{}],
    [[]],
    [['']],
    [['', {}]],
    [[0, {}, 0]],
    [['', {}, 0]],
    [['', {}, '']],
    [['', [0, 0], 0]],
    [['', [[], []], 0]],
    [
      [
        '',
        [
          ['', 0, 0],
          ['', 0, 0],
        ],
        0,
      ],
    ],
  ])('set with invalid structure, %s', (invalid: any) => {
    store.setContent([{t1: {r1: {c1: 1}}}, {v1: 1}]);
    // @ts-ignore
    store.setMergeableContent(invalid);
    // @ts-ignore
    expect(store.applyMergeableChanges(invalid)).toBe(store);
    expect(store.getContent()).toEqual([{t1: {r1: {c1: 1}}}, {v1: 1}]);
  });
});

describe('Merge', () => {
  let store1: MergeableStore;
  let store2: MergeableStore;

  test('Nothing', () => {
    store1 = createMergeableStore('s1', getNow);
    store2 = createMergeableStore('s2', getNow);
    const noChanges: MergeableChanges = [nullStamped({}), nullStamped({}), 1];

    expect(store1.getContent()).toEqual([{}, {}]);
    expect(store1.getMergeableContent()).toMatchSnapshot();
    expect(store1.applyMergeableChanges(noChanges)).toEqual(store1);
    expect(store1.getContent()).toEqual([{}, {}]);

    expect(store2.getContent()).toEqual([{}, {}]);
    expect(store2.getMergeableContent()).toMatchSnapshot();
    expect(store2.applyMergeableChanges(noChanges)).toEqual(store2);
    expect(store2.getContent()).toEqual([{}, {}]);
  });

  describe('One way', () => {
    // Note that these tests run in order to mutate the store in a sequence.
    beforeAll(() => {
      store1 = createMergeableStore('s1', getNow);
      store2 = createMergeableStore('s2', getNow);
    });

    test('setTables', () => {
      store1.setTables({
        t1: {r1: {c1: 0, c2: 0}, r2: {c1: 0}},
        t2: {r1: {c1: 0}},
      });
      expect(store1.getMergeableContent()).toMatchSnapshot();

      store2.applyMergeableChanges(store1.getMergeableContent());
      expect(store2.getContent()).toEqual(store1.getContent());
      expect(store2.getMergeableContent()).toEqual(
        store1.getMergeableContent(),
      );
    });

    test('setCell', () => {
      store1.setCell('t1', 'r1', 'c1', 1);
      expect(store1.getMergeableContent()).toMatchSnapshot();

      store2.applyMergeableChanges(store1.getMergeableContent());
      expect(store2.getContent()).toEqual(store1.getContent());
      expect(store2.getMergeableContent()).toEqual(
        store1.getMergeableContent(),
      );
    });

    test('delCell', () => {
      store1.delCell('t1', 'r1', 'c2');
      expect(store1.getMergeableContent()).toMatchSnapshot();

      store2.applyMergeableChanges(store1.getMergeableContent());
      expect(store2.getContent()).toEqual(store1.getContent());
      expect(store2.getMergeableContent()).toEqual(
        store1.getMergeableContent(),
      );
    });

    test('delRow', () => {
      store1.delRow('t1', 'r2');
      expect(store1.getMergeableContent()).toMatchSnapshot();

      store2.applyMergeableChanges(store1.getMergeableContent());
      expect(store2.getContent()).toEqual(store1.getContent());
      expect(store2.getMergeableContent()).toEqual(
        store1.getMergeableContent(),
      );
    });

    test('delTable', () => {
      store1.delTable('t2');
      expect(store1.getMergeableContent()).toMatchSnapshot();

      store2.applyMergeableChanges(store1.getMergeableContent());
      expect(store2.getContent()).toEqual(store1.getContent());
      expect(store2.getMergeableContent()).toEqual(
        store1.getMergeableContent(),
      );
    });

    test('setCell 2', () => {
      store1.setCell('t2', 'r2', 'c2', 2);
      expect(store1.getMergeableContent()).toMatchSnapshot();

      store2.applyMergeableChanges(store1.getMergeableContent());
      expect(store2.getContent()).toEqual(store1.getContent());
      expect(store2.getMergeableContent()).toEqual(
        store1.getMergeableContent(),
      );
    });

    test('delTables', () => {
      store1.delTables();
      expect(store1.getMergeableContent()).toMatchSnapshot();

      store2.applyMergeableChanges(store1.getMergeableContent());
      expect(store2.getContent()).toEqual(store1.getContent());
      expect(store2.getMergeableContent()).toEqual(
        store1.getMergeableContent(),
      );
    });

    test('setValues', () => {
      store1.setValues({v1: 0, v2: 0});
      expect(store1.getMergeableContent()).toMatchSnapshot();

      store2.applyMergeableChanges(store1.getMergeableContent());
      expect(store2.getContent()).toEqual(store1.getContent());
      expect(store2.getMergeableContent()).toEqual(
        store1.getMergeableContent(),
      );
    });

    test('setValue', () => {
      store1.setValue('v1', 1);
      expect(store1.getMergeableContent()).toMatchSnapshot();

      store2.applyMergeableChanges(store1.getMergeableContent());
      expect(store2.getContent()).toEqual(store1.getContent());
      expect(store2.getMergeableContent()).toEqual(
        store1.getMergeableContent(),
      );
    });

    test('delValue', () => {
      store1.delValue('v2');
      expect(store1.getMergeableContent()).toMatchSnapshot();

      store2.applyMergeableChanges(store1.getMergeableContent());
      expect(store2.getContent()).toEqual(store1.getContent());
      expect(store2.getMergeableContent()).toEqual(
        store1.getMergeableContent(),
      );
    });

    test('delValues', () => {
      store1.delValues();
      expect(store1.getMergeableContent()).toMatchSnapshot();

      store2.applyMergeableChanges(store1.getMergeableContent());
      expect(store2.getContent()).toEqual(store1.getContent());
      expect(store2.getMergeableContent()).toEqual(
        store1.getMergeableContent(),
      );
    });
  });

  describe('Two way', () => {
    beforeEach(() => {
      store1 = createMergeableStore('s1', getNow);
      store2 = createMergeableStore('s2', getNow);
    });

    test('Mutually exclusive tables vs values', () => {
      store1.setTables({t1: {r1: {c1: 0}}});
      expect(store1.getMergeableContent()).toMatchSnapshot();

      pause(1);
      store2.setValues({v1: 0});
      expect(store2.getMergeableContent()).toMatchSnapshot();

      store1.merge(store2);

      expect(store1.getContent()).toEqual([{t1: {r1: {c1: 0}}}, {v1: 0}]);
      expect(store1.getMergeableContent()).toMatchSnapshot();

      expect(store2.getContent()).toEqual(store1.getContent());
      expect(store2.getMergeableContent()).toEqual(
        store1.getMergeableContent(),
      );
    });

    test('Mutually exclusive tables & values', () => {
      store1.setTables({t1: {r1: {c1: 1}}}).setValues({v1: 1});
      expect(store1.getMergeableContent()).toMatchSnapshot();

      pause(1);
      store2
        .setTables({t1: {r1: {c2: 2}, r2: {c2: 2}}, t2: {r2: {c2: 2}}})
        .setValues({v2: 2});
      expect(store2.getMergeableContent()).toMatchSnapshot();

      store1.merge(store2);

      expect(store1.getContent()).toEqual([
        {t1: {r1: {c1: 1, c2: 2}, r2: {c2: 2}}, t2: {r2: {c2: 2}}},
        {v1: 1, v2: 2},
      ]);
      expect(store1.getMergeableContent()).toMatchSnapshot();

      expect(store2.getContent()).toEqual(store1.getContent());
      expect(store2.getMergeableContent()).toEqual(
        store1.getMergeableContent(),
      );
    });

    test('Conflict', () => {
      store1.setTables({t1: {r1: {c1: 1}}}).setValues({v0: 0, v1: 1});
      expect(store1.getMergeableContent()).toMatchSnapshot();

      pause(1);
      store2.setTables({t1: {r1: {c1: 2}}}).setValues({v1: 2});
      expect(store2.getMergeableContent()).toMatchSnapshot();

      store1.merge(store2);

      expect(store1.getContent()).toEqual([
        {t1: {r1: {c1: 2}}},
        {v0: 0, v1: 2},
      ]);
      expect(store1.getMergeableContent()).toMatchSnapshot();

      expect(store2.getContent()).toEqual(store1.getContent());
      expect(store2.getMergeableContent()).toEqual(
        store1.getMergeableContent(),
      );
    });

    describe('Commutativity & idempotence', () => {
      const OPERATIONS = {
        set1: [
          stamped(0, 1, {
            t1: stamped(0, 1, {r1: stamped(0, 1, {c1: stamped(0, 1, 1)})}),
          }),
          stamped(0, 1, {v1: stamped(0, 1, 1)}),
        ],

        set2: [
          stamped(0, 2, {
            t2: stamped(0, 2, {r2: stamped(0, 2, {c2: stamped(0, 2, 2)})}),
          }),
          stamped(0, 2, {v2: stamped(0, 2, 2)}),
        ],

        set3: [
          stamped(0, 3, {
            t1: stamped(0, 3, {r2: stamped(0, 3, {c2: stamped(0, 3, 1)})}),
          }),
          stamped(0, 2, {}),
        ],

        set4: [
          stamped(0, 4, {
            t1: stamped(0, 4, {r1: stamped(0, 4, {c2: stamped(0, 4, 1)})}),
          }),
          stamped(0, 2, {}),
        ],

        upd5: [
          stamped(0, 5, {
            t1: stamped(0, 5, {r1: stamped(0, 5, {c1: stamped(0, 5, 2)})}),
          }),
          stamped(0, 5, {v1: stamped(0, 5, 2)}),
        ],

        upd6: [
          stamped(0, 6, {
            t1: stamped(0, 6, {r2: stamped(0, 6, {c2: stamped(0, 6, 2)})}),
          }),
          stamped(0, 5, {}),
        ],

        upd7: [
          stamped(0, 7, {
            t1: stamped(0, 7, {r1: stamped(0, 7, {c2: stamped(0, 7, 2)})}),
          }),
          stamped(0, 5, {}),
        ],

        del8: [
          stamped(0, 8, {
            t1: stamped(0, 8, {
              r1: stamped(0, 8, {c2: stamped(0, 8, undefined)}),
            }),
          }),
          stamped(0, 8, {v2: stamped(0, 8, undefined)}),
        ],

        del9: [
          stamped(0, 9, {
            t1: stamped(0, 9, {
              r2: stamped(0, 9, {c2: stamped(0, 9, undefined)}),
            }),
          }),
          stamped(0, 5, {}),
        ],

        del10: [
          stamped(0, 10, {
            t2: stamped(0, 10, {
              r2: stamped(0, 10, {c2: stamped(0, 10, undefined)}),
            }),
          }),
          stamped(0, 5, {}),
        ],
      } as any as {[id: string]: MergeableContent};
      const SAMPLE_ALL_PERMUTATIONS = 0;

      test.each([
        [Object.keys(OPERATIONS)],
        [Object.keys(OPERATIONS).reverse()],
        [[...Object.keys(OPERATIONS), ...Object.keys(OPERATIONS)]],
        ...(SAMPLE_ALL_PERMUTATIONS
          ? permute(Object.keys(OPERATIONS))
              .map((p) => [p])
              .filter(() => Math.random() * 10000 < 1)
              .slice(0, SAMPLE_ALL_PERMUTATIONS)
          : []),
      ])('All, %s', (order) => {
        order.forEach((id: string) =>
          store1.applyMergeableChanges(OPERATIONS[id]),
        );
        expect(store1.getContent()).toEqual([{t1: {r1: {c1: 2}}}, {v1: 2}]);
      });

      test.each(
        permute(['set1', 'set2', 'upd5', 'upd6', 'del10']).map((p) => [p]),
      )('Some, %s', (order) => {
        order.forEach((id: string) =>
          store1.applyMergeableChanges(OPERATIONS[id]),
        );
        expect(store1.getContent()).toEqual([
          {t1: {r1: {c1: 2}, r2: {c2: 2}}},
          {v1: 2, v2: 2},
        ]);
      });

      test.each(permute(['set3', 'set4', 'upd7', 'del8']).map((p) => [p]))(
        'Others, %s',
        (order) => {
          order.forEach((id: string) =>
            store1.applyMergeableChanges(OPERATIONS[id]),
          );
          expect(store1.getContent()).toEqual([{t1: {r2: {c2: 1}}}, {}]);
        },
      );
    });

    test('Causality', () => {
      store1.setTables({t1: {r1: {c1: 1}}}).setValues({v1: 1});
      store2.applyMergeableChanges(store1.getMergeableContent());

      store2
        .setCell('t1', 'r1', 'c1', (cell) => (cell as number) + 1)
        .setValue('v1', (value) => (value as number) + 1);
      store1.merge(store2);

      expect(store1.getContent()).toEqual([{t1: {r1: {c1: 2}}}, {v1: 2}]);
      expect(store1.getMergeableContent()).toMatchSnapshot();

      expect(store2.getContent()).toEqual(store1.getContent());
      expect(store2.getMergeableContent()).toEqual(
        store1.getMergeableContent(),
      );

      store1
        .setCell('t1', 'r1', 'c1', (cell) => (cell as number) + 1)
        .setValue('v1', (value) => (value as number) + 1);
      store2.merge(store1);

      expect(store1.getContent()).toEqual([{t1: {r1: {c1: 3}}}, {v1: 3}]);
      expect(store1.getMergeableContent()).toMatchSnapshot();

      expect(store2.getContent()).toEqual(store1.getContent());
      expect(store2.getMergeableContent()).toEqual(
        store1.getMergeableContent(),
      );
    });

    test('Interleaving', () => {
      store1.setCell('t1', 'r1', 'c1', 1);
      pause(1);
      store2.setCell('t1', 'r1', 'c2', 2);
      pause(1);
      store1.delCell('t1', 'r1', 'c1');

      expect(store1.getMergeableContent()).toMatchSnapshot();
      expect(store2.getMergeableContent()).toMatchSnapshot();

      store1.merge(store2);

      expect(store1.getContent()).toEqual([{t1: {r1: {c2: 2}}}, {}]);
      expect(store2.getContent()).toEqual([{t1: {r1: {c2: 2}}}, {}]);
    });

    test('delRow vs edit with default cell', () => {
      const schema = {
        notes: {
          title: {type: 'string' as const, default: 'Untitled'},
          meta: {type: 'object' as const, default: {pinned: false}},
          body: {type: 'string' as const},
        },
      };
      store1.setTablesSchema(schema);
      store2.setTablesSchema(schema);
      store1.setRow('notes', 'n', {title: 'Shopping', body: 'Milk'});
      store1.merge(store2);

      pause(1);
      store1.delRow('notes', 'n');
      pause(1);
      store2.setCell('notes', 'n', 'body', 'Milk and eggs');

      store1.merge(store2);
      const expected = {
        notes: {
          n: {title: 'Untitled', meta: {pinned: false}, body: 'Milk and eggs'},
        },
      };
      const store3 = createMergeableStore('s3')
        .setTablesSchema(schema)
        .setMergeableContent(store1.getMergeableContent());

      expect(store1.getTables()).toEqual(expected);
      expect(store2.getTables()).toEqual(expected);
      expect(store3.getTables()).toEqual(expected);
      expect(store1.getMergeableContentHashes()).toEqual(
        store2.getMergeableContentHashes(),
      );

      // Deleting the last surviving cell from a schema-less peer clears row
      const store4 = createMergeableStore('s4', getNow).setMergeableContent(
        store1.getMergeableContent(),
      );
      pause(1);
      store4.delCell('notes', 'n', 'body');
      store1.applyMergeableChanges(store4.getMergeableContent());
      store2.applyMergeableChanges(store4.getMergeableContent());

      expect(store1.getTables()).toEqual({});
      expect(store2.getTables()).toEqual({});
    });

    test('delRow without concurrent edit with default cell', () => {
      const schema = {
        notes: {
          title: {type: 'string' as const, default: 'Untitled'},
          body: {type: 'string' as const},
        },
      };
      store1.setTablesSchema(schema);
      store2.setTablesSchema(schema);
      store1.setRow('notes', 'n', {title: 'Shopping', body: 'Milk'});
      store1.merge(store2);

      pause(1);
      store1.delRow('notes', 'n');
      store2.merge(store1);

      expect(store1.getTables()).toEqual({});
      expect(store2.getTables()).toEqual({});
    });

    test('delRow vs edit with omitted default cell', () => {
      const schema = {
        notes: {
          title: {type: 'string' as const, default: 'Untitled'},
          body: {type: 'string' as const},
        },
      };
      store1.setTablesSchema(schema);
      store2.setTablesSchema(schema);
      store1.setRow('notes', 'n', {body: 'Milk'});
      store1.merge(store2);

      pause(1);
      store1.delRow('notes', 'n');
      pause(1);
      store2.setCell('notes', 'n', 'body', 'Milk and eggs');

      store1.merge(store2);
      const expected = {notes: {n: {title: 'Untitled', body: 'Milk and eggs'}}};

      expect(store1.getTables()).toEqual(expected);
      expect(store2.getTables()).toEqual(expected);
      expect(store1.getMergeableContentHashes()).toEqual(
        store2.getMergeableContentHashes(),
      );

      // Deleting the last cell after another cell was already removed
      const store5 = createMergeableStore('s5', getNow);
      const store6 = createMergeableStore('s6', getNow);
      store5.setRow('t', 'r', {c1: 1, c2: 2});
      store5.merge(store6);
      pause(1);
      store5.delCell('t', 'r', 'c1');
      store6.applyMergeableChanges(store5.getMergeableContent());
      pause(1);
      store5.delCell('t', 'r', 'c2');
      store6.applyMergeableChanges(store5.getMergeableContent());
      expect(store6.getTables()).toEqual({});

      // Middleware inserting an unknown table/row deletion stays safe
      createMiddleware(store5).addWillApplyChangesCallback(() => [
        {missing: {r: {c: undefined}}},
        {},
        1,
      ]);
      store5.applyMergeableChanges([[{}], [{}], 1]);
      expect(store5.getTables()).toEqual({});
    });
  });
});
