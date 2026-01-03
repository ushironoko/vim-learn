import type { EditorState } from "../types/index.ts";

type OperatorResult = {
	readonly state: EditorState;
	readonly deletedText?: string;
};

// 現在の文字を削除 (x)
export const deleteChar = (state: EditorState): OperatorResult => {
	const line = state.lines[state.cursor.row] ?? "";
	if (line.length === 0) {
		return { state };
	}

	const deletedChar = line[state.cursor.col] ?? "";
	const newLine =
		line.slice(0, state.cursor.col) + line.slice(state.cursor.col + 1);

	const newLines = [...state.lines];
	newLines[state.cursor.row] = newLine;

	const newCol = Math.min(state.cursor.col, Math.max(0, newLine.length - 1));

	return {
		state: {
			...state,
			lines: newLines,
			cursor: { ...state.cursor, col: newCol },
			registers: { ...state.registers, '"': deletedChar },
		},
		deletedText: deletedChar,
	};
};

// 前の文字を削除 (X)
export const deleteCharBefore = (state: EditorState): OperatorResult => {
	if (state.cursor.col === 0) {
		return { state };
	}

	const line = state.lines[state.cursor.row] ?? "";
	const deletedChar = line[state.cursor.col - 1] ?? "";
	const newLine =
		line.slice(0, state.cursor.col - 1) + line.slice(state.cursor.col);

	const newLines = [...state.lines];
	newLines[state.cursor.row] = newLine;

	return {
		state: {
			...state,
			lines: newLines,
			cursor: { ...state.cursor, col: state.cursor.col - 1 },
			registers: { ...state.registers, '"': deletedChar },
		},
		deletedText: deletedChar,
	};
};

// 単語を削除 (dw)
export const deleteWord = (state: EditorState): OperatorResult => {
	const line = state.lines[state.cursor.row] ?? "";
	let endCol = state.cursor.col;

	// 現在の単語をスキップ
	while (endCol < line.length && /\w/.test(line[endCol] ?? "")) {
		endCol++;
	}
	// 空白をスキップ
	while (endCol < line.length && /\s/.test(line[endCol] ?? "")) {
		endCol++;
	}

	const deletedText = line.slice(state.cursor.col, endCol);
	const newLine = line.slice(0, state.cursor.col) + line.slice(endCol);

	const newLines = [...state.lines];
	newLines[state.cursor.row] = newLine;

	const newCol = Math.min(state.cursor.col, Math.max(0, newLine.length - 1));

	return {
		state: {
			...state,
			lines: newLines,
			cursor: { ...state.cursor, col: newCol },
			registers: { ...state.registers, '"': deletedText },
		},
		deletedText,
	};
};

// 行末まで削除 (d$ or D)
export const deleteToLineEnd = (state: EditorState): OperatorResult => {
	const line = state.lines[state.cursor.row] ?? "";
	const deletedText = line.slice(state.cursor.col);
	const newLine = line.slice(0, state.cursor.col);

	const newLines = [...state.lines];
	newLines[state.cursor.row] = newLine;

	const newCol = Math.max(0, newLine.length - 1);

	return {
		state: {
			...state,
			lines: newLines,
			cursor: { ...state.cursor, col: newCol },
			registers: { ...state.registers, '"': deletedText },
		},
		deletedText,
	};
};

// 行全体を削除 (dd)
export const deleteLine = (state: EditorState): OperatorResult => {
	const deletedText = state.lines[state.cursor.row] ?? "";
	const newLines = state.lines.filter((_, i) => i !== state.cursor.row);

	// 最後の行を削除した場合は空の行を追加
	if (newLines.length === 0) {
		newLines.push("");
	}

	const newRow = Math.min(state.cursor.row, newLines.length - 1);
	const newLine = newLines[newRow] ?? "";

	return {
		state: {
			...state,
			lines: newLines,
			cursor: {
				row: newRow,
				col: Math.min(state.cursor.col, Math.max(0, newLine.length - 1)),
			},
			registers: { ...state.registers, '"': deletedText },
		},
		deletedText,
	};
};

