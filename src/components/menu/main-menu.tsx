import { Box, Text, useInput } from "ink";
import { useState } from "react";
import type { AppScreen } from "../../types/index.ts";
import { Footer } from "../common/footer.tsx";
import { Header } from "../common/header.tsx";

type MenuItem = {
	readonly id: AppScreen;
	readonly label: string;
	readonly description: string;
};

const menuItems: readonly MenuItem[] = [
	{
		id: "keybind",
		label: "キーバインド練習",
		description: "hjkl移動、モード切替など基本操作の反復練習",
	},
	{
		id: "typing",
		label: "タイピングゲーム",
		description: "課題テキストを指定のVimコマンドで編集",
	},
	{
		id: "tutorial",
		label: "チュートリアル",
		description: "段階的にVimを学ぶ学習コース",
	},
	{
		id: "stats",
		label: "統計",
		description: "学習進捗とスコアを確認",
	},
];

type MainMenuProps = {
	readonly onSelect: (screen: AppScreen) => void;
	readonly onQuit: () => void;
};

export const MainMenu = ({ onSelect, onQuit }: MainMenuProps) => {
	const [selectedIndex, setSelectedIndex] = useState(0);

	useInput((input, key) => {
		if (input === "q") {
			onQuit();
			return;
		}

		if (key.upArrow || input === "k") {
			setSelectedIndex((prev) => (prev > 0 ? prev - 1 : menuItems.length - 1));
		} else if (key.downArrow || input === "j") {
			setSelectedIndex((prev) => (prev < menuItems.length - 1 ? prev + 1 : 0));
		} else if (key.return) {
			const item = menuItems[selectedIndex];
			if (item) {
				onSelect(item.id);
			}
		}
	});

	return (
		<Box flexDirection="column">
			<Header title="Vim Learn" subtitle="Vimを楽しく学ぼう" />

			<Box flexDirection="column" marginY={1}>
				{menuItems.map((item, index) => {
					const isSelected = index === selectedIndex;
					return (
						<Box key={item.id} flexDirection="row">
							<Text color={isSelected ? "cyan" : undefined}>
								{isSelected ? "> " : "  "}
							</Text>
							<Box flexDirection="column">
								<Text bold={isSelected} color={isSelected ? "cyan" : undefined}>
									{item.label}
								</Text>
								{isSelected && <Text color="white">{item.description}</Text>}
							</Box>
						</Box>
					);
				})}
			</Box>

			<Footer
				hints={[
					{ key: "j/k", description: "移動" },
					{ key: "Enter", description: "選択" },
					{ key: "q", description: "終了" },
				]}
			/>
		</Box>
	);
};
