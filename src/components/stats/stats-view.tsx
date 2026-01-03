import { Box, Text, useInput } from "ink";
import { Footer } from "../common/footer.tsx";
import { Header } from "../common/header.tsx";

type StatsViewProps = {
	readonly onBack: () => void;
};

export const StatsView = ({ onBack }: StatsViewProps) => {
	useInput((input, key) => {
		if (key.escape || input === "q") {
			onBack();
		}
	});

	return (
		<Box flexDirection="column">
			<Header title="統計" subtitle="学習進捗とスコア" />

			<Box flexDirection="column" marginY={1}>
				<Text color="yellow">統計機能は現在開発中です。</Text>
				<Text color="white">
					SQLiteデータベースに進捗を保存する機能を追加予定です。
				</Text>
			</Box>

			<Box flexDirection="column" marginTop={1}>
				<Text bold>今後実装予定:</Text>
				<Text>- 完了したレッスン数</Text>
				<Text>- キーバインド練習の正解率</Text>
				<Text>- タイピングゲームのスコアランキング</Text>
				<Text>- 日々の学習時間</Text>
			</Box>

			<Footer hints={[{ key: "q", description: "戻る" }]} />
		</Box>
	);
};
