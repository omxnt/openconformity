/**
 * The records read against the model: what a record names and in what
 * state, whether one was written at all, the findings the checks list
 * shows, and the words the status bar says. Run from this directory.
 */

import './shim.js';
import { recordOf, recordedStates, recordWritten, findings, messagesText, sizeText, tabNameOf, eventText, staleText, nounOf, reviewedRecord, kindOf, kindsOf, digestOf, digestsOf, digestKeyOf, fillDigests } from '../app/modules/records.js';
import { createModel, addEntity, relate, unrelate, removeEntity } from '../app/modules/model.js';
import { groupsOf } from '../app/modules/attributes.js';
import { ok, equal, deepEqual, summary } from './harness.js';

const measures = groupsOf('SCN').flatMap((group) => group.attributes).find((held) => held.key === 'measures');
const elimination = groupsOf('HAZ').flatMap((group) => group.attributes).find((held) => held.key === 'measures');

// --- V-TST-109 What a record is (F-MOD-011) ----------------------------------

equal(recordOf(['PRM-002', 'PRM-001', 'PRM-002']), 'PRM-001; PRM-002', 'a record is the identifiers once each, in order, parted by semicolons');
equal(recordOf([]), '', 'and nothing with nothing');
deepEqual(staleText(), { unlinked: 'Removed since the last review.', deleted: 'Removed since the last review.', added: 'Added since the last review.', changed: 'Changed since the last review.' }, 'the three states out of step name the rating the record was written with');
equal(eventText({ id: 'PRM-008', state: 'unlinked' }), 'PRM-008 was removed since the last review.', 'and an event says the entity and what happened, the note in a sentence');
equal(eventText({ id: 'PRM-008', state: 'deleted' }), 'PRM-008 was removed since the last review.', 'a deleted entity alike');
equal(eventText({ id: 'PRM-005', state: 'added' }), 'PRM-005 was added since the last review.', 'or added');
equal(eventText({ id: 'PRM-005', state: 'changed' }), 'PRM-005 was changed since the last review.', 'or changed');
equal(kindOf('added'), 'info', 'an entity added is information');
equal(kindOf('unlinked'), 'error', 'one removed an error');
equal(kindOf('changed'), 'warning', 'and one changed a warning');
equal(digestKeyOf(measures), 'measuresDigest', "the digests are stored under the record's key with Digest appended");
{
  const model = createModel();
  const guard = addEntity(model, 'PRM', { attributes: { title: 'Fixed guard', description: 'Steel' } }).entity;
  const same = digestOf(guard);
  ok(/^[0-9a-f]{8}$/.test(same), 'a digest is eight hex characters');
  equal(digestOf(guard), same, 'the same attributes give the same digest');
  guard.attributes.description = 'Steel, 2 mm';
  ok(digestOf(guard) !== same, 'and a changed attribute another');
  equal(digestsOf(model, [guard.id, 'PRM-099']), `${guard.id} ${digestOf(guard)}`, 'the digests name each entity the record names with its digest, an entity gone left out');
}
equal(nounOf('HAZ'), 'hazard', 'an entity goes by the last word of its type');

// --- V-TST-110 Whether a record was written (F-MOD-011) ----------------------

ok(!recordWritten('SCN', measures, {}), 'a scenario with no residual rating has written no record');
ok(recordWritten('SCN', measures, { residualRating: 'Low' }), 'a typed residual rating writes it');
ok(recordWritten('SCN', measures, { residualSeverity: 'Minor' }), 'as does one parameter of a rated one');
ok(!recordWritten('SCN', measures, { residualRationaleSeverity: 'Because.', measures: 'PRM-001' }), 'a rationale or the record itself counts for nothing');
ok(!recordWritten('HAZ', elimination, { rationale: 'Considered.' }), 'a hazard with a rationale but no decision has written no record');
ok(recordWritten('HAZ', elimination, { eliminated: 'No' }), 'a No is a decision as much as a Yes');

// --- V-TST-111 Where a record stands (F-MOD-011) -----------------------------

equal(tabNameOf('SCN', 'measures'), 'Risk', "a scenario's record stands on its Risk tab");
equal(tabNameOf('HAZ', 'measures'), 'Elimination', "a hazard's on its Elimination tab");
equal(tabNameOf('HAZ', 'title'), null, 'and the title on the first tab, which has no name here');

// --- V-TST-112 The findings (F-MOD-011, F-VIE-002) ---------------------------