// 単語をヤンク (yw)
export const yankWord = (state: EditorState): OperatorResult => {
	const line = state.lines[state.cursor.row] ?? "";
	let endCol = state.cursor.col;

	while (endCol < line.length && /\w/.test(line[endCol] ?? "")) {
		endCol++;
	}

	const yankedText = line.slice(state.cursor.col, endCol);

	return {
		state: {
			...state,
			registers: { ...state.registers, '"': yankedText },
		},
		deletedText: yankedText,
	};
};

// 行をヤンク (yy)
export const yankLine = (state: EditorState): OperatorResult => {
	const yankedText = state.lines[state.cursor.row] ?? "";

	return {
		state: {
			...state,
			registers: { ...state.registers, '"': yankedText },
		},
		deletedText: yankedText,
	};
};

// ペースト (p - after cursor)
export const pasteAfter = (state: EditorState): OperatorResult => {
	const textToPaste = state.registers['"'] ?? "";
	if (!textToPaste) {
		return { state };
	}

	const line = state.lines[state.cursor.row] ?? "";
	const newLine =
		line.slice(0, state.cursor.col + 1) +
		textToPaste +
		line.slice(state.cursor.col + 1);

	const newLines = [...state.lines];
	newLines[state.cursor.row] = newLine;

	return {
		state: {
			...state,
			lines: newLines,
			cursor: { ...state.cursor, col: state.cursor.col + textToPaste.length },
		},
	};
};

// ペースト (P - before cursor)
export const pasteBefore = (state: EditorState): OperatorResult => {
	const textToPaste = state.registers['"'] ?? "";
	if (!textToPaste) {
		return { state };
	}

	const line = state.lines[state.cursor.row] ?? "";
	const newLine =
		line.slice(0, state.cursor.col) +
		textToPaste +
		line.slice(state.cursor.col);

	const newLines = [...state.lines];
	newLines[state.cursor.row] = newLine;

	return {
		state: {
			...state,
			lines: newLines,
			cursor: {
				...state.cursor,
				col: state.cursor.col + textToPaste.length - 1,
			},
		},
	};
};

// 文字を挿入
export const insertChar = (
	state: EditorState,
	char: string,
): OperatorResult => {
	const line = state.lines[state.cursor.row] ?? "";
	const newLine =
		line.slice(0, state.cursor.col) + char + line.slice(state.cursor.col);

	const newLines = [...state.lines];
	newLines[state.cursor.row] = newLine;

	return {
		state: {
			...state,
			lines: newLines,
			cursor: { ...state.cursor, col: state.cursor.col + 1 },
		},
	};
};

// バックスペース (insert mode)
export const backspace = (state: EditorState): OperatorResult => {
	if (state.cursor.col === 0) {
		// 行頭の場合、前の行と結合
		if (state.cursor.row === 0) {
			return { state };
		}

		const prevLine = state.lines[state.cursor.row - 1] ?? "";
		const currentLine = state.lines[state.cursor.row] ?? "";
		const newLine = prevLine + currentLine;

		const newLines = state.lines.filter((_, i) => i !== state.cursor.row);
		newLines[state.cursor.row - 1] = newLine;

		return {
			state: {
				...state,
				lines: newLines,
				cursor: { row: state.cursor.row - 1, col: prevLine.length },
			},
		};
	}

	const line = state.lines[state.cursor.row] ?? "";
	const newLine =
		line.slice(0, state.cursor.col - 1) + line.slice(state.cursor.col);

	const newLines = [...state.lines];
	newLines[state.cursor.row] = newLine;

	return {
		state: {
			...state,
			lines: newLines,
			cursor: { ...state.cursor, col: state.cursor.col - 1 },
		},
	};
};
