import {
  INITIAL_NOTIFICATIONS,
  INITIAL_PROJECTS,
  INITIAL_TASKS,
  INITIAL_TEAMS,
  INITIAL_USERS,
  INITIAL_WORKSPACES,
} from '../../src/data/mockData.js';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { getConfig } from '../src/config/env.js';
import {
  Notification,
  Project,
  Task,
  Team,
  User,
  Workspace,
} from '../src/models/index.js';

const seedSets = [
  [Workspace, INITIAL_WORKSPACES],
  [User, INITIAL_USERS],
  [Team, INITIAL_TEAMS],
  [Project, INITIAL_PROJECTS],
  [Task, INITIAL_TASKS],
  [Notification, INITIAL_NOTIFICATIONS],
];

async function seedDatabase() {
  const { mongoUri } = getConfig();
  await connectDatabase(mongoUri);

  try {
    for (const [Model, documents] of seedSets) {
      await Model.bulkWrite(
        documents.map((document) => ({
          updateOne: {
            filter: { id: document.id },
            update: { $setOnInsert: document },
            upsert: true,
          },
        }))
      );
      console.info(`[seed] Processed ${documents.length} ${Model.collection.collectionName}.`);
    }
  } finally {
    await disconnectDatabase();
  }
}

seedDatabase().catch((error) => {
  console.error(`[seed] Database seeding failed: ${error.message}`);
  process.exitCode = 1;
});
