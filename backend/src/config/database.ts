// src/config/database.ts
import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

// Expect DATABASE_URL in the form: postgres://user:password@host:port/dbname
const databaseUrl = process.env.DATABASE_URL || 'postgres://postgres:placeholder_password@localhost:5432/lmsdb';

export const sequelize = new Sequelize(databaseUrl, {
  dialect: 'postgres',
  logging: false,
});

export const connectDb = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Connected to PostgreSQL via Sequelize');
  } catch (err) {
    console.error('❌ Unable to connect to the database:', err);
    process.exit(1);
  }
};
