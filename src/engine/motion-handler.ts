import type { EditorState } from "../types/index.ts";

type Motion = {
	readonly name: string;
	readonly execute: (state: EditorState, count?: number) => EditorState;
};

const getCurrentLineLength = (state: EditorState): number => {
	const line = state.lines[state.cursor.row];
	return line ? line.length : 0;
};

const clampCol = (col: number, lineLength: number): number => {
	if (lineLength === 0) return 0;
	return Math.max(0, Math.min(col, lineLength - 1));
};

const clampRow = (row: number, totalLines: number): number => {
	return Math.max(0, Math.min(row, totalLines - 1));
};

// 単語の境界を見つける (w motion)
const findNextWordStart = (line: string, col: number): number => {
	let pos = col;
	const len = line.length;

	// 現在の単語をスキップ
	while (pos < len && /\w/.test(line[pos] ?? "")) {
		pos++;
	}
	// 空白をスキップ
	while (pos < len && /\s/.test(line[pos] ?? "")) {
		pos++;
	}
	// 非単語文字をスキップ
	while (pos < len && !/\w|\s/.test(line[pos] ?? "")) {
		pos++;
	}

	return pos >= len ? len - 1 : pos;
};

// 前の単語の先頭を見つける (b motion)
const findPrevWordStart = (line: string, col: number): number => {
	let pos = col - 1;

	// 空白をスキップ
	while (pos > 0 && /\s/.test(line[pos] ?? "")) {
		pos--;
	}
	// 単語の先頭を見つける
	while (pos > 0 && /\w/.test(line[pos - 1] ?? "")) {
		pos--;
	}

	return Math.max(0, pos);
};

// 単語の末尾を見つける (e motion)
const findWordEnd = (line: string, col: number): number => {
	let pos = col + 1;
	const len = line.length;

	// 空白をスキップ
	while (pos < len && /\s/.test(line[pos] ?? "")) {
		pos++;
	}
	// 単語の末尾を見つける
	while (pos < len - 1 && /\w/.test(line[pos + 1] ?? "")) {
		pos++;
	}

	return Math.min(pos, len - 1);
};

export const motions: Record<string, Motion> = {
	h: {
		name: "left",
		execute: (state, count = 1) => ({
			...state,
			cursor: {
				...state.cursor,
				col: clampCol(state.cursor.col - count, getCurrentLineLength(state)),
			},
		}),
	},
	j: {
		name: "down",
		execute: (state, count = 1) => {
			const newRow = clampRow(state.cursor.row + count, state.lines.length);
			const newLine = state.lines[newRow] ?? "";
			return {
				...state,
				cursor: {
					row: newRow,
					col: clampCol(state.cursor.col, newLine.length),
				},
			};
		},
	},
	k: {
		name: "up",
		execute: (state, count = 1) => {
			const newRow = clampRow(state.cursor.row - count, state.lines.length);
			const newLine = state.lines[newRow] ?? "";
			return {
				...state,
				cursor: {
					row: newRow,
					col: clampCol(state.cursor.col, newLine.length),
				},
			};
		},
	},
	l: {
		name: "right",
		execute: (state, count = 1) => ({
			...state,
			cursor: {
				...state.cursor,
				col: clampCol(state.cursor.col + count, getCurrentLineLength(state)),
			},
		}),
	},
	w: {
		name: "word-forward",
		execute: (state, count = 1) => {
			let newState = state;
			for (let i = 0; i < count; i++) {
				const line = newState.lines[newState.cursor.row] ?? "";
				const newCol = findNextWordStart(line, newState.cursor.col);

				// 行末に達したら次の行へ
				if (
					newCol >= line.length - 1 &&
					newState.cursor.row < newState.lines.length - 1
				) {
					newState = {
						...newState,
						cursor: { row: newState.cursor.row + 1, col: 0 },
					};
				} else {
					newState = {
						...newState,
						cursor: { ...newState.cursor, col: newCol },
					};
				}
			}
			return newState;
		},
	},
	b: {
		name: "word-backward",
		execute: (state, count = 1) => {
			let newState = state;
			for (let i = 0; i < count; i++) {
				const line = newState.lines[newState.cursor.row] ?? "";
				const newCol = findPrevWordStart(line, newState.cursor.col);

				// 行頭に達したら前の行へ
				if (
					newCol === 0 &&
					newState.cursor.col === 0 &&
					newState.cursor.row > 0
				) {
					const prevLine = newState.lines[newState.cursor.row - 1] ?? "";
					newState = {
						...newState,
						cursor: {
							row: newState.cursor.row - 1,
							col: Math.max(0, prevLine.length - 1),
						},
					};
				} else {
					newState = {
						...newState,
						cursor: { ...newState.cursor, col: newCol },
					};
				}
			}
			return newState;
		},
	},
	e: {
		name: "word-end",
		execute: (state, count = 1) => {
			let newState = state;
			for (let i = 0; i < count; i++) {
				const line = newState.lines[newState.cursor.row] ?? "";
				const newCol = findWordEnd(line, newState.cursor.col);
				newState = {
					...newState,
					cursor: { ...newState.cursor, col: newCol },
				};
			}
			return newState;
		},
	},
	"0": {
		name: "line-start",
		execute: (state) => ({
			...state,
			cursor: { ...state.cursor, col: 0 },
		}),
	},
	"^": {
		name: "first-non-blank",
		execute: (state) => {
			const line = state.lines[state.cursor.row] ?? "";
			const match = line.match(/^\s*/);
			const col = match ? match[0].length : 0;
			return {
				...state,
				cursor: { ...state.cursor, col: Math.min(col, line.length - 1) },
			};
		},
	},
	$: {
		name: "line-end",
		execute: (state) => ({
			...state,
			cursor: {
				...state.cursor,
				col: Math.max(0, getCurrentLineLength(state) - 1),
			},
		}),
	},
	gg: {
		name: "first-line",
		execute: (state) => {
			const firstLine = state.lines[0] ?? "";
			return {
				...state,
				cursor: {
					row: 0,
					col: clampCol(state.cursor.col, firstLine.length),
				},
			};
		},
	},
	G: {
		name: "last-line",
		execute: (state) => {
			const lastRow = state.lines.length - 1;
			const lastLine = state.lines[lastRow] ?? "";
			return {
				...state,
				cursor: {
					row: lastRow,
					col: clampCol(state.cursor.col, lastLine.length),
				},
			};
		},
	},
};

export const executeMotion = (
	state: EditorState,
	motionKey: string,
	count = 1,
): EditorState | null => {
	const motion = motions[motionKey];
	if (!motion) return null;
	return motion.execute(state, count);
};
