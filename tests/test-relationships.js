/**
 * Exercises the relationship pane logic that needs no page: the picker's
 * union candidate set, the relationship a pair means and its ambiguity
 * fallback, the grouped panel rows, the grouped directional list, and
 * the neighbourhood the graph draws — the selection and its direct
 * relationships, never the whole model. Run from this directory.
 */

import { pickerCandidates, pairOptions, pickedRows } from '../app/modules/relate.js';
import {
  neighbourhood,
  groupedSide,
  openGroups,
  sideRows,
  stripText,
  boxSpan,
  caption,
  PAGE,
  SUBJECT_MAX,
  pendingNeighbours,
  attachmentY,
  doglegPoints,
  subjectHeight,
} from '../app/modules/graph.js';
import { groupedRelationships, relationshipRows, relationshipTables, presentedRows, messageRows } from '../app/modules/relationships.js';
import { filteredNeighbourhood } from '../app/modules/graph.js';
import { relationshipOptions } from '../app/modules/queries.js';
import { createModel, addEntity, addFolder, relate, nodeOf } from '../app/modules/model.js';
import { ok, equal, deepEqual, summary } from './harness.js';

// --- V-TST-113 The union candidate set (F-MOD-002) ---------------------------

{
  const model = createModel();
  addEntity(model, 'ELM');
  addEntity(model, 'ELM');
  addEntity(model, 'HAZ');
  addEntity(model, 'LEG');
  addFolder(model, 'Zone');

  deepEqual([...pickerCandidates(model, null)], [], 'no workflow, no candidates');

  const picker = { subject: 'ELM-001' };
  const union = new Set();
  for (const option of relationshipOptions(model, 'ELM-001')) {
    for (const candidate of option.candidates) union.add(candidate.id);
  }
  deepEqual([...pickerCandidates(model, picker)].sort(), [...union].sort(), 'the candidate set is the union over all forms');
  ok(pickerCandidates(model, picker).has('HAZ-001'), 'one form contributes a hazard');
  ok(pickerCandidates(model, picker).has('ELM-002'), 'another the second element');
  ok(pickerCandidates(model, picker).has('LEG-001'), 'another the legislation');
  ok(!pickerCandidates(model, picker).has('F-1'), 'a folder is never a candidate');
}

// --- V-TST-114 What a pair means (F-MOD-002) ---------------------------------

{
  const model = createModel();
  addEntity(model, 'ELM');
  addEntity(model, 'ELM');
  addEntity(model, 'HAZ');

  deepEqual(
    pairOptions(model, 'ELM-001', 'HAZ-001'),
    [{ typeId: 'elm-exhibits-haz', direction: 'outgoing' }],
    'a pair admitting exactly one relationship infers it'
  );
  deepEqual(
    pairOptions(model, 'ELM-001', 'ELM-002'),
    [
      { typeId: 'elm-decomposes-into-elm', direction: 'outgoing' },
      { typeId: 'elm-decomposes-into-elm', direction: 'incoming' },
    ],
    'a pair admitting more than one lists them all, in metamodel order'
  );

  relate(model, 'elm-exhibits-haz', 'ELM-001', 'HAZ-001');
  deepEqual(pairOptions(model, 'ELM-001', 'HAZ-001'), [], 'a relationship that exists empties its pair');
}

// --- V-TST-115 The grouped list (F-WSP-003) ----------------------------------

