import { Box, Text } from "ink";

type ProgressBarProps = {
	readonly current: number;
	readonly total: number;
	readonly width?: number;
	readonly label?: string;
};

export const ProgressBar = ({
	current,
	total,
	width = 30,
	label,
}: ProgressBarProps) => {
	const percentage = total > 0 ? Math.round((current / total) * 100) : 0;
	const filled = Math.round((current / total) * width);
	const empty = width - filled;

	const bar = `${"█".repeat(filled)}${"░".repeat(empty)}`;

	return (
		<Box flexDirection="row" gap={1}>
			{label && <Text>{label}</Text>}
			<Text color="green">{bar}</Text>
			<Text>
				{current}/{total} ({percentage}%)
			</Text>
		</Box>
	);
};
