import { describe, expect, test } from "bun:test";
import { executeMotion } from "../../src/engine/motion-handler.ts";
import type { EditorState } from "../../src/types/index.ts";

const createState = (lines: string[], row = 0, col = 0): EditorState => ({
	lines,
	cursor: { row, col },
	mode: "normal",
	commandBuffer: "",
	registers: {},
});

describe("motion-handler", () => {
	describe("h (left)", () => {
		test("moves cursor left", () => {
			const state = createState(["hello"], 0, 3);
			const result = executeMotion(state, "h");
			expect(result?.cursor.col).toBe(2);
		});

		test("does not move past column 0", () => {
			const state = createState(["hello"], 0, 0);
			const result = executeMotion(state, "h");
			expect(result?.cursor.col).toBe(0);
		});
	});

	describe("j (down)", () => {
		test("moves cursor down", () => {
			const state = createState(["line1", "line2", "line3"], 0, 0);
			const result = executeMotion(state, "j");
			expect(result?.cursor.row).toBe(1);
		});

		test("does not move past last line", () => {
			const state = createState(["line1", "line2"], 1, 0);
			const result = executeMotion(state, "j");
			expect(result?.cursor.row).toBe(1);
		});
	});

	describe("k (up)", () => {
		test("moves cursor up", () => {
			const state = createState(["line1", "line2"], 1, 0);
			const result = executeMotion(state, "k");
			expect(result?.cursor.row).toBe(0);
		});

		test("does not move past first line", () => {
			const state = createState(["line1", "line2"], 0, 0);
			const result = executeMotion(state, "k");
			expect(result?.cursor.row).toBe(0);
		});
	});

	describe("l (right)", () => {
		test("moves cursor right", () => {
			const state = createState(["hello"], 0, 0);
			const result = executeMotion(state, "l");
			expect(result?.cursor.col).toBe(1);
		});

		test("does not move past end of line", () => {
			const state = createState(["hello"], 0, 4);
			const result = executeMotion(state, "l");
			expect(result?.cursor.col).toBe(4);
		});
	});

	describe("0 (line start)", () => {
		test("moves cursor to line start", () => {
			const state = createState(["hello world"], 0, 6);
			const result = executeMotion(state, "0");
			expect(result?.cursor.col).toBe(0);
		});
	});

	describe("$ (line end)", () => {
		test("moves cursor to line end", () => {
			const state = createState(["hello"], 0, 0);
			const result = executeMotion(state, "$");
			expect(result?.cursor.col).toBe(4);
		});
	});

	describe("w (word forward)", () => {
		test("moves to next word", () => {
			const state = createState(["hello world"], 0, 0);
			const result = executeMotion(state, "w");
			expect(result?.cursor.col).toBe(6);
		});
	});

	describe("b (word backward)", () => {
		test("moves to previous word", () => {
			const state = createState(["hello world"], 0, 6);
			const result = executeMotion(state, "b");
			expect(result?.cursor.col).toBe(0);
		});
	});

	describe("count prefix", () => {
		test("3j moves down 3 lines", () => {
			const state = createState(
				["line1", "line2", "line3", "line4", "line5"],
				0,
				0,
			);
			const result = executeMotion(state, "j", 3);
			expect(result?.cursor.row).toBe(3);
		});
	});
});