{
  const model = createModel();
  addEntity(model, 'ELM');
  addEntity(model, 'ELM');
  addEntity(model, 'HAZ');
  addEntity(model, 'HAZ');
  addEntity(model, 'CAS');
  relate(model, 'elm-exhibits-haz', 'ELM-001', 'HAZ-001');
  relate(model, 'elm-decomposes-into-elm', 'ELM-001', 'ELM-002');
  relate(model, 'elm-exhibits-haz', 'ELM-001', 'HAZ-002');
  relate(model, 'cas-assesses-elm', 'CAS-001', 'ELM-001');

  const groups = groupedRelationships(model, 'ELM-001');
  deepEqual(
    groups.outgoing.map((group) => [group.label, group.rows.map((row) => row.other.id)]),
    [
      ['exhibits', ['HAZ-001', 'HAZ-002']],
      ['decomposes into', ['ELM-002']],
    ],
    'outgoing rows group by type in first-seen order, interleavings gathered'
  );
  deepEqual(
    groups.incoming.map((group) => [group.label, group.rows.map((row) => row.other.id)]),
    [['assesses', ['CAS-001']]],
    'incoming rows group the same way, with the source as the far end'
  );

  deepEqual(
    relationshipRows(model, 'ELM-001').map((row) => [row.direction, row.label, row.other.id]),
    [
      ['outgoing', 'exhibits', 'HAZ-001'],
      ['outgoing', 'exhibits', 'HAZ-002'],
      ['outgoing', 'decomposes into', 'ELM-002'],
      ['incoming', 'assesses', 'CAS-001'],
    ],
    'the table flattens the same grouping: outgoing before incoming, types adjacent, model order within'
  );
  deepEqual(relationshipRows(model, 'F-1'), [], 'a folder makes no rows');
  deepEqual(relationshipRows(model, null), [], 'nor does no selection');
}

// --- V-TST-116 The picks as the table lands them (F-MOD-002) -----------------

{
  const model = createModel();
  addEntity(model, 'ELM');
  addEntity(model, 'ELM');
  addEntity(model, 'HAZ');
  addEntity(model, 'HAZ');

  const picker = {
    subject: 'ELM-001',
    picks: [
      { id: 'HAZ-001', form: null },
      { id: 'ELM-002', form: null },
      { id: 'HAZ-002', form: null },
    ],
  };
  const rows = pickedRows(model, picker);
  deepEqual(
    rows.map((row) => [row.id, row.form?.typeId ?? null, row.ambiguous]),
    [
      ['HAZ-001', 'elm-exhibits-haz', false],
      ['ELM-002', 'elm-decomposes-into-elm', true],
      ['HAZ-002', 'elm-exhibits-haz', false],
    ],
    'each pick carries the relationship its pair means: the only option silently, the first when ambiguous'
  );
  equal(rows[1].options.length, 2, 'and an ambiguous pair carries only its own options');

  const chosen = pickedRows(model, {
    subject: 'ELM-001',
    picks: [{ id: 'ELM-002', form: { typeId: 'elm-decomposes-into-elm', direction: 'incoming' } }],
  });
  deepEqual(chosen[0].form, { typeId: 'elm-decomposes-into-elm', direction: 'incoming' }, 'a chosen form holds while the model admits it');

  relate(model, 'elm-exhibits-haz', 'ELM-001', 'HAZ-001');
  const stale = pickedRows(model, { subject: 'ELM-001', picks: [{ id: 'HAZ-001', form: null }] });
  equal(stale[0].form, null, 'a pick whose pair no longer admits anything carries no form');
}

// --- V-TST-117 The tables, real and provisional together (F-WSP-003) ---------

{
  const model = createModel();
  addEntity(model, 'ELM');
  addEntity(model, 'ELM');
  addEntity(model, 'HAZ');
  addEntity(model, 'HAZ');
  addEntity(model, 'CAS');
  relate(model, 'elm-exhibits-haz', 'ELM-001', 'HAZ-001');
  relate(model, 'cas-assesses-elm', 'CAS-001', 'ELM-001');

  const still = relationshipTables(model, 'ELM-001', null);
  deepEqual(
    still.outgoing.map((row) => [row.kind, row.other.id]),
    [['real', 'HAZ-001']],
    'without a picker the tables are the real rows'
  );
  deepEqual(still.incoming.map((row) => [row.kind, row.other.id]), [['real', 'CAS-001']], 'split by direction');
  deepEqual(still.stale, [], 'and nothing is stale');

  relate(model, 'elm-decomposes-into-elm', 'ELM-001', 'ELM-002');
  addEntity(model, 'HAZ');
  addEntity(model, 'ELM');
  const picker = {
    subject: 'ELM-001',
    picks: [
      { id: 'HAZ-002', form: null },
      { id: 'HAZ-003', form: null },
      { id: 'ELM-003', form: { typeId: 'elm-decomposes-into-elm', direction: 'incoming' } },
    ],
  };
  const tables = relationshipTables(model, 'ELM-001', picker);
  deepEqual(
    tables.outgoing.map((row) => [row.kind, row.other.id]),
    [['real', 'HAZ-001'], ['pending', 'HAZ-002'], ['pending', 'HAZ-003'], ['real', 'ELM-002']],
    'a pick lands after the last row of its relationship group, inside the standing order, never at the end'
  );
  deepEqual(
    tables.incoming.map((row) => [row.kind, row.other.id]),
    [['real', 'CAS-001'], ['pending', 'ELM-003']],
    'a pick with no group opens one at its direction\'s end'
  );

  const elsewhere = relationshipTables(model, 'HAZ-001', picker);
  ok(elsewhere.outgoing.every((row) => row.kind === 'real'), 'another subject\'s table takes no picks');

  relate(model, 'elm-exhibits-haz', 'ELM-001', 'HAZ-002');
  const gone = relationshipTables(model, 'ELM-001', { subject: 'ELM-001', picks: [{ id: 'HAZ-002', form: null }] });
  deepEqual(
    gone.stale.map((row) => [row.kind, row.label, row.other.id]),
    [['pending', 'No longer possible', 'HAZ-002']],
    'a pick whose pair no longer admits anything falls to the stale strip'
  );
}

