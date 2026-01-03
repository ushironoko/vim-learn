import type { Lesson } from "../../types/index.ts";

export const basicMotionLesson: Lesson = {
	id: "basic-motion",
	title: "基本移動",
	description: "hjklを使ったカーソル移動を学びます",
	category: "basic",
	steps: [
		{
			instruction: "jを押して1行下に移動してください",
			expectedInput: "j",
			hint: "jは下向き矢印のように見えます",
			initialText: "Line 1\nLine 2\nLine 3\nLine 4",
		},
		{
			instruction: "kを押して1行上に移動してください",
			expectedInput: "k",
			hint: "kはjの反対です",
		},
		{
			instruction: "lを押して右に移動してください",
			expectedInput: "l",
			hint: "lは右端にあります",
		},
		{
			instruction: "hを押して左に移動してください",
			expectedInput: "h",
			hint: "hは左端にあります",
		},
		{
			instruction: "3jと入力して3行下に移動してください",
			expectedInput: ["3", "j"],
			hint: "数字 + モーションで繰り返し実行できます",
		},
		{
			instruction: "wを押して次の単語に移動してください",
			expectedInput: "w",
			hint: "wはword(単語)の頭文字です",
			initialText: "hello world vim editor",
		},
		{
			instruction: "bを押して前の単語に移動してください",
			expectedInput: "b",
			hint: "bはback(戻る)の頭文字です",
		},
		{
			instruction: "0を押して行頭に移動してください",
			expectedInput: "0",
			hint: "0は「ゼロ」、つまり行の開始位置です",
		},
		{
			instruction: "$を押して行末に移動してください",
			expectedInput: "$",
			hint: "$は行の終端を表します",
		},
		{
			instruction: "ggを押してファイルの先頭に移動してください",
			expectedInput: ["g", "g"],
			hint: "ggはgo to top",
		},
	],
};
