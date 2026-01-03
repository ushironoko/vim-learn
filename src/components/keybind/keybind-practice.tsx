import { Box, Text, useInput } from "ink";
import { useCallback, useEffect, useMemo, useState } from "react";
import { getBeginnerKeybinds } from "../../data/keybinds.ts";
import { createVimSimulator } from "../../engine/vim-simulator.ts";
import type { KeybindDefinition } from "../../types/index.ts";
import { EditorDisplay } from "../common/editor-display.tsx";
import { Footer } from "../common/footer.tsx";
import { Header } from "../common/header.tsx";
import { ProgressBar } from "../common/progress-bar.tsx";

type KeybindPracticeProps = {
	readonly onBack: () => void;
};

const SAMPLE_TEXT = `Hello World
Vim is awesome
Learn vim today
Practice makes perfect`;

const shuffleArray = <T,>(array: readonly T[]): T[] => {
	const result = [...array];
	for (let i = result.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		const temp = result[i];
		result[i] = result[j] as T;
		result[j] = temp as T;
	}
	return result;
};

export const KeybindPractice = ({ onBack }: KeybindPracticeProps) => {
	const [keybinds, setKeybinds] = useState<readonly KeybindDefinition[]>(() =>
		shuffleArray(getBeginnerKeybinds()),
	);
	const [currentIndex, setCurrentIndex] = useState(0);
	const [correctCount, setCorrectCount] = useState(0);
	const [incorrectCount, setIncorrectCount] = useState(0);
	const [lastInputCorrect, setLastInputCorrect] = useState<boolean | null>(
		null,
	);
	const [inputBuffer, setInputBuffer] = useState("");
	const [startTime] = useState(() => Date.now());
	const [elapsed, setElapsed] = useState(0);

	// Vimシミュレータ
	const simulator = useMemo(() => createVimSimulator(SAMPLE_TEXT), []);
	const [editorState, setEditorState] = useState(() => simulator.getState());

	const currentKeybind = keybinds[currentIndex] ?? null;
	const isComplete = currentIndex >= keybinds.length;

	useEffect(() => {
		const timer = setInterval(() => {
			setElapsed(Math.floor((Date.now() - startTime) / 1000));
		}, 1000);
		return () => clearInterval(timer);
	}, [startTime]);

	const getAccuracy = useCallback(() => {
		const total = correctCount + incorrectCount;
		if (total === 0) return 100;
		return Math.round((correctCount / total) * 100);
	}, [correctCount, incorrectCount]);

	const reset = useCallback(() => {
		setKeybinds(shuffleArray(getBeginnerKeybinds()));
		setCurrentIndex(0);
		setCorrectCount(0);
		setIncorrectCount(0);
		setLastInputCorrect(null);
		setInputBuffer("");
		simulator.reset();
		setEditorState(simulator.getState());
	}, [simulator]);

	const checkInput = useCallback(
		(input: string, isEscape = false) => {
			if (!currentKeybind || isComplete) return;

			const expectedKey = currentKeybind.key;
			const newBuffer = inputBuffer + input;

			// Escapeキーの特別処理
			if (expectedKey === "Escape" && isEscape) {
				setCorrectCount((c) => c + 1);
				setLastInputCorrect(true);
				setCurrentIndex((i) => i + 1);
				setInputBuffer("");
				// Escapeをシミュレータに送信
				simulator.processInput("", { escape: true });
				setEditorState(simulator.getState());
				return;
			}

			// 複数文字のキーバインド (gg, dd, dw, etc.)
			if (expectedKey.length > 1) {
				if (expectedKey.startsWith(newBuffer)) {
					setInputBuffer(newBuffer);
					// 部分入力をシミュレータに送信
					simulator.processInput(input);
					setEditorState(simulator.getState());

					if (newBuffer === expectedKey) {
						setCorrectCount((c) => c + 1);
						setLastInputCorrect(true);
						setCurrentIndex((i) => i + 1);
						setInputBuffer("");
					}
					return;
				}
				// 間違い
				setIncorrectCount((c) => c + 1);
				setLastInputCorrect(false);
				setInputBuffer("");
				return;
			}

			// 単一文字のキーバインド
			if (input === expectedKey) {
				setCorrectCount((c) => c + 1);
				setLastInputCorrect(true);
				setCurrentIndex((i) => i + 1);
				setInputBuffer("");
				// シミュレータにコマンドを送信
				simulator.processInput(input);
				setEditorState(simulator.getState());
				return;
			}

			setIncorrectCount((c) => c + 1);
			setLastInputCorrect(false);
			setInputBuffer("");
		},
		[currentKeybind, isComplete, inputBuffer, simulator],
	);

	useInput((input, key) => {
		if (key.escape) {
			if (currentKeybind?.key === "Escape") {
				checkInput("", true);
			} else {
				onBack();
			}
			return;
		}

		if (input === "q" && isComplete) {
			onBack();
			return;
		}

		if (input === "r" && isComplete) {
			reset();
			return;
		}

		if (!isComplete && input) {
			checkInput(input);
		}
	});

	const formatTime = (seconds: number): string => {
		const mins = Math.floor(seconds / 60);
		const secs = seconds % 60;
		return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
	};

	if (isComplete) {
		return (
			<Box flexDirection="column">
				<Header title="キーバインド練習" subtitle="完了！" />

				<Box flexDirection="column" marginY={2}>
					<Text color="green" bold>
						おめでとうございます！練習が完了しました
					</Text>

					<Box marginTop={1} flexDirection="column">
						<Text>正解数: {correctCount}</Text>
						<Text>不正解数: {incorrectCount}</Text>
						<Text>正解率: {getAccuracy()}%</Text>
						<Text>経過時間: {formatTime(elapsed)}</Text>
					</Box>
				</Box>

				<Footer
					hints={[
						{ key: "r", description: "もう一度" },
						{ key: "q", description: "メニューに戻る" },
					]}
				/>
			</Box>
		);
	}

	return (
		<Box flexDirection="column">
			<Header
				title="キーバインド練習"
				subtitle={`${currentIndex + 1}/${keybinds.length}`}
			/>

			<Box flexDirection="column" marginY={1}>
				<Box marginBottom={1}>
					<Text>次に押すキー: </Text>
					<Text color="cyan" bold>
						[ {currentKeybind?.key} ]
					</Text>
					{inputBuffer && <Text color="yellow"> (入力中: {inputBuffer})</Text>}
				</Box>

				<Box marginBottom={1}>
					<Text color="white">説明: {currentKeybind?.description}</Text>
				</Box>

				{lastInputCorrect !== null && (
					<Box marginBottom={1}>
						{lastInputCorrect ? (
							<Text color="green">正解！</Text>
						) : (
							<Text color="red">不正解... もう一度試してください</Text>
						)}
					</Box>
				)}
			</Box>

			{/* エディタ表示 */}
			<EditorDisplay
				state={editorState}
				showMode={true}
				showCursorInfo={true}
				showCommandBuffer={false}
			/>

			<Box marginTop={1}>
				<ProgressBar
					current={currentIndex}
					total={keybinds.length}
					label="進捗"
				/>
			</Box>

			<Box marginTop={1} flexDirection="row" gap={3}>
				<Text>経過時間: {formatTime(elapsed)}</Text>
				<Text>正解率: {getAccuracy()}%</Text>
			</Box>

			<Footer hints={[{ key: "Esc", description: "メニューに戻る" }]} />
		</Box>
	);
};
