#!/usr/bin/env bun
import { render } from "ink";
import { App } from "./app.tsx";

const { waitUntilExit } = render(<App onExit={() => process.exit(0)} />);

await waitUntilExit();
