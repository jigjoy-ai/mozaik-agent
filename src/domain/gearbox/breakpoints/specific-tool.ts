import { Loop } from "@loop/loop"
import { Breakpoint } from "@gearbox/breakpoint"

export class SpecificToolBreakpoint extends Breakpoint {
	constructor(private readonly name: string) {
		super()
	}

	isSatisfiedBy(loop: Loop): boolean {
		const instruction = loop.inProgress

		return instruction?.type === "tool_call" && instruction.parameters.name === this.name
	}
}
