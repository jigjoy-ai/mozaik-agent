import { Loop } from "@loop/loop"
import { Breakpoint } from "@gearbox/breakpoint"

export class SpecificToolBreakpoint extends Breakpoint {
	constructor(private readonly toolName: string) {
		super()
	}

	isSatisfiedBy(loop: Loop): boolean {
		const instruction = loop.pendingInstruction

		return instruction?.type === "tool_call" && instruction.parameters.toolName === this.toolName
	}
}