// --- V-TST-118 The presented rows, sort and filter over the grouped order (F-WSP-003) ---

{
  const model = createModel();
  addEntity(model, 'ELM');
  addEntity(model, 'HAZ');
  addEntity(model, 'HAZ');
  addEntity(model, 'ELM');
  const { updateEntity } = await import('../app/modules/model.js');
  updateEntity(model, 'HAZ-001', { title: 'Zulu' });
  updateEntity(model, 'HAZ-002', { title: 'Alpha' });
  relate(model, 'elm-exhibits-haz', 'ELM-001', 'HAZ-001');
  relate(model, 'elm-exhibits-haz', 'ELM-001', 'HAZ-002');
  relate(model, 'elm-decomposes-into-elm', 'ELM-001', 'ELM-002');

  const rows = relationshipTables(model, 'ELM-001', {
    subject: 'ELM-001',
    picks: [],
  }).outgoing;

  deepEqual(
    presentedRows(rows, null, '').map((row) => row.other.id),
    ['HAZ-001', 'HAZ-002', 'ELM-002'],
    'no sort, no filter: the grouped order stands'
  );
  deepEqual(
    presentedRows(rows, { column: 'entity', direction: 'asc' }, '').map((row) => row.other.id),
    ['ELM-002', 'HAZ-001', 'HAZ-002'],
    'sorting by the far end suspends the grouped order'
  );
  deepEqual(
    presentedRows(rows, { column: 'entity', direction: 'desc' }, '').map((row) => row.other.id),
    ['HAZ-002', 'HAZ-001', 'ELM-002'],
    'and descends when asked'
  );
  deepEqual(
    presentedRows(rows, { column: 'relationship', direction: 'asc' }, '').map((row) => row.label),
    ['decomposes into', 'exhibits', 'exhibits'],
    'the relationship column sorts by its label'
  );
  {
    const subject = nodeOf(model, 'ELM-001');
    const both = [...rows, ...relationshipTables(model, 'ELM-001', { subject: 'ELM-001', picks: [] }).incoming];
    const sourced = presentedRows(both, { column: 'source', direction: 'asc' }, '', subject).map((row) => (row.direction === 'outgoing' ? subject.id : row.other.id));
    deepEqual(sourced, [...sourced].sort(), 'the source column sorts by what stands in it, the subject on the outgoing rows');
    const targeted = presentedRows(both, { column: 'target', direction: 'desc' }, '', subject).map((row) => (row.direction === 'outgoing' ? row.other.id : subject.id));
    deepEqual(targeted, [...targeted].sort().reverse(), 'and the target column by what stands in it, descending when asked');
  }
  deepEqual(
    presentedRows(rows, null, 'alpha').map((row) => row.other.id),
    ['HAZ-002'],
    'the filter matches a title'
  );
  deepEqual(
    presentedRows(rows, null, 'haz-001').map((row) => row.other.id),
    ['HAZ-001'],
    'a designation'
  );
  deepEqual(
    presentedRows(rows, null, 'decomposes').map((row) => row.other.id),
    ['ELM-002'],
    'and a relationship label'
  );
}

