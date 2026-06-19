import { open, Database } from 'sqlite';
import sqlite3 from 'sqlite3';
import path from 'path';

let db: Database | null = null;

export async function getDatabase(): Promise<Database> {
  if (db) return db;
  
  // Save database.sqlite in the root of the backend folder
  const dbPath = path.resolve(__dirname, '../../database.sqlite');
  
  db = await open({
    filename: dbPath,
    driver: sqlite3.Database
  });

  // Enable foreign keys support
  await db.exec('PRAGMA foreign_keys = ON;');
  
  return db;
}
