import { Box, Text } from "ink";

type KeyHint = {
	readonly key: string;
	readonly description: string;
};

type FooterProps = {
	readonly hints: readonly KeyHint[];
};

export const Footer = ({ hints }: FooterProps) => {
	return (
		<Box marginTop={1} flexDirection="row" gap={2}>
			{hints.map((hint) => (
				<Box key={hint.key}>
					<Text color="yellow">[{hint.key}]</Text>
					<Text> {hint.description}</Text>
				</Box>
			))}
		</Box>
	);
};
