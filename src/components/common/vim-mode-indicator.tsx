import { Box, Text } from "ink";
import type { VimMode } from "../../types/index.ts";

type VimModeIndicatorProps = {
	readonly mode: VimMode;
};

const modeColors: Record<VimMode, string> = {
	normal: "blue",
	insert: "green",
	visual: "magenta",
	"visual-line": "magenta",
};

const modeLabels: Record<VimMode, string> = {
	normal: "NORMAL",
	insert: "INSERT",
	visual: "VISUAL",
	"visual-line": "V-LINE",
};

export const VimModeIndicator = ({ mode }: VimModeIndicatorProps) => {
	return (
		<Box>
			<Text backgroundColor={modeColors[mode]} color="white" bold>
				{" "}
				{modeLabels[mode]}{" "}
			</Text>
		</Box>
	);
};
