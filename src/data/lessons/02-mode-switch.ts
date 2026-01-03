import type { Lesson } from "../../types/index.ts";

export const modeSwitchLesson: Lesson = {
	id: "mode-switch",
	title: "モード切替",
	description: "Vimのモード切替を学びます",
	category: "basic",
	steps: [
		{
			instruction: "iを押してインサートモードに入ってください",
			expectedInput: "i",
			hint: "iはinsert(挿入)の頭文字です",
			initialText: "Hello Vim",
		},
		{
			instruction: "Escを押してノーマルモードに戻ってください",
			expectedInput: "Escape",
			hint: "Escapeキーでノーマルモードに戻ります",
		},
		{
			instruction:
				"aを押してカーソルの後ろからインサートモードに入ってください",
			expectedInput: "a",
			hint: "aはappend(追加)の頭文字です",
		},
		{
			instruction: "Escを押してノーマルモードに戻ってください",
			expectedInput: "Escape",
			hint: "Escapeキーでノーマルモードに戻ります",
		},
		{
			instruction: "Iを押して行頭からインサートモードに入ってください",
			expectedInput: "I",
			hint: "大文字のIは行頭でインサートモードを開始します",
		},
		{
			instruction: "Escを押してノーマルモードに戻ってください",
			expectedInput: "Escape",
			hint: "Escapeキーでノーマルモードに戻ります",
		},
		{
			instruction: "Aを押して行末からインサートモードに入ってください",
			expectedInput: "A",
			hint: "大文字のAは行末でインサートモードを開始します",
		},
		{
			instruction: "Escを押してノーマルモードに戻ってください",
			expectedInput: "Escape",
			hint: "Escapeキーでノーマルモードに戻ります",
		},
	],
};