// --- V-TST-119 The picks as provisional neighbours (F-WSP-003) ---------------

{
  const model = createModel();
  addEntity(model, 'ELM');
  addEntity(model, 'ELM');
  addEntity(model, 'HAZ');
  addEntity(model, 'CAS');

  const sides = pendingNeighbours(model, {
    subject: 'ELM-001',
    picks: [
      { id: 'HAZ-001', form: null },
      { id: 'ELM-002', form: { typeId: 'elm-decomposes-into-elm', direction: 'incoming' } },
    ],
  });
  deepEqual(
    sides.outgoing.map((entry) => [entry.other.id, entry.label, entry.ambiguous]),
    [['HAZ-001', 'exhibits', false]],
    'an outgoing pick rides the right side with the label its pair means'
  );
  deepEqual(
    sides.incoming.map((entry) => [entry.other.id, entry.label, entry.ambiguous]),
    [['ELM-002', 'decomposes into', true]],
    'an incoming pick the left, its ambiguity marked'
  );
  equal(sides.ambiguous, 1, 'and counted for the hint');

  relate(model, 'cas-assesses-elm', 'CAS-001', 'ELM-001');
  const gone = pendingNeighbours(model, { subject: 'ELM-001', picks: [{ id: 'CAS-001', form: null }] });
  deepEqual([gone.outgoing, gone.incoming], [[], []], 'a stale pick stays off the canvas: the list carries it');
}

// --- V-TST-120 The neighbourhood (F-WSP-003) ---------------------------------

{
  const model = createModel();
  addEntity(model, 'ELM');
  addEntity(model, 'HAZ');
  addEntity(model, 'SCN');
  addFolder(model, 'Zone');
  relate(model, 'elm-exhibits-haz', 'ELM-001', 'HAZ-001');
  relate(model, 'haz-contributes-to-scn', 'HAZ-001', 'SCN-001');

  equal(neighbourhood(model, 'ELM-9'), null, 'a missing selection has no neighbourhood');
  equal(neighbourhood(model, 'F-1'), null, 'nor does a folder');
  equal(neighbourhood(model, null), null, 'nor does no selection');

  const middle = neighbourhood(model, 'HAZ-001');
  equal(middle.subject.id, 'HAZ-001', 'the subject is the selection');
  deepEqual(middle.incoming.map((edge) => edge.other.id), ['ELM-001'], 'incoming edges resolve their sources');
  deepEqual(middle.outgoing.map((edge) => edge.other.id), ['SCN-001'], 'outgoing edges resolve their targets');

  const end = neighbourhood(model, 'ELM-001');
  deepEqual(end.outgoing.map((edge) => edge.other.id), ['HAZ-001'], 'the neighbourhood holds the direct relationships');
  ok(
    ![...end.outgoing, ...end.incoming].some((edge) => edge.other.id === 'SCN-001'),
    'and never what lies beyond them: the graph is the selection, not the model'
  );
}

// --- A group pages by five, the subject growing to twenty (no requirement) ---------

