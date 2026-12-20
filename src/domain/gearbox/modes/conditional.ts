import { LoopDirective } from "@loop/directive"
import { Loop } from "@loop/loop"
import { Breakpoint } from "@gearbox/breakpoint"
import { GearboxMode } from "@gearbox/mode"
import { SteeringInput } from "@gearbox/steering"

export class ConditionalMode implements GearboxMode {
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
