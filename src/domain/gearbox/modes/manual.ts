import { LoopDirective } from "@loop/directive"
import { Loop } from "@loop/loop"
import { GearboxMode } from "@gearbox/mode"
import { SteeringInput } from "@gearbox/steering"

export class ManualMode implements GearboxMode {
	decide(loop: Loop, input: SteeringInput): LoopDirective {
		switch (input.type) {
			case "advance":
				return loop.inProgress ? { type: "execute", instruction: loop.inProgress } : { type: "wait" }

			case "stop":
				return { type: "stop" }

			default:
				return { type: "wait" }
		}
	}
}