{
  const model = createModel();
  addEntity(model, 'ELM');
  for (let count = 0; count < 9; count += 1) {
    addEntity(model, 'HAZ');
    relate(model, 'elm-exhibits-haz', 'ELM-001', `HAZ-${String(count + 1).padStart(3, '0')}`);
  }
  addEntity(model, 'CAS');
  relate(model, 'cas-assesses-elm', 'CAS-001', 'ELM-001');

  equal(PAGE, 5, 'a page of a group is five members, one pane height');
  const around = neighbourhood(model, 'ELM-001');
  const right = groupedSide(around.outgoing, 'outgoing');
  equal(right.length, 1, 'nine hazards exhibited are one group');
  deepEqual([right[0].key, right[0].type, right[0].label, right[0].members.length], ['outgoing:elm-exhibits-haz', 'HAZ', 'exhibits', 9], 'keyed by its side and relationship type, typed by the far end, labelled as the relationship is');
  deepEqual(right[0].members.map((member) => member.other.id), right[0].members.map((member) => member.other.id).sort(), 'the members by identifier');
  const left = groupedSide(around.incoming, 'incoming');
  deepEqual(left.map((group) => [group.type, group.members.length]), [['CAS', 1]], 'the sparse side groups just the same');
  deepEqual([openGroups(right)[0].open, openGroups(right)[0].shown], [false, 1], 'a group starts closed: its first member shows, the rest fold');
  const onePage = openGroups(right, new Map([['outgoing:elm-exhibits-haz', 1]]))[0];
  deepEqual([onePage.open, onePage.shown], [true, 6], 'opened by the user, it shows five more');
  deepEqual([openGroups(right, new Map(), true)[0].open, openGroups(right, new Map(), true)[0].shown], [true, 9], 'a filter opens every group whole');
  equal(stripText(openGroups(right)[0]), 'Show 5 more of 8 HAZ', 'the strip offers the next page, says how many stand folded, and ends on the code of their type');
  equal(stripText(onePage), 'Show 3 more HAZ', 'and on the last page counts what it holds alone');
  equal(stripText(openGroups(right, new Map([['outgoing:elm-exhibits-haz', 2]]))[0]), 'Show fewer HAZ', 'and once every member shows, offers the way back');
  const bigModel = createModel();
  addEntity(bigModel, 'LEG');
  for (let count = 0; count < 215; count += 1) {
    addEntity(bigModel, 'ESR');
    relate(bigModel, 'leg-contains-esr', 'LEG-001', `ESR-${String(count + 1).padStart(3, '0')}`);
  }
  const act = groupedSide(neighbourhood(bigModel, 'LEG-001').outgoing, 'outgoing');
  deepEqual([openGroups(act)[0].shown, openGroups(act, new Map([['outgoing:leg-contains-esr', 3]]))[0].shown, sideRows(openGroups(act, new Map([['outgoing:leg-contains-esr', 3]]))).height], [1, 16, 16 * 88], 'an act holding 215 requirements opens five at a time, so the side never runs past what was asked for');
}

// --- The box caption (no requirement) ----------------------------------------------

{
  const model = createModel();
  const entity = addEntity(model, 'ELM').entity;
  equal(caption(entity), 'ELM-001', 'an untitled box captions its identifier');
  entity.attributes.title = 'Short name';
  equal(caption(entity), 'Short name', 'a title within the box rides whole');
  entity.attributes.title = 'A title that runs well past what three lines hold';
  equal(caption(entity), 'A title that runs well pas…', 'a long one cuts to what the box holds');
  equal(caption(entity).length, 27, 'at twenty-seven characters');
}

// --- The orthogonal layout (no requirement) ------------------------------------------

{
  equal(attachmentY(32, 64, 64), 32, 'a lone row attaches at the middle of the subject');
  deepEqual([attachmentY(0, 200, 120), attachmentY(200, 200, 120)], [10, 110], 'the outermost rows keep ten from the ends');
  equal(attachmentY(50, 100, 120), 60, 'and the rest map in proportion to where they stand on their side');
  equal(attachmentY(0, 0, 64), 32, 'an empty side attaches at the middle, harmlessly');
  deepEqual([attachmentY(32, 152, 64, 50), attachmentY(120, 152, 64, 50)].map(Math.round), [attachmentY(32, 152, 176, 50) - 56, attachmentY(120, 152, 176, 50) - 56].map(Math.round), "a side's edges spread over its own band, centred, so a taller subject moves them with its centre and nothing else");
  deepEqual([attachmentY(32, 152, 64, 50), attachmentY(120, 152, 64, 50)].map(Math.round), [23, 41], 'two rows meet the subject within a two-edge band about its middle');
  equal(
    doglegPoints(240, 100, 352, 384, 400, 150),
    '240,100 352,100 384,150 400,150',
    'a dogleg is horizontal out, one slant across the shared band, horizontal in'
  );
  equal(
    doglegPoints(240, 100, 352, 384, 400, 100),
    '240,100 400,100',
    'a port level with its lane routes dead straight'
  );
  equal(subjectHeight(3), 64, 'a quiet subject keeps the box height');
  equal(subjectHeight(7), 120, 'a busy one grows to give the attachments room');
  deepEqual([SUBJECT_MAX, subjectHeight(20), subjectHeight(30)], [20, 302, 302], 'and stops growing at twenty attachments, the rest fanning within it');

}

