import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  canAssignTaskToDivision,
  canDeleteTask,
  canReadTask,
  canUpdateTask,
  type Viewer,
} from './permissions';

const admin: Viewer = { role: 'admin', divisionId: null };
const leadOfDivisionOne: Viewer = { role: 'division_responsable', divisionId: 1 };
const leadWithoutDivision: Viewer = { role: 'division_responsable', divisionId: null };
const taskInDivisionOne = { divisionId: 1 };
const taskInDivisionTwo = { divisionId: 2 };

test('admin reads and updates every task', () => {
  assert.equal(canReadTask(admin, taskInDivisionOne), true);
  assert.equal(canReadTask(admin, taskInDivisionTwo), true);
  assert.equal(canUpdateTask(admin, taskInDivisionTwo), true);
});

test('division lead reads and updates only its own division', () => {
  assert.equal(canReadTask(leadOfDivisionOne, taskInDivisionOne), true);
  assert.equal(canReadTask(leadOfDivisionOne, taskInDivisionTwo), false);
  assert.equal(canUpdateTask(leadOfDivisionOne, taskInDivisionTwo), false);
});

test('a division lead without a division is denied by default', () => {
  assert.equal(canReadTask(leadWithoutDivision, taskInDivisionOne), false);
  assert.equal(canUpdateTask(leadWithoutDivision, taskInDivisionOne), false);
  assert.equal(canAssignTaskToDivision(leadWithoutDivision, 1), false);
});

test('only admins delete tasks', () => {
  assert.equal(canDeleteTask(admin), true);
  assert.equal(canDeleteTask(leadOfDivisionOne), false);
});

test('division lead can assign tasks only to its own division', () => {
  assert.equal(canAssignTaskToDivision(leadOfDivisionOne, 1), true);
  assert.equal(canAssignTaskToDivision(leadOfDivisionOne, 2), false);
  assert.equal(canAssignTaskToDivision(admin, 2), true);
});
