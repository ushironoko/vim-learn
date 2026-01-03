import type { EditorState, VimMode } from "../types/index.ts";
import { executeMotion } from "./motion-handler.ts";
import {
	backspace,
	deleteChar,
	deleteCharBefore,
	deleteLine,
	deleteToLineEnd,
	deleteWord,
	insertChar,
	pasteAfter,
	pasteBefore,
	yankLine,
	yankWord,
} from "./text-operator.ts";

type SimulatorResult = {
	readonly state: EditorState;
	readonly success: boolean;
	readonly error?: string;
};

const createInitialState = (text: string): EditorState => {
	const lines = text.split("\n");
	return {
		lines: lines.length > 0 ? lines : [""],
		cursor: { row: 0, col: 0 },
		mode: "normal",
		commandBuffer: "",
		registers: {},
	};
};

const switchToInsertMode = (
	state: EditorState,
	position: "before" | "after" | "lineStart" | "lineEnd",
): EditorState => {
	let newCol = state.cursor.col;
	const line = state.lines[state.cursor.row] ?? "";

	switch (position) {
		case "after":
			newCol = Math.min(state.cursor.col + 1, line.length);
			break;
		case "lineStart":
			newCol = 0;
			break;
		case "lineEnd":
			newCol = line.length;
			break;
	}

	return {
		...state,
		mode: "insert",
		cursor: { ...state.cursor, col: newCol },
	};
};

const switchToNormalMode = (state: EditorState): EditorState => {
	const line = state.lines[state.cursor.row] ?? "";
	const newCol = Math.max(0, Math.min(state.cursor.col - 1, line.length - 1));

	return {
		...state,
		mode: "normal",
		cursor: { ...state.cursor, col: Math.max(0, newCol) },
		commandBuffer: "",
	};
};

const handleNormalModeInput = (
	state: EditorState,
	input: string,
): SimulatorResult => {
	const buffer = state.commandBuffer + input;

	// 数値プレフィックスをパース
	const countMatch = buffer.match(/^(\d+)/);
	const countStr = countMatch?.[1] ?? "";
	const count = countStr ? Number.parseInt(countStr, 10) : 1;
	const command = countStr ? buffer.slice(countStr.length) : buffer;

	// モード切替
	if (command === "i") {
		return {
			state: switchToInsertMode(state, "before"),
			success: true,
		};
	}
	if (command === "a") {
		return {
			state: switchToInsertMode(state, "after"),
			success: true,
		};
	}
	if (command === "I") {
		return {
			state: switchToInsertMode(state, "lineStart"),
			success: true,
		};
	}
	if (command === "A") {
		return {
			state: switchToInsertMode(state, "lineEnd"),
			success: true,
		};
	}
	if (command === "v") {
		return {
			state: { ...state, mode: "visual", commandBuffer: "" },
			success: true,
		};
	}
	if (command === "V") {
		return {
			state: { ...state, mode: "visual-line", commandBuffer: "" },
			success: true,
		};
	}

	// 単一キーモーション
	const motionKeys = ["h", "j", "k", "l", "w", "b", "e", "0", "^", "$", "G"];
	if (motionKeys.includes(command)) {
		const newState = executeMotion(state, command, count);
		if (newState) {
			return {
				state: { ...newState, commandBuffer: "" },
				success: true,
			};
		}
	}

	// gg (ファイル先頭)
	if (command === "gg") {
		const newState = executeMotion(state, "gg");
		if (newState) {
			return {
				state: { ...newState, commandBuffer: "" },
				success: true,
			};
		}
	}

	// g で始まるコマンドはバッファに保持
	if (command === "g") {
		return {
			state: { ...state, commandBuffer: buffer },
			success: true,
		};
	}

	// 削除操作
	if (command === "x") {
		const result = deleteChar(state);
		return {
			state: { ...result.state, commandBuffer: "" },
			success: true,
		};
	}
	if (command === "X") {
		const result = deleteCharBefore(state);
		return {
			state: { ...result.state, commandBuffer: "" },
			success: true,
		};
	}
	if (command === "dw") {
		let resultState = state;
		for (let i = 0; i < count; i++) {
			const result = deleteWord(resultState);
			resultState = result.state;
		}
		return {
			state: { ...resultState, commandBuffer: "" },
			success: true,
		};
	}
	if (command === "dd") {
		let resultState = state;
		for (let i = 0; i < count; i++) {
			const result = deleteLine(resultState);
			resultState = result.state;
		}
		return {
			state: { ...resultState, commandBuffer: "" },
			success: true,
		};
	}
	if (command === "d$" || command === "D") {
		const result = deleteToLineEnd(state);
		return {
			state: { ...result.state, commandBuffer: "" },
			success: true,
		};
	}

	// d で始まるコマンドはバッファに保持
	if (command === "d") {
		return {
			state: { ...state, commandBuffer: buffer },
			success: true,
		};
	}

	// ヤンク操作
	if (command === "yw") {
		const result = yankWord(state);
		return {
			state: { ...result.state, commandBuffer: "" },
			success: true,
		};
	}
	if (command === "yy") {
		const result = yankLine(state);
		return {
			state: { ...result.state, commandBuffer: "" },
			success: true,
		};
	}

	// y で始まるコマンドはバッファに保持
	if (command === "y") {
		return {
			state: { ...state, commandBuffer: buffer },
			success: true,
		};
	}

	// ペースト操作
	if (command === "p") {
		const result = pasteAfter(state);
		return {
			state: { ...result.state, commandBuffer: "" },
			success: true,
		};
	}
	if (command === "P") {
		const result = pasteBefore(state);
		return {
			state: { ...result.state, commandBuffer: "" },
			success: true,
		};
	}

	// Undo (簡易実装 - 実際にはundo履歴が必要)
	if (command === "u") {
		return {
			state: { ...state, commandBuffer: "" },
			success: true,
		};
	}

	// 不明なコマンドはバッファをクリア
	if (buffer.length > 3) {
		return {
			state: { ...state, commandBuffer: "" },
			success: false,
			error: `Unknown command: ${buffer}`,
		};
	}

	// コマンドが完成していない可能性があるのでバッファに保持
	return {
		state: { ...state, commandBuffer: buffer },
		success: true,
	};
};