// --- The groups: the first always shows, a pick holds its group open (no requirement) ----

{
  const real = Array.from({ length: 9 }, (unused, index) => ({ relationship: { type: 'elm-exhibits-haz' }, other: { id: `HAZ-00${index}`, type: 'HAZ' } }));
  const pending = [
    { pending: true, other: { id: 'HAZ-100', type: 'HAZ' }, typeId: 'elm-exhibits-haz', label: 'exhibits', ambiguous: false },
    { pending: true, other: { id: 'CAS-001', type: 'CAS' }, typeId: 'cas-assesses-elm', label: 'assesses', ambiguous: false },
  ];
  const groups = openGroups(groupedSide([...real, ...pending], 'incoming'));
  deepEqual(
    groups.map((group) => [group.typeId, group.members.length, group.open]).sort(),
    [['cas-assesses-elm', 1, true], ['elm-exhibits-haz', 10, true]],
    "a pick rides in its type's group, which stands open for it"
  );
  const { rows, height } = sideRows(groups);
  equal(rows.filter((row) => row.kind === 'box').length, 11, 'every member of both groups stands, the picks among them');
  deepEqual(rows.filter((row) => row.kind === 'strip').map((row) => row.group.typeId), ['elm-exhibits-haz'], 'the group holding more ends in its strip, the group of one has none');
  ok(rows.every((row, index) => index === 0 || row.y > rows[index - 1].y), 'the rows run down the side');
  equal(height, rows.at(-1).y + rows.at(-1).height, 'the side is as tall as its last row reaches');
  equal(rows.at(-1).top, rows.find((row) => row.group.typeId === 'elm-exhibits-haz').y, "a strip knows where its block began, for the rule along it");

  const closed = sideRows(openGroups(groupedSide(real, 'incoming')));
  deepEqual(closed.rows.map((row) => [row.kind, row.y, row.height]), [['box', 0, 64], ['strip', 64, 24]], 'a closed group is its first box and the strip in the gap beneath it');
  equal(closed.rows[0].mid, 32, "the edge attaches at the box's middle");
  deepEqual([boxSpan(closed), closed.height], [64, 88], 'the side is centred by its box alone, the strip hanging outside the span');
  const mixed = sideRows([
    { key: 'a', open: false, members: [{ other: { id: 'A1' } }, { other: { id: 'A2' } }] },
    { key: 'b', open: false, members: [{ other: { id: 'B1' } }] },
    { key: 'c', open: true, members: [{ other: { id: 'C1' } }, { other: { id: 'C2' } }] },
  ]);
  deepEqual(mixed.rows.filter((row) => row.kind === 'box').map((row) => row.y), [0, 88, 176, 264], 'every box stands one step below the last whatever group it is in, a strip taking no room of its own');
  deepEqual(mixed.rows.filter((row) => row.kind === 'strip').map((row) => [row.y, row.top]), [[64, 0], [328, 176]], 'a strip lives in the gap under its group\'s last box and knows where the block began');
  equal(mixed.height, 352, 'the side ends with the last strip');
  const mids = mixed.rows.filter((row) => row.kind === 'box').map((row) => row.mid);
  ok(mids.every((mid, i) => mid + mids[mids.length - 1 - i] === boxSpan(mixed)), 'so the boxes mirror about the middle of their span, and their edges fan alike above and below');
  equal(boxSpan(sideRows(groups)), sideRows(groups).rows.filter((row) => row.kind === 'box').at(-1).y + 64, 'an open side spans to the bottom of its last box');
  equal(attachmentY(32, boxSpan(closed), 64), 32, 'so a lone box with a strip beneath it still faces the subject dead level');
  const lone = sideRows(openGroups(groupedSide(real.slice(0, 1), 'incoming')));
  deepEqual([lone.rows.length, lone.height], [1, 64], 'a group of one is a box and nothing more, as the graph always drew it');
}

