import type { KeybindDefinition } from "../types/index.ts";

export const keybinds: readonly KeybindDefinition[] = [
	// 基本移動 (motion)
	{
		key: "h",
		description: "左に移動",
		category: "motion",
		mode: "normal",
		difficulty: 1,
	},
	{
		key: "j",
		description: "下に移動",
		category: "motion",
		mode: "normal",
		difficulty: 1,
	},
	{
		key: "k",
		description: "上に移動",
		category: "motion",
		mode: "normal",
		difficulty: 1,
	},
	{
		key: "l",
		description: "右に移動",
		category: "motion",
		mode: "normal",
		difficulty: 1,
	},
	{
		key: "w",
		description: "次の単語の先頭へ",
		category: "motion",
		mode: "normal",
		difficulty: 1,
	},
	{
		key: "b",
		description: "前の単語の先頭へ",
		category: "motion",
		mode: "normal",
		difficulty: 1,
	},
	{
		key: "e",
		description: "単語の末尾へ",
		category: "motion",
		mode: "normal",
		difficulty: 2,
	},
	{
		key: "0",
		description: "行頭へ",
		category: "motion",
		mode: "normal",
		difficulty: 1,
	},
	{
		key: "$",
		description: "行末へ",
		category: "motion",
		mode: "normal",
		difficulty: 1,
	},
	{
		key: "^",
		description: "最初の非空白文字へ",
		category: "motion",
		mode: "normal",
		difficulty: 2,
	},
	{
		key: "gg",
		description: "ファイル先頭へ",
		category: "motion",
		mode: "normal",
		difficulty: 2,
	},
	{
		key: "G",
		description: "ファイル末尾へ",
		category: "motion",
		mode: "normal",
		difficulty: 2,
	},

	// モード切替 (mode)
	{
		key: "i",
		description: "インサートモード (カーソル前)",
		category: "mode",
		mode: "normal",
		difficulty: 1,
	},
	{
		key: "a",
		description: "インサートモード (カーソル後)",
		category: "mode",
		mode: "normal",
		difficulty: 1,
	},
	{
		key: "I",
		description: "インサートモード (行頭)",
		category: "mode",
		mode: "normal",
		difficulty: 2,
	},
	{
		key: "A",
		description: "インサートモード (行末)",
		category: "mode",
		mode: "normal",
		difficulty: 2,
	},
	{
		key: "o",
		description: "下に新しい行を挿入",
		category: "mode",
		mode: "normal",
		difficulty: 2,
	},
	{
		key: "O",
		description: "上に新しい行を挿入",
		category: "mode",
		mode: "normal",
		difficulty: 2,
	},
	{
		key: "v",
		description: "ビジュアルモード",
		category: "mode",
		mode: "normal",
		difficulty: 2,
	},
	{
		key: "V",
		description: "ビジュアル行モード",
		category: "mode",
		mode: "normal",
		difficulty: 2,
	},
	{
		key: "Escape",
		description: "ノーマルモードに戻る",
		category: "mode",
		mode: "insert",
		difficulty: 1,
	},

	// 編集操作 (edit)
	{
		key: "x",
		description: "カーソル下の文字を削除",
		category: "edit",
		mode: "normal",
		difficulty: 1,
	},
	{
		key: "X",
		description: "カーソル前の文字を削除",
		category: "edit",
		mode: "normal",
		difficulty: 2,
	},
	{
		key: "dd",
		description: "行を削除",
		category: "edit",
		mode: "normal",
		difficulty: 1,
	},
	{
		key: "dw",
		description: "単語を削除",
		category: "edit",
		mode: "normal",
		difficulty: 1,
	},
	{
		key: "d$",
		description: "行末まで削除",
		category: "edit",
		mode: "normal",
		difficulty: 2,
	},
	{
		key: "yy",
		description: "行をヤンク (コピー)",
		category: "edit",
		mode: "normal",
		difficulty: 1,
	},
	{
		key: "yw",
		description: "単語をヤンク",
		category: "edit",
		mode: "normal",
		difficulty: 2,
	},
	{
		key: "p",
		description: "カーソル後にペースト",
		category: "edit",
		mode: "normal",
		difficulty: 1,
	},
	{
		key: "P",
		description: "カーソル前にペースト",
		category: "edit",
		mode: "normal",
		difficulty: 2,
	},
	{
		key: "u",
		description: "アンドゥ",
		category: "edit",
		mode: "normal",
		difficulty: 1,
	},

	// 検索 (search)
	{
		key: "/",
		description: "前方検索",
		category: "search",
		mode: "normal",
		difficulty: 2,
	},
	{
		key: "?",
		description: "後方検索",
		category: "search",
		mode: "normal",
		difficulty: 3,
	},
	{
		key: "n",
		description: "次の検索結果へ",
		category: "search",
		mode: "normal",
		difficulty: 2,
	},
	{
		key: "N",
		description: "前の検索結果へ",
		category: "search",
		mode: "normal",
		difficulty: 2,
	},
] as const;

export const getKeybindsByCategory = (
	category: KeybindDefinition["category"],
): readonly KeybindDefinition[] => {
	return keybinds.filter((k) => k.category === category);
};

export const getKeybindsByDifficulty = (
	difficulty: 1 | 2 | 3,
): readonly KeybindDefinition[] => {
	return keybinds.filter((k) => k.difficulty <= difficulty);
};

export const getBeginnerKeybinds = (): readonly KeybindDefinition[] => {
	return keybinds.filter((k) => k.difficulty === 1);
};