const handleInsertModeInput = (
	state: EditorState,
	input: string,
	key: { escape?: boolean; backspace?: boolean; return?: boolean },
): SimulatorResult => {
	if (key.escape) {
		return {
			state: switchToNormalMode(state),
			success: true,
		};
	}

	if (key.backspace) {
		const result = backspace(state);
		return {
			state: result.state,
			success: true,
		};
	}

	if (key.return) {
		// 改行を挿入
		const line = state.lines[state.cursor.row] ?? "";
		const before = line.slice(0, state.cursor.col);
		const after = line.slice(state.cursor.col);

		const newLines = [...state.lines];
		newLines.splice(state.cursor.row, 1, before, after);

		return {
			state: {
				...state,
				lines: newLines,
				cursor: { row: state.cursor.row + 1, col: 0 },
			},
			success: true,
		};
	}

	// 通常の文字入力
	if (input.length === 1) {
		const result = insertChar(state, input);
		return {
			state: result.state,
			success: true,
		};
	}

	return { state, success: true };
};

const handleVisualModeInput = (
	state: EditorState,
	input: string,
	key: { escape?: boolean },
): SimulatorResult => {
	if (key.escape || input === "v" || input === "V") {
		return {
			state: { ...state, mode: "normal", commandBuffer: "" },
			success: true,
		};
	}

	// ビジュアルモードでも移動は可能
	const motionKeys = ["h", "j", "k", "l", "w", "b", "e", "0", "^", "$"];
	if (motionKeys.includes(input)) {
		const newState = executeMotion(state, input);
		if (newState) {
			return {
				state: newState,
				success: true,
			};
		}
	}

	return { state, success: true };
};

export type VimSimulator = {
	readonly getState: () => EditorState;
	readonly processInput: (
		input: string,
		key?: { escape?: boolean; backspace?: boolean; return?: boolean },
	) => SimulatorResult;
	readonly reset: (text?: string) => void;
	readonly setText: (text: string) => void;
};

export const createVimSimulator = (initialText: string): VimSimulator => {
	let state = createInitialState(initialText);

	const getState = (): EditorState => state;

	const processInput = (
		input: string,
		key: { escape?: boolean; backspace?: boolean; return?: boolean } = {},
	): SimulatorResult => {
		let result: SimulatorResult;

		switch (state.mode) {
			case "normal":
				if (key.escape) {
					result = { state: { ...state, commandBuffer: "" }, success: true };
				} else {
					result = handleNormalModeInput(state, input);
				}
				break;
			case "insert":
				result = handleInsertModeInput(state, input, key);
				break;
			case "visual":
			case "visual-line":
				result = handleVisualModeInput(state, input, key);
				break;
			default:
				result = { state, success: false, error: "Unknown mode" };
		}

		state = result.state;
		return result;
	};

	const reset = (text?: string): void => {
		state = createInitialState(text ?? initialText);
	};

	const setText = (text: string): void => {
		state = createInitialState(text);
	};

	return { getState, processInput, reset, setText };
};