// --- V-TST-121 The graph narrows to a filter, the subject staying (F-WSP-003) ---

{
  const subject = { id: 'SCN-001', kind: 'entity', type: 'SCN', attributes: { title: 'Contact with Moving Parts' } };
  const around = {
    subject,
    outgoing: [],
    incoming: [
      { relationship: { type: 'haz-contributes-to-scn', source: 'HAZ-001', target: 'SCN-001' }, other: { id: 'HAZ-001', kind: 'entity', type: 'HAZ', attributes: { title: 'Moving Parts' } } },
      { relationship: { type: 'prm-reduces-risk-of-scn', source: 'PRM-002', target: 'SCN-001' }, other: { id: 'PRM-002', kind: 'entity', type: 'PRM', attributes: { title: 'Interlocked Guard' } } },
      { pending: true, label: 'exposed in', typeId: 'act-exposed-in-scn', other: { id: 'ACT-001', kind: 'entity', type: 'ACT', attributes: { title: 'Operator' } }, ambiguous: false },
    ],
  };
  equal(filteredNeighbourhood(around, ''), around, 'no filter, the neighbourhood as it is');
  const guard = filteredNeighbourhood(around, 'guard');
  deepEqual([guard.subject.id, guard.outgoing.map((e) => e.other.id), guard.incoming.map((e) => e.other.id)], ['SCN-001', [], ['PRM-002']], 'a filter keeps the subject and the entities that answer it');
  deepEqual(filteredNeighbourhood(around, 'contributes').incoming.map((e) => e.other.id), ['HAZ-001'], 'a relationship answers by its label');
  deepEqual(filteredNeighbourhood(around, 'exposed').incoming.map((e) => e.other.id), ['ACT-001'], 'a pending pick answers by the label it carries');
  deepEqual(filteredNeighbourhood(around, 'reduces risk').incoming.map((e) => e.other.id), ['PRM-002'], "a standing relationship by its type's label");
  equal(filteredNeighbourhood(around, 'zzz').outgoing.length + filteredNeighbourhood(around, 'zzz').incoming.length, 0, 'and nothing answers what nothing holds');
}

// --- V-TST-122 The messages table (F-VIE-002) --------------------------------

{
  const finding = (id, label, name, recorded, ids) => ({ id, type: 'SCN', label, definition: { key: 'measures', name, recorded }, states: ids.map((held) => ({ id: held, label: held, state: 'unlinked' })), text: `The ${name.toLowerCase()} have changed since the ${recorded.toLowerCase()}.` });
  const found = [
    finding('SCN-002', 'Contact', 'Protective measures', 'Residual risk estimation', ['PRM-003']),
    finding('HAZ-001', 'Moving parts', 'Protective measures', 'Elimination', ['PRM-001']),
    finding('SCN-001', 'Shock', 'Protective measures', 'Residual risk estimation', ['PRM-002']),
  ];
  deepEqual(messageRows(found, null, '').map(({ id }) => id), ['SCN-002', 'HAZ-001', 'SCN-001'], "unsorted, the rows keep the model's order");
  deepEqual(messageRows(found, { column: 'entity', direction: 'asc' }, '').map(({ id }) => id), ['HAZ-001', 'SCN-001', 'SCN-002'], 'sorted by entity, by identifier');
  deepEqual(messageRows(found, { column: 'entity', direction: 'desc' }, '').map(({ id }) => id), ['SCN-002', 'SCN-001', 'HAZ-001'], 'and the other way');
  deepEqual(messageRows(found, { column: 'message', direction: 'asc' }, '').map(({ id }) => id), ['HAZ-001', 'SCN-002', 'SCN-001'], 'by the message, ties in model order');
  deepEqual(messageRows(found, null, 'prm-002').map(({ id }) => id), ['SCN-001'], 'the filter matches an identifier out of step');
  deepEqual(messageRows(found, null, 'moving').map(({ id }) => id), ['HAZ-001'], "and the entity's label");
  deepEqual(messageRows(found, null, 'elimination').map(({ id }) => id), ['HAZ-001'], 'and the group');
  deepEqual(messageRows(found, null, 'nothing here'), [], 'or nothing');
}

summary('test-relationships');
