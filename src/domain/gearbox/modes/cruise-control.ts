import { LoopDirective } from "@loop/directive"
import { Loop } from "@loop/loop"
import { GearboxMode } from "@gearbox/mode"
import { SteeringInput } from "@gearbox/steering"

export class CruiseControlMode implements GearboxMode {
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
