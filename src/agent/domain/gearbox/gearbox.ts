import { GearboxMode } from "./mode"
import { Loop } from "../loop/loop"
import { SteeringCommand } from "./steering"
import { LoopDirective } from "../loop/loop-directive"

export class Gearbox {
	constructor(private mode: GearboxMode) {}

	shift(mode: GearboxMode): void {
		this.mode = mode
	}

	steer(loop: Loop, command: SteeringCommand): LoopDirective {
		return this.mode.decide(loop, command)
	}
}
