import { Box, Text, useInput } from "ink";
import { useCallback, useEffect, useMemo, useState } from "react";
import { createVimSimulator } from "../../engine/vim-simulator.ts";
import type { Lesson, LessonStep } from "../../types/index.ts";
import { EditorDisplay } from "../common/editor-display.tsx";
import { Footer } from "../common/footer.tsx";
import { Header } from "../common/header.tsx";
import { ProgressBar } from "../common/progress-bar.tsx";

type LessonViewProps = {
	readonly lesson: Lesson;
	readonly onComplete: () => void;
	readonly onBack: () => void;
};

const DEFAULT_TEXT = `Line 1: Hello World
Line 2: Vim is awesome
Line 3: Learn vim today
Line 4: Practice makes perfect`;

export const LessonView = ({ lesson, onComplete, onBack }: LessonViewProps) => {
	const [currentStepIndex, setCurrentStepIndex] = useState(0);
	const [inputBuffer, setInputBuffer] = useState("");
	const [showHint, setShowHint] = useState(false);
	const [lastInputCorrect, setLastInputCorrect] = useState<boolean | null>(
		null,
	);
	const [isComplete, setIsComplete] = useState(false);

	const currentStep: LessonStep | undefined = lesson.steps[currentStepIndex];
	const firstStep = lesson.steps[0];

	// Vimシミュレータ（レッスン開始時の初期テキストで初期化、ステップ間は状態を保持）
	const simulator = useMemo(
		() => createVimSimulator(firstStep?.initialText ?? DEFAULT_TEXT),
		[firstStep?.initialText],
	);
	const [editorState, setEditorState] = useState(() => simulator.getState());

	const checkInput = useCallback(
		(input: string, isEscape = false) => {
			if (!currentStep || isComplete) return;

			const expected = currentStep.expectedInput;
			const newBuffer = inputBuffer + input;

			// Escapeキーの特別処理
			if (expected === "Escape" && isEscape) {
				setLastInputCorrect(true);
				setInputBuffer("");
				setShowHint(false);
				// シミュレータに送信
				simulator.processInput("", { escape: true });
				setEditorState(simulator.getState());

				if (currentStepIndex >= lesson.steps.length - 1) {
					setIsComplete(true);
				} else {
					setCurrentStepIndex((i) => i + 1);
				}
				return;
			}

			// 配列の場合（複数キー入力）
			if (Array.isArray(expected)) {
				const expectedStr = expected.join("");
				if (expectedStr.startsWith(newBuffer)) {
					setInputBuffer(newBuffer);
					// シミュレータに送信
					simulator.processInput(input);
					setEditorState(simulator.getState());

					if (newBuffer === expectedStr) {
						setLastInputCorrect(true);
						setInputBuffer("");
						setShowHint(false);

						if (currentStepIndex >= lesson.steps.length - 1) {
							setIsComplete(true);
						} else {
							setCurrentStepIndex((i) => i + 1);
						}
					}
					return;
				}
				setLastInputCorrect(false);
				setInputBuffer("");
				return;
			}

			// 単一キー入力
			if (input === expected) {
				setLastInputCorrect(true);
				setInputBuffer("");
				setShowHint(false);
				// シミュレータに送信
				simulator.processInput(input);
				setEditorState(simulator.getState());

				if (currentStepIndex >= lesson.steps.length - 1) {
					setIsComplete(true);
				} else {
					setCurrentStepIndex((i) => i + 1);
				}
				return;
			}

			setLastInputCorrect(false);
			setInputBuffer("");
		},
		[
			currentStep,
			isComplete,
			inputBuffer,
			currentStepIndex,
			lesson.steps.length,
			simulator,
		],
	);

	// レッスンを最初からやり直す
	const resetLesson = useCallback(() => {
		setCurrentStepIndex(0);
		setInputBuffer("");
		setShowHint(false);
		setLastInputCorrect(null);
		setIsComplete(false);
		simulator.setText(firstStep?.initialText ?? DEFAULT_TEXT);
		setEditorState(simulator.getState());
	}, [simulator, firstStep?.initialText]);

	useInput((input, key) => {
		if (isComplete) {
			if (input === "q" || key.escape) {
				onComplete();
			}
			if (input === "r") {
				resetLesson();
			}
			return;
		}

		if (key.escape) {
			// Escape が期待される入力かチェック
			if (currentStep?.expectedInput === "Escape") {
				checkInput("", true);
			} else {
				onBack();
			}
			return;
		}

		if (input === "?") {
			setShowHint((h) => !h);
			return;
		}

		// Ctrl+R でリセット（rキーが期待入力の可能性があるため）
		if (key.ctrl && input === "r") {
			resetLesson();
			return;
		}

		if (input) {
			checkInput(input);
		}
	});

	if (isComplete) {
		return (
			<Box flexDirection="column">
				<Header title={lesson.title} subtitle="完了！" />

				<Box flexDirection="column" marginY={2}>
					<Text color="green" bold>
						レッスン完了！
					</Text>
					<Text>「{lesson.title}」のすべてのステップを完了しました。</Text>
				</Box>

				<Footer
					hints={[
						{ key: "r", description: "もう一度" },
						{ key: "q", description: "レッスン一覧に戻る" },
					]}
				/>
			</Box>
		);
	}

	const expectedDisplay = Array.isArray(currentStep?.expectedInput)
		? currentStep.expectedInput.join("")
		: currentStep?.expectedInput;

	return (
		<Box flexDirection="column">
			<Header
				title={lesson.title}
				subtitle={`ステップ ${currentStepIndex + 1}/${lesson.steps.length}`}
			/>

			<Box flexDirection="column" marginY={1}>
				<Box marginBottom={1}>
					<Text color="cyan">{currentStep?.instruction}</Text>
				</Box>

				<Box marginBottom={1}>
					<Text>押すキー: </Text>
					<Text color="yellow" bold>
						[ {expectedDisplay} ]
					</Text>
					{inputBuffer && <Text color="yellow"> (入力中: {inputBuffer})</Text>}
				</Box>

				{lastInputCorrect !== null && (
					<Box marginBottom={1}>
						{lastInputCorrect ? (
							<Text color="green">正解！次のステップへ進みます</Text>
						) : (
							<Text color="red">不正解... もう一度試してください</Text>
						)}
					</Box>
				)}

				{showHint && currentStep?.hint && (
					<Box marginBottom={1}>
						<Text color="magenta">ヒント: {currentStep.hint}</Text>
					</Box>
				)}
			</Box>

			{/* エディタ表示 */}
			<EditorDisplay
				state={editorState}
				showMode={true}
				showCursorInfo={true}
				showCommandBuffer={true}
			/>

			<Box marginTop={1}>
				<ProgressBar
					current={currentStepIndex}
					total={lesson.steps.length}
					label="進捗"
				/>
			</Box>

			<Footer
				hints={[
					{ key: "Ctrl+R", description: "リセット" },
					{ key: "?", description: "ヒント" },
					{ key: "Esc", description: "戻る" },
				]}
			/>
		</Box>
	);
};
