import { Box } from "ink";
import { useState } from "react";
import { KeybindPractice } from "./components/keybind/keybind-practice.tsx";
import { MainMenu } from "./components/menu/main-menu.tsx";
import { StatsView } from "./components/stats/stats-view.tsx";
import { LessonList } from "./components/tutorial/lesson-list.tsx";
import { LessonView } from "./components/tutorial/lesson-view.tsx";
import { TypingGame } from "./components/typing/typing-game.tsx";
import type { AppScreen, Lesson } from "./types/index.ts";

type AppProps = {
	readonly onExit: () => void;
};

export const App = ({ onExit }: AppProps) => {
	const [screen, setScreen] = useState<AppScreen>("menu");
	const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);

	const handleSelectScreen = (newScreen: AppScreen) => {
		setScreen(newScreen);
	};

	const handleBack = () => {
		if (screen === "tutorial-lesson") {
			setScreen("tutorial");
			setSelectedLesson(null);
		} else {
			setScreen("menu");
		}
	};

	const handleSelectLesson = (lesson: Lesson) => {
		setSelectedLesson(lesson);
		setScreen("tutorial-lesson");
	};

	const handleLessonComplete = () => {
		setScreen("tutorial");
		setSelectedLesson(null);
	};

	return (
		<Box flexDirection="column" padding={1}>
			{screen === "menu" && (
				<MainMenu onSelect={handleSelectScreen} onQuit={onExit} />
			)}

			{screen === "keybind" && <KeybindPractice onBack={handleBack} />}

			{screen === "typing" && <TypingGame onBack={handleBack} />}

			{screen === "tutorial" && (
				<LessonList onSelectLesson={handleSelectLesson} onBack={handleBack} />
			)}

			{screen === "tutorial-lesson" && selectedLesson && (
				<LessonView
					lesson={selectedLesson}
					onComplete={handleLessonComplete}
					onBack={handleBack}
				/>
			)}

			{screen === "stats" && <StatsView onBack={handleBack} />}
		</Box>
	);
};
