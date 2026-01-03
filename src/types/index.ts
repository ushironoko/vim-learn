// Vimモード
export type VimMode = "normal" | "insert" | "visual" | "visual-line";

// キーバインドカテゴリ
export type KeybindCategory = "motion" | "mode" | "edit" | "search" | "other";

// キーバインド定義
export type KeybindDefinition = {
	readonly key: string;
	readonly description: string;
	readonly category: KeybindCategory;
	readonly mode: VimMode;
	readonly difficulty: 1 | 2 | 3;
};

// エディタの状態
export type EditorState = {
	readonly lines: readonly string[];
	readonly cursor: { readonly row: number; readonly col: number };
	readonly mode: VimMode;
	readonly commandBuffer: string;
	readonly registers: Record<string, string>;
};

// レッスンのステップ
export type LessonStep = {
	readonly instruction: string;
	readonly expectedInput: string | readonly string[];
	readonly hint?: string;
	readonly initialText?: string;
	readonly validate?: (state: EditorState) => boolean;
};

// レッスン
export type Lesson = {
	readonly id: string;
	readonly title: string;
	readonly description: string;
	readonly category: "basic" | "intermediate" | "advanced";
	readonly steps: readonly LessonStep[];
};

// アプリの画面
export type AppScreen =
	| "menu"
	| "keybind"
	| "typing"
	| "tutorial"
	| "tutorial-lesson"
	| "stats";

// 進捗レコード
export type ProgressRecord = {
	readonly lessonId: string;
	readonly stepIndex: number;
	readonly completedAt: string;
	readonly timeSpentSeconds: number;
	readonly mistakes: number;
};

// スコアレコード
export type ScoreRecord = {
	readonly mode: string;
	readonly category?: string;
	readonly score: number;
	readonly accuracy: number;
	readonly timeSeconds: number;
	readonly createdAt: string;
};
