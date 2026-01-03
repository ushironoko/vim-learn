import type { Lesson } from "../../types/index.ts";
import { basicMotionLesson } from "./01-basic-motion.ts";
import { modeSwitchLesson } from "./02-mode-switch.ts";
import { editingLesson } from "./03-editing.ts";

export const lessons: readonly Lesson[] = [
	basicMotionLesson,
	modeSwitchLesson,
	editingLesson,
];

export const getLessonById = (id: string): Lesson | undefined => {
	return lessons.find((lesson) => lesson.id === id);
};

export { basicMotionLesson, modeSwitchLesson, editingLesson };
