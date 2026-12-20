export type LoopEvent =
	{ type: "instruction_started" } | { type: "instruction_completed" } | { type: "instruction_failed"; error: Error }
