export type Challenge = {
	readonly id: string;
	readonly title: string;
	readonly description: string;
	readonly initialText: string;
	readonly targetText: string;
	readonly hints: readonly string[];
	readonly difficulty: 1 | 2 | 3;
};

export const challenges: readonly Challenge[] = [
	{
		id: "delete-char",
		title: "文字を削除",
		description: "余分な文字を削除してください",
		initialText: "Helllo World",
		targetText: "Hello World",
		hints: ["xで文字を削除できます", "lでカーソルを右に移動"],
		difficulty: 1,
	},
	{
		id: "delete-word",
		title: "単語を削除",
		description: "「extra」という単語を削除してください",
		initialText: "Hello extra World",
		targetText: "Hello World",
		hints: ["wで次の単語に移動", "dwで単語を削除"],
		difficulty: 1,
	},
	{
		id: "swap-words",
		title: "単語を入れ替え",
		description: "「World Hello」を「Hello World」に直してください",
		initialText: "World Hello",
		targetText: "Hello World",
		hints: ["dwで単語を削除", "wで移動", "Pでカーソル前にペースト"],
		difficulty: 2,
	},
	{
		id: "delete-line",
		title: "行を削除",
		description: "2行目を削除してください",
		initialText: "Line 1\nDelete me\nLine 3",
		targetText: "Line 1\nLine 3",
		hints: ["jで下に移動", "ddで行を削除"],
		difficulty: 1,
	},
	{
		id: "duplicate-line",
		title: "行を複製",
		description: "1行目を複製してください",
		initialText: "Copy this line\nKeep this",
		targetText: "Copy this line\nCopy this line\nKeep this",
		hints: ["yyで行をヤンク", "pで下にペースト"],
		difficulty: 1,
	},
	{
		id: "move-line",
		title: "行を移動",
		description: "「Move me」を最後に移動してください",
		initialText: "Move me\nStay here\nStay here too",
		targetText: "Stay here\nStay here too\nMove me",
		hints: ["ddで行を削除（カット）", "Gで最後に移動", "pでペースト"],
		difficulty: 2,
	},
];

export const getChallengesByDifficulty = (
	difficulty: 1 | 2 | 3,
): readonly Challenge[] => {
	return challenges.filter((c) => c.difficulty <= difficulty);
};

export const getRandomChallenge = (
	difficulty?: 1 | 2 | 3,
): Challenge | undefined => {
	const filtered = difficulty
		? challenges.filter((c) => c.difficulty === difficulty)
		: challenges;
	return filtered[Math.floor(Math.random() * filtered.length)];
};
