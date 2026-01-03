import type { Lesson } from "../../types/index.ts";

export const editingLesson: Lesson = {
	id: "editing",
	title: "編集操作",
	description: "ヤンク、ペースト、削除、アンドゥを学びます",
	category: "basic",
	steps: [
		// まずヤンク・ペースト（非破壊的操作）から
		{
			instruction: "yyと入力して現在の行をヤンク(コピー)してください",
			expectedInput: ["y", "y"],
			hint: "y=yank(引っ張る=コピー)、yy で行をヤンク",
			initialText: "Line 1: Copy me!\nLine 2: Hello\nLine 3: World",
		},
		{
			instruction: "pを押して下にペーストしてください",
			expectedInput: "p",
			hint: "p=put(置く)=ペースト、カーソルの下に貼り付け",
		},
		{
			instruction: "Pを押して上にペーストしてください",
			expectedInput: "P",
			hint: "大文字のPはカーソルの上にペースト",
		},
		// 次に削除操作
		{
			instruction: "xを押してカーソル下の文字を削除してください",
			expectedInput: "x",
			hint: "xは文字を「バツ印」で消すイメージです",
		},
		{
			instruction: "dwと入力して単語を削除してください",
			expectedInput: ["d", "w"],
			hint: "d=delete, w=word → 単語を削除",
		},
		{
			instruction: "ddと入力して行全体を削除してください",
			expectedInput: ["d", "d"],
			hint: "dd = delete + delete で行削除（レジスタにも保存される）",
		},
		// 削除した行をペーストして復元できることを学ぶ
		{
			instruction: "pを押して削除した行をペーストしてください",
			expectedInput: "p",
			hint: "ddで削除した行もレジスタに入るので、pで復元できます",
		},
		// 最後にアンドゥ
		{
			instruction: "uを押してアンドゥ(元に戻す)してください",
			expectedInput: "u",
			hint: "u=undo、操作を取り消します",
		},
	],
};
