import { Box, Text } from "ink";
import type { EditorState } from "../../types/index.ts";
import { VimModeIndicator } from "./vim-mode-indicator.tsx";

type EditorDisplayProps = {
	readonly state: EditorState;
	readonly showMode?: boolean;
	readonly showCursorInfo?: boolean;
	readonly showCommandBuffer?: boolean;
	readonly borderColor?: string;
	readonly title?: string;
};

export const EditorDisplay = ({
	state,
	showMode = true,
	showCursorInfo = true,
	showCommandBuffer = true,
	borderColor = "white",
	title,
}: EditorDisplayProps) => {
	return (
		<Box flexDirection="column">
			{/* ステータスバー */}
			{(showMode || showCursorInfo) && (
				<Box flexDirection="row" gap={2} marginBottom={1}>
					{showMode && <VimModeIndicator mode={state.mode} />}
					{showCursorInfo && (
						<Text>
							行: {state.cursor.row + 1} 列: {state.cursor.col + 1}
						</Text>
					)}
				</Box>
			)}

			{/* エディタ本体 */}
			<Box flexDirection="column">
				{title && <Text bold>{title}</Text>}
				<Box borderStyle="single" borderColor={borderColor} paddingX={1}>
					<Box flexDirection="column">
						{state.lines.map((line, rowIndex) => (
							<Text key={`line-${rowIndex}`}>
								{line.length === 0 ? (
									// 空行の場合
									rowIndex === state.cursor.row ? (
										<Text inverse color="cyan">
											{" "}
										</Text>
									) : (
										" "
									)
								) : (
									// 文字がある行の場合
									line
										.split("")
										.map((char, colIndex) => {
											const isCursor =
												rowIndex === state.cursor.row &&
												colIndex === state.cursor.col;
											return (
												<Text
													key={`char-${colIndex}`}
													inverse={isCursor}
													color={isCursor ? "cyan" : undefined}
												>
													{char}
												</Text>
											);
										})
								)}
								{/* 行末にカーソルがある場合 */}
								{rowIndex === state.cursor.row &&
									state.cursor.col >= line.length &&
									line.length > 0 && (
										<Text inverse color="cyan">
											{" "}
										</Text>
									)}
							</Text>
						))}
					</Box>
				</Box>
			</Box>

			{/* コマンドバッファ */}
			{showCommandBuffer && state.commandBuffer && (
				<Box marginTop={1}>
					<Text color="yellow">入力中: {state.commandBuffer}</Text>
				</Box>
			)}
		</Box>
	);
};