{
  const model = createModel();
  const haz = addEntity(model, 'HAZ', { attributes: { title: 'Moving parts' } }).entity.id;
  const scn = addEntity(model, 'SCN', { attributes: { title: 'Contact' } }).entity.id;
  const guard = addEntity(model, 'PRM', { attributes: { title: 'Fixed guard' } }).entity.id;
  const interlock = addEntity(model, 'PRM', { attributes: { title: 'Interlock' } }).entity.id;
  relate(model, 'prm-eliminates-haz', guard, haz);
  relate(model, 'prm-reduces-risk-of-scn', interlock, scn);

  deepEqual(findings(model), [], 'nothing recorded, nothing found');
  equal(sizeText(model), '4 entities and 2 relationships', 'the size is the entities and the relationships');
  equal(messagesText([]), '', 'and the messages say nothing with nothing to say');

  model.nodes.get(haz).attributes.eliminated = 'Yes';
  model.nodes.get(haz).attributes.measures = recordOf([guard]);
  model.nodes.get(scn).attributes.residualRating = 'Low';
  model.nodes.get(scn).attributes.measures = recordOf([interlock]);
  deepEqual(findings(model), [], 'records that match what is related are no finding');

  unrelate(model, 'prm-eliminates-haz', guard, haz);
  let found = findings(model);
  deepEqual(found.map(({ id, type }) => [id, type]), [[haz, 'HAZ']], 'a measure unlinked since the decision is a finding on the hazard');
  deepEqual([found[0].entry.id, found[0].entry.state], [guard, 'unlinked'], 'carrying the entry and its state');
  equal(found[0].text, `${guard} was removed since the last review.`, 'and the message the tab shows');
  equal(found[0].label, 'Moving parts', "with the entity's label");
  equal(messagesText(found), 'Messages (1)', 'which the status bar counts, naming the tab it opens');
  deepEqual(kindsOf(found), ['error'], 'and wears the kind among them');

  relate(model, 'prm-reduces-risk-of-scn', guard, scn);
  found = findings(model);
  deepEqual(found.map(({ id }) => id), [haz, scn], 'a measure related since the rating is a finding on the scenario, in the model\'s order');
  deepEqual([found[1].entry.id, found[1].entry.state], [guard, 'added'], 'the measure as added, the recorded one still linked being no event');
  equal(messagesText(found), 'Messages (2)', 'one per event');
  deepEqual(kindsOf(found), ['error', 'info'], 'the kinds among them, the worst first');

  removeEntity(model, interlock);
  found = findings(model);
  deepEqual(found.slice(1).map(({ id, entry }) => [id, entry.id, entry.state]), [[scn, interlock, 'deleted'], [scn, guard, 'added']], 'a measure deleted since is an event of its own on the scenario, before the added one');
  equal(found[1].entry.label, interlock, 'with the identifier for its label, the entity being gone');
  const held = () => ({ record: model.nodes.get(scn).attributes.measures, digests: model.nodes.get(scn).attributes.measuresDigest });
  deepEqual(reviewedRecord(held(), model, scn, 'prm-reduces-risk-of-scn', interlock), { record: '', digests: '' }, 'reviewing the deleted measure strikes it from the record');
  const guardDigest = digestOf(/** @type {import('../app/modules/model.js').Entity} */ (model.nodes.get(guard)));
  deepEqual(reviewedRecord(held(), model, scn, 'prm-reduces-risk-of-scn', guard), { record: recordOf([interlock, guard]), digests: `${guard} ${guardDigest}` }, 'and reviewing the added one writes it in with its digest, the rest standing');
  const once = reviewedRecord(held(), model, scn, 'prm-reduces-risk-of-scn', interlock);
  const twice = reviewedRecord({ record: once.record, digests: once.digests }, model, scn, 'prm-reduces-risk-of-scn', guard);
  model.nodes.get(scn).attributes.measures = twice.record;
  model.nodes.get(scn).attributes.measuresDigest = twice.digests;
  deepEqual(findings(model).map(({ id }) => id), [haz], 'both reviewed, the scenario is no finding');
  model.nodes.get(guard).attributes.title = 'Fixed guard, hinged';
  found = findings(model);
  deepEqual(found.slice(1).map(({ id, entry }) => [id, entry.id, entry.state]), [[scn, guard, 'changed']], 'a measure whose attributes changed since its digest was taken is an event, changed');
  equal(found[1].text, `${guard} was changed since the last review.`, 'saying so');
  const again = reviewedRecord(held(), model, scn, 'prm-reduces-risk-of-scn', guard);
  model.nodes.get(scn).attributes.measuresDigest = again.digests;
  deepEqual(findings(model).map(({ id }) => id), [haz], 'reviewing it takes the digest it has now');
  delete model.nodes.get(scn).attributes.measuresDigest;
  model.nodes.get(guard).attributes.title = 'Fixed guard';
  deepEqual(findings(model).map(({ id }) => id), [haz], 'and a record without digests, from before they were written, tells no change');
  fillDigests(model);
  equal(model.nodes.get(scn).attributes.measuresDigest, `${guard} ${digestOf(/** @type {import('../app/modules/model.js').Entity} */ (model.nodes.get(guard)))}`, 'the baseline a project opens with digests every measure a written record names as it stands, a measure gone left out');
  equal(model.nodes.get(haz).attributes.measuresDigest, `${guard} ${digestOf(/** @type {import('../app/modules/model.js').Entity} */ (model.nodes.get(guard)))}`, 'a measure unlinked but standing digested too, since it may be linked again');
  model.nodes.get(guard).attributes.title = 'Fixed guard, bolted';
  deepEqual(findings(model).slice(1).map(({ entry }) => entry.state), ['changed'], 'so a change from there on is told');
  model.nodes.get(scn).attributes.measuresDigest = `${guard} 00000000`;
  fillDigests(model);
  equal(model.nodes.get(scn).attributes.measuresDigest, `${guard} 00000000`, 'a digest already written is left alone');
  model.nodes.get(scn).attributes.measures = recordOf([interlock]);

  const other = addEntity(model, 'SCN', { attributes: { title: 'Second', residualRating: 'Low', measures: recordOf([guard]) } }).entity.id;
  equal(messagesText(findings(model)), 'Messages (4)', 'and counts on');
  equal(sizeText(createModel()), '0 entities and 0 relationships', 'an empty model counts as such');
  ok(other, 'the second scenario stands');
}

summary('test-records');
