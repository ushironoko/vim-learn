import { Box, Text, useInput } from "ink";
import { useState } from "react";
import { lessons } from "../../data/lessons/index.ts";
import type { Lesson } from "../../types/index.ts";
import { Footer } from "../common/footer.tsx";
import { Header } from "../common/header.tsx";

type LessonListProps = {
	readonly onSelectLesson: (lesson: Lesson) => void;
	readonly onBack: () => void;
};

export const LessonList = ({ onSelectLesson, onBack }: LessonListProps) => {
	const [selectedIndex, setSelectedIndex] = useState(0);

	useInput((input, key) => {
		if (key.escape || input === "q") {
			onBack();
			return;
		}

		if (key.upArrow || input === "k") {
			setSelectedIndex((prev) => (prev > 0 ? prev - 1 : lessons.length - 1));
		} else if (key.downArrow || input === "j") {
			setSelectedIndex((prev) => (prev < lessons.length - 1 ? prev + 1 : 0));
		} else if (key.return) {
			const lesson = lessons[selectedIndex];
			if (lesson) {
				onSelectLesson(lesson);
			}
		}
	});

	return (
		<Box flexDirection="column">
			<Header title="チュートリアル" subtitle="レッスンを選択してください" />

			<Box flexDirection="column" marginY={1}>
				{lessons.map((lesson, index) => {
					const isSelected = index === selectedIndex;
					return (
						<Box key={lesson.id} flexDirection="row">
							<Text color={isSelected ? "cyan" : undefined}>
								{isSelected ? "> " : "  "}
							</Text>
							<Box flexDirection="column">
								<Text bold={isSelected} color={isSelected ? "cyan" : undefined}>
									{index + 1}. {lesson.title}
								</Text>
								{isSelected && (
									<Box flexDirection="column" marginLeft={2}>
										<Text color="white">{lesson.description}</Text>
										<Text color="white">ステップ数: {lesson.steps.length}</Text>
									</Box>
								)}
							</Box>
						</Box>
					);
				})}
			</Box>

			<Footer
				hints={[
					{ key: "j/k", description: "移動" },
					{ key: "Enter", description: "開始" },
					{ key: "q", description: "戻る" },
				]}
			/>
		</Box>
	);
};
