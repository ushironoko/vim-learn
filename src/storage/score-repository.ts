import type { Database } from "bun:sqlite";
import type { ScoreRecord } from "../types/index.ts";

export type ScoreRepository = {
	readonly save: (record: ScoreRecord) => void;
	readonly getByMode: (mode: string) => readonly ScoreRecord[];
	readonly getTopScores: (limit?: number) => readonly ScoreRecord[];
	readonly getAll: () => readonly ScoreRecord[];
};

export const createScoreRepository = (db: Database): ScoreRepository => {
	const save = (record: ScoreRecord): void => {
		try {
			const query = db.query(`
				INSERT INTO scores (mode, category, score, accuracy, time_seconds, created_at)
				VALUES ($mode, $category, $score, $accuracy, $timeSeconds, $createdAt)
			`);
			query.run({
				$mode: record.mode,
				$category: record.category ?? null,
				$score: record.score,
				$accuracy: record.accuracy,
				$timeSeconds: record.timeSeconds,
				$createdAt: record.createdAt,
			});
		} catch (error) {
			throw new Error("Failed to save score", { cause: error });
		}
	};

	const getByMode = (mode: string): readonly ScoreRecord[] => {
		try {
			const query = db.query(
				"SELECT * FROM scores WHERE mode = $mode ORDER BY score DESC",
			);
			const results = query.all({ $mode: mode }) as Array<{
				mode: string;
				category: string | null;
				score: number;
				accuracy: number;
				time_seconds: number;
				created_at: string;
			}>;
			return results.map((r) => ({
				mode: r.mode,
				category: r.category ?? undefined,
				score: r.score,
				accuracy: r.accuracy,
				timeSeconds: r.time_seconds,
				createdAt: r.created_at,
			}));
		} catch (error) {
			throw new Error("Failed to get scores by mode", { cause: error });
		}
	};

	const getTopScores = (limit = 10): readonly ScoreRecord[] => {
		try {
			const query = db.query(
				"SELECT * FROM scores ORDER BY score DESC LIMIT $limit",
			);
			const results = query.all({ $limit: limit }) as Array<{
				mode: string;
				category: string | null;
				score: number;
				accuracy: number;
				time_seconds: number;
				created_at: string;
			}>;
			return results.map((r) => ({
				mode: r.mode,
				category: r.category ?? undefined,
				score: r.score,
				accuracy: r.accuracy,
				timeSeconds: r.time_seconds,
				createdAt: r.created_at,
			}));
		} catch (error) {
			throw new Error("Failed to get top scores", { cause: error });
		}
	};

	const getAll = (): readonly ScoreRecord[] => {
		try {
			const query = db.query("SELECT * FROM scores ORDER BY created_at DESC");
			const results = query.all() as Array<{
				mode: string;
				category: string | null;
				score: number;
				accuracy: number;
				time_seconds: number;
				created_at: string;
			}>;
			return results.map((r) => ({
				mode: r.mode,
				category: r.category ?? undefined,
				score: r.score,
				accuracy: r.accuracy,
				timeSeconds: r.time_seconds,
				createdAt: r.created_at,
			}));
		} catch (error) {
			throw new Error("Failed to get all scores", { cause: error });
		}
	};

	return { save, getByMode, getTopScores, getAll };
};
