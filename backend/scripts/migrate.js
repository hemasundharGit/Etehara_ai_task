const fs = require('fs');
const path = require('path');
const { Sequelize } = require('sequelize');
const { sequelize } = require('../models');

const migrationsDir = path.join(__dirname, '..', 'migrations');

const ensureMetaTable = async () => {
  await sequelize.query(`
    CREATE TABLE IF NOT EXISTS sequelize_meta (
      name VARCHAR(255) PRIMARY KEY
    );
  `);
};

const appliedMigrationNames = async () => {
  const [rows] = await sequelize.query('SELECT name FROM sequelize_meta ORDER BY name ASC;');
  return new Set(rows.map((row) => row.name));
};

const recordMigration = async (name, transaction) => {
  await sequelize.query('INSERT INTO sequelize_meta (name) VALUES (:name);', {
    replacements: { name },
    transaction
  });
};

const run = async () => {
  try {
    await sequelize.authenticate();
    await ensureMetaTable();

    const applied = await appliedMigrationNames();
    const files = fs
      .readdirSync(migrationsDir)
      .filter((file) => file.endsWith('.js'))
      .sort();

    for (const file of files) {
      if (applied.has(file)) continue;

      const migration = require(path.join(migrationsDir, file));
      await sequelize.transaction(async (transaction) => {
        await migration.up(sequelize.getQueryInterface(), Sequelize, transaction);
        await recordMigration(file, transaction);
      });
      console.log(`Applied migration: ${file}`);
    }

    console.log('Database migrations are up to date.');
    await sequelize.close();
  } catch (error) {
    console.error('Migration failed:', error);
    await sequelize.close();
    process.exit(1);
  }
};

run();
