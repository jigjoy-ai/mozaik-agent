import { Loop } from "../loop/loop"

export interface Breakpoint {
	isSatisfiedBy(loop: Loop): boolean
}

class ToolCallBreakpoint implements Breakpoint {
	isSatisfiedBy(loop: Loop): boolean {
		return loop.pendingInstruction?.type === "tool_call"
	}
}

class SpecificToolBreakpoint implements Breakpoint {
	constructor(private readonly toolName: string) {}

	isSatisfiedBy(loop: Loop): boolean {
		const instruction = loop.pendingInstruction

		return instruction?.type === "tool_call" && instruction.parameters.toolName === this.toolName
	}
}

// class InstructionLimitBreakpoint implements Breakpoint {
// 	constructor(private readonly limit: number) {}

// 	isSatisfiedBy(loop: Loop): boolean {
// 		return loop.history.length >= this.limit
// 	}
// }

// There is an interesting design opportunity here.
// Conditional Strategy could be implemented as a Decorator around any ExecutionStrategy.
