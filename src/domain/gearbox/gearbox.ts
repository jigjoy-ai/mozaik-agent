import { GearboxMode } from "@gearbox/mode"
import { Loop } from "@loop/loop"
import { SteeringCommand } from "@gearbox/steering"
import { LoopDirective } from "@loop/directive"

export class Gearbox {
	constructor(private mode: GearboxMode) {}

	shift(mode: GearboxMode): void {
		this.mode = mode
	}

	steer(loop: Loop, command: SteeringCommand): LoopDirective {
		return this.mode.decide(loop, command)
	}
}
