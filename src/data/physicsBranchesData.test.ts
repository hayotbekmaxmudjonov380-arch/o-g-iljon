import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BRANCH_CURRICULA,
  BRANCH_EXERCISES,
  BRANCH_EXPERIMENTS,
  BRANCH_FORMULAS,
  BRANCH_MODULES,
  getBranchById,
  getTestChaptersForBranch,
  PHYSICS_BRANCHES,
} from './physicsBranchesData.ts';

test('PHYSICS_BRANCHES defines exact 6 physics sections matching user specification', () => {
  assert.deepEqual(
    PHYSICS_BRANCHES.map((b) => b.title),
    [
      'Mexanika',
      'Molekulyar fizika',
      'Elektr va magnetizm',
      'Optika',
      'Atom va yadro fizikasi',
      'Boshqa',
    ]
  );
});

test('BRANCH_MODULES defines exact 4 subsections: Nazariya, Amaliy mashgulot, Tajriba, Testlar', () => {
  assert.deepEqual(
    BRANCH_MODULES.map((m) => m.id),
    ['nazariya', 'amaliy', 'tajriba', 'testlar']
  );
  assert.deepEqual(
    BRANCH_MODULES.map((m) => m.title),
    ['Nazariya', 'Amaliy mashg‘ulot', 'Tajriba', 'Testlar']
  );
});

test('Every physics branch has non-empty curricula, formulas, exercises, experiments (with opisaniya + bajarish), and test chapters', () => {
  for (const branch of PHYSICS_BRANCHES) {
    assert.ok(BRANCH_CURRICULA[branch.id].length > 0, `${branch.id} curriculum`);
    assert.ok(BRANCH_FORMULAS[branch.id].length > 0, `${branch.id} formulas`);
    assert.ok(BRANCH_EXERCISES[branch.id].length > 0, `${branch.id} exercises`);

    const experiments = BRANCH_EXPERIMENTS[branch.id];
    assert.ok(experiments.length > 0, `${branch.id} experiments`);
    for (const exp of experiments) {
      assert.ok(exp.goal.length > 10, `${exp.id} goal`);
      assert.ok(exp.equipment.length > 0, `${exp.id} equipment`);
      assert.ok(exp.steps.length > 0, `${exp.id} steps`);
      assert.ok(exp.execution.kind.length > 0, `${exp.id} execution`);
    }

    const testChapters = getTestChaptersForBranch(branch.id);
    assert.ok(testChapters.length > 0, `${branch.id} test chapters`);
    assert.ok(
      testChapters.every((ch) => ch.topics.length > 0),
      `${branch.id} test topics`
    );
  }
});

test('getBranchById resolves valid branches and returns undefined otherwise', () => {
  assert.equal(getBranchById('molekulyar')?.title, 'Molekulyar fizika');
  assert.equal(getBranchById('non-existent'), undefined);
  assert.equal(getBranchById(null), undefined);
});
