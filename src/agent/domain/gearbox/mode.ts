import { Breakpoint } from "./breakpoint"
import { LoopDirective } from "../loop/loop-directive"
import { Loop } from "../loop/loop"
import { SteeringCommand, SteeringInput } from "./steering"

export interface GearboxMode {
	decide(loop: Loop, command: SteeringCommand): LoopDirective
}

export class CruiseControl implements GearboxMode {
	decide(loop: Loop, input: SteeringInput): LoopDirective {
		switch (input.type) {
			case "advance":
			case "resume":
			case "instruction_completed":
				return loop.pendingInstruction
					? { type: "execute", instruction: loop.pendingInstruction }
					: { type: "wait" }

			case "stop":
				return { type: "stop" }

			default:
				return { type: "wait" }
		}
	}
}

export class Conditional implements GearboxMode {
	constructor(private readonly breakpoint: Breakpoint) {}

	decide(loop: Loop, input: SteeringInput): LoopDirective {
		switch (input.type) {
			case "advance":
			case "resume":
			case "instruction_completed":
				if (!loop.pendingInstruction) {
					return { type: "wait" }
				}

				if (this.breakpoint.isSatisfiedBy(loop)) {
					return { type: "stop" }
				}

				return {
					type: "execute",
					instruction: loop.pendingInstruction,
				}

			case "stop":
				return { type: "stop" }

			default:
				return { type: "wait" }
		}
	}
}
//the same steering command can produce different execution directives depending on the selected strategy
