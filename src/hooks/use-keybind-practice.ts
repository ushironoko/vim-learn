import { useCallback, useState } from "react";
import { getBeginnerKeybinds } from "../data/keybinds.ts";
import type { KeybindDefinition } from "../types/index.ts";

type KeybindPracticeState = {
	readonly currentKeybind: KeybindDefinition | null;
	readonly currentIndex: number;
	readonly total: number;
	readonly correctCount: number;
	readonly incorrectCount: number;
	readonly isComplete: boolean;
	readonly lastInputCorrect: boolean | null;
	readonly startTime: number;
	readonly inputBuffer: string;
};

type KeybindPracticeActions = {
	readonly checkInput: (input: string) => boolean;
	readonly reset: () => void;
	readonly getAccuracy: () => number;
	readonly getElapsedSeconds: () => number;
};

const shuffleArray = <T>(array: readonly T[]): T[] => {
	const result = [...array];
	for (let i = result.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		const temp = result[i];
		result[i] = result[j] as T;
		result[j] = temp as T;
	}
	return result;
};

export const useKeybindPractice = (): [
	KeybindPracticeState,
	KeybindPracticeActions,
] => {
	const [keybinds, setKeybinds] = useState<readonly KeybindDefinition[]>(() =>
		shuffleArray(getBeginnerKeybinds()),
	);
	const [currentIndex, setCurrentIndex] = useState(0);
	const [correctCount, setCorrectCount] = useState(0);
	const [incorrectCount, setIncorrectCount] = useState(0);
	const [lastInputCorrect, setLastInputCorrect] = useState<boolean | null>(
		null,
	);
	const [startTime] = useState(() => Date.now());
	const [inputBuffer, setInputBuffer] = useState("");

	const currentKeybind = keybinds[currentIndex] ?? null;
	const isComplete = currentIndex >= keybinds.length;

	const checkInput = useCallback(
		(input: string): boolean => {
			if (!currentKeybind || isComplete) return false;

			const expectedKey = currentKeybind.key;
			const newBuffer = inputBuffer + input;

			// Escapeキーの特別処理
			if (expectedKey === "Escape" && input === "escape") {
				setCorrectCount((c) => c + 1);
				setLastInputCorrect(true);
				setCurrentIndex((i) => i + 1);
				setInputBuffer("");
				return true;
			}

			// 複数文字のキーバインド (gg, dd, dw, etc.)
			if (expectedKey.length > 1) {
				if (expectedKey.startsWith(newBuffer)) {
					setInputBuffer(newBuffer);
					if (newBuffer === expectedKey) {
						setCorrectCount((c) => c + 1);
						setLastInputCorrect(true);
						setCurrentIndex((i) => i + 1);
						setInputBuffer("");
						return true;
					}
					return true;
				}
				// 間違い
				setIncorrectCount((c) => c + 1);
				setLastInputCorrect(false);
				setInputBuffer("");
				return false;
			}

			// 単一文字のキーバインド
			if (input === expectedKey) {
				setCorrectCount((c) => c + 1);
				setLastInputCorrect(true);
				setCurrentIndex((i) => i + 1);
				setInputBuffer("");
				return true;
			}

			setIncorrectCount((c) => c + 1);
			setLastInputCorrect(false);
			setInputBuffer("");
			return false;
		},
		[currentKeybind, isComplete, inputBuffer],
	);

	const reset = useCallback(() => {
		setKeybinds(shuffleArray(getBeginnerKeybinds()));
		setCurrentIndex(0);
		setCorrectCount(0);
		setIncorrectCount(0);
		setLastInputCorrect(null);
		setInputBuffer("");
	}, []);

	const getAccuracy = useCallback(() => {
		const total = correctCount + incorrectCount;
		if (total === 0) return 100;
		return Math.round((correctCount / total) * 100);
	}, [correctCount, incorrectCount]);

	const getElapsedSeconds = useCallback(() => {
		return Math.floor((Date.now() - startTime) / 1000);
	}, [startTime]);

	const state: KeybindPracticeState = {
		currentKeybind,
		currentIndex,
		total: keybinds.length,
		correctCount,
		incorrectCount,
		isComplete,
		lastInputCorrect,
		startTime,
		inputBuffer,
	};

	const actions: KeybindPracticeActions = {
		checkInput,
		reset,
		getAccuracy,
		getElapsedSeconds,
	};

	return [state, actions];
};
