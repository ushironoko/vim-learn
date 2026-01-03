import type { Database } from "bun:sqlite";
import type { ProgressRecord } from "../types/index.ts";

export type ProgressRepository = {
	readonly save: (record: ProgressRecord) => void;
	readonly getByLesson: (lessonId: string) => readonly ProgressRecord[];
	readonly getCompletedLessons: () => readonly string[];
	readonly getTotalProgress: () => { completed: number; total: number };
	readonly getAll: () => readonly ProgressRecord[];
};

export const createProgressRepository = (db: Database): ProgressRepository => {
	const save = (record: ProgressRecord): void => {
		try {
			const query = db.query(`
				INSERT OR REPLACE INTO progress (lesson_id, step_index, completed_at, time_spent_seconds, mistakes)
				VALUES ($lessonId, $stepIndex, $completedAt, $timeSpentSeconds, $mistakes)
			`);
			query.run({
				$lessonId: record.lessonId,
				$stepIndex: record.stepIndex,
				$completedAt: record.completedAt,
				$timeSpentSeconds: record.timeSpentSeconds,
				$mistakes: record.mistakes,
			});
		} catch (error) {
			throw new Error("Failed to save progress", { cause: error });
		}
	};

	const getByLesson = (lessonId: string): readonly ProgressRecord[] => {
		try {
			const query = db.query(
				"SELECT * FROM progress WHERE lesson_id = $lessonId ORDER BY step_index",
			);
			const results = query.all({ $lessonId: lessonId }) as Array<{
				lesson_id: string;
				step_index: number;
				completed_at: string;
				time_spent_seconds: number;
				mistakes: number;
			}>;
			return results.map((r) => ({
				lessonId: r.lesson_id,
				stepIndex: r.step_index,
				completedAt: r.completed_at,
				timeSpentSeconds: r.time_spent_seconds,
				mistakes: r.mistakes,
			}));
		} catch (error) {
			throw new Error("Failed to get progress by lesson", { cause: error });
		}
	};

	const getCompletedLessons = (): readonly string[] => {
		try {
			const query = db.query(
				"SELECT DISTINCT lesson_id FROM progress ORDER BY lesson_id",
			);
			const results = query.all() as Array<{ lesson_id: string }>;
			return results.map((r) => r.lesson_id);
		} catch (error) {
			throw new Error("Failed to get completed lessons", { cause: error });
		}
	};

	const getTotalProgress = (): { completed: number; total: number } => {
		try {
			const query = db.query("SELECT COUNT(*) as count FROM progress");
			const result = query.get() as { count: number } | null;
			return {
				completed: result?.count ?? 0,
				total: 0, // Total should be calculated from lessons
			};
		} catch (error) {
			throw new Error("Failed to get total progress", { cause: error });
		}
	};

	const getAll = (): readonly ProgressRecord[] => {
		try {
			const query = db.query(
				"SELECT * FROM progress ORDER BY completed_at DESC",
			);
			const results = query.all() as Array<{
				lesson_id: string;
				step_index: number;
				completed_at: string;
				time_spent_seconds: number;
				mistakes: number;
			}>;
			return results.map((r) => ({
				lessonId: r.lesson_id,
				stepIndex: r.step_index,
				completedAt: r.completed_at,
				timeSpentSeconds: r.time_spent_seconds,
				mistakes: r.mistakes,
			}));
		} catch (error) {
			throw new Error("Failed to get all progress", { cause: error });
		}
	};

	return { save, getByLesson, getCompletedLessons, getTotalProgress, getAll };
};
