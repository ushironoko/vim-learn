import { Box, Text, useInput } from "ink";
import { useCallback, useEffect, useState } from "react";
import { type Challenge, getRandomChallenge } from "../../data/challenges.ts";
import { createVimSimulator } from "../../engine/vim-simulator.ts";
import { EditorDisplay } from "../common/editor-display.tsx";
import { Footer } from "../common/footer.tsx";
import { Header } from "../common/header.tsx";

type TypingGameProps = {
	readonly onBack: () => void;
};

export const TypingGame = ({ onBack }: TypingGameProps) => {
	const [challenge, setChallenge] = useState<Challenge | undefined>(() =>
		getRandomChallenge(1),
	);
	const [simulator] = useState(() =>
		createVimSimulator(challenge?.initialText ?? ""),
	);
	const [state, setState] = useState(() => simulator.getState());
	const [showHint, setShowHint] = useState(false);
	const [hintIndex, setHintIndex] = useState(0);
	const [isComplete, setIsComplete] = useState(false);
	const [score, setScore] = useState(0);
	const [moves, setMoves] = useState(0);

	const currentText = state.lines.join("\n");
	const isMatch = currentText === challenge?.targetText;

	useEffect(() => {
		if (isMatch && !isComplete) {
			setIsComplete(true);
			setScore((s) => s + 100 - moves * 5);
		}
	}, [isMatch, isComplete, moves]);

	const resetChallenge = useCallback(() => {
		if (challenge) {
			simulator.setText(challenge.initialText);
			setState(simulator.getState());
			setMoves(0);
			setShowHint(false);
			setHintIndex(0);
		}
	}, [simulator, challenge]);

	const nextChallenge = useCallback(() => {
		const next = getRandomChallenge(1);
		if (next) {
			setChallenge(next);
			simulator.setText(next.initialText);
			setState(simulator.getState());
			setIsComplete(false);
			setMoves(0);
			setShowHint(false);
			setHintIndex(0);
		}
	}, [simulator]);

	useInput((input, key) => {
		if (isComplete) {
			if (input === "n") {
				nextChallenge();
				return;
			}
			if (input === "q" || key.escape) {
				onBack();
				return;
			}
			return;
		}

		if (key.escape && state.mode === "normal") {
			onBack();
			return;
		}

		if (input === "?" && state.mode === "normal") {
			setShowHint(true);
			setHintIndex((i) => (i + 1) % (challenge?.hints.length ?? 1));
			return;
		}

		if (input === "r" && state.mode === "normal") {
			resetChallenge();
			return;
		}

		// Vimシミュレータに入力を送る
		const result = simulator.processInput(input, {
			escape: key.escape,
			backspace: key.backspace,
			return: key.return,
		});

		if (result.success) {
			setState(simulator.getState());
			setMoves((m) => m + 1);
		}
	});

	if (!challenge) {
		return (
			<Box>
				<Text>チャレンジが見つかりません</Text>
			</Box>
		);
	}

	if (isComplete) {
		return (
			<Box flexDirection="column">
				<Header title="タイピングゲーム" subtitle="クリア！" />

				<Box flexDirection="column" marginY={2}>
					<Text color="green" bold>
						おめでとうございます！
					</Text>
					<Text>スコア: {Math.max(0, score)}</Text>
					<Text>手数: {moves}</Text>
				</Box>

				<Footer
					hints={[
						{ key: "n", description: "次のチャレンジ" },
						{ key: "q", description: "メニューに戻る" },
					]}
				/>
			</Box>
		);
	}

	return (
		<Box flexDirection="column">
			<Header title="タイピングゲーム" subtitle={challenge.title} />

			<Box marginBottom={1}>
				<Text color="cyan">{challenge.description}</Text>
			</Box>

			<Box marginBottom={1}>
				<Text>手数: {moves}</Text>
			</Box>

			<Box flexDirection="row" gap={2}>
				{/* 現在のテキスト */}
				<Box flexDirection="column" width="50%">
					<EditorDisplay
						state={state}
						showMode={true}
						showCursorInfo={true}
						showCommandBuffer={true}
						borderColor={isMatch ? "green" : "white"}
						title="現在:"
					/>
				</Box>

				{/* 目標テキスト */}
				<Box flexDirection="column" width="50%">
					<Text bold>目標:</Text>
					<Box borderStyle="single" borderColor="green" paddingX={1}>
						<Text>{challenge.targetText}</Text>
					</Box>
				</Box>
			</Box>

			{showHint && challenge.hints[hintIndex] && (
				<Box marginTop={1}>
					<Text color="magenta">ヒント: {challenge.hints[hintIndex]}</Text>
				</Box>
			)}

			<Footer
				hints={[
					{ key: "r", description: "リセット" },
					{ key: "?", description: "ヒント" },
					{ key: "Esc", description: "戻る" },
				]}
			/>
		</Box>
	);
};
