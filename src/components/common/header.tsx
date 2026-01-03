import { Box, Text } from "ink";

type HeaderProps = {
	readonly title: string;
	readonly subtitle?: string;
};

export const Header = ({ title, subtitle }: HeaderProps) => {
	return (
		<Box flexDirection="column" marginBottom={1}>
			<Box borderStyle="single" borderColor="cyan" paddingX={2}>
				<Text bold color="cyan">
					{title}
				</Text>
			</Box>
			{subtitle && <Text color="white">{subtitle}</Text>}
		</Box>
	);
};
