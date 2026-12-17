import assert from 'node:assert/strict';
import test from 'node:test';
import {
  INITIAL_NOTIFICATIONS,
  INITIAL_PROJECTS,
  INITIAL_TASKS,
  INITIAL_TEAMS,
  INITIAL_USERS,
  INITIAL_WORKSPACES,
} from '../../src/data/mockData.js';
import { Notification, Project, Task, Team, User, Workspace } from '../src/models/index.js';

const modelFixtures = [
  [Workspace, INITIAL_WORKSPACES],
  [User, INITIAL_USERS],
  [Team, INITIAL_TEAMS],
  [Project, INITIAL_PROJECTS],
  [Task, INITIAL_TASKS],
  [Notification, INITIAL_NOTIFICATIONS],
];

test('all core mock records satisfy their MongoDB schemas', async () => {
  for (const [Model, documents] of modelFixtures) {
    for (const document of documents) {
      await new Model(document).validate();
    }
  }
});

test('user role validation rejects unsupported roles', async () => {
  const user = new User({
    id: 'user-invalid',
    name: 'Invalid Role',
    email: 'invalid@example.com',
    role: 'owner',
  });

  await assert.rejects(user.validate(), /role/);
});
