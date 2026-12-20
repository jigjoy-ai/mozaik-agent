import { Loop } from "@loop/loop"
import { Breakpoint } from "@gearbox/breakpoint"

export class ToolCallBreakpoint extends Breakpoint {
	isSatisfiedBy(loop: Loop): boolean {
		return loop.inProgress?.type === "tool_call"
	}
}
