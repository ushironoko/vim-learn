import { Database } from "bun:sqlite";
import { existsSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const getDataDir = (): string => {
	const dataDir = join(homedir(), ".vim-learn");
	if (!existsSync(dataDir)) {
		mkdirSync(dataDir, { recursive: true });
	}
	return dataDir;
};

const initializeSchema = (db: Database): void => {
	db.run(`
		CREATE TABLE IF NOT EXISTS progress (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			lesson_id TEXT NOT NULL,
			step_index INTEGER NOT NULL,
			completed_at TEXT NOT NULL,
			time_spent_seconds INTEGER NOT NULL,
			mistakes INTEGER DEFAULT 0,
			UNIQUE(lesson_id, step_index)
		)
	`);

	db.run(`
		CREATE TABLE IF NOT EXISTS scores (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			mode TEXT NOT NULL,
			category TEXT,
			score INTEGER NOT NULL,
			accuracy REAL NOT NULL,
			time_seconds INTEGER NOT NULL,
			created_at TEXT NOT NULL
		)
	`);

	db.run(`
		CREATE TABLE IF NOT EXISTS settings (
			key TEXT PRIMARY KEY,
			value TEXT NOT NULL
		)
	`);
};

let dbInstance: Database | null = null;

export const getDatabase = (): Database => {
	if (dbInstance) {
		return dbInstance;
	}

	try {
		const dbPath = join(getDataDir(), "progress.db");
		dbInstance = new Database(dbPath, { create: true });
		dbInstance.run("PRAGMA journal_mode = WAL;");
		initializeSchema(dbInstance);
		return dbInstance;
	} catch (error) {
		throw new Error("Failed to initialize database", { cause: error });
	}
};

export const closeDatabase = (): void => {
	if (dbInstance) {
		dbInstance.close();
		dbInstance = null;
	}
};
