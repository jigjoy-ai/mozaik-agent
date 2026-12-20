import { LoopDirective } from "@loop/directive"
import { Loop } from "@loop/loop"
import { SteeringCommand } from "@gearbox/steering"

export interface GearboxMode {
	decide(loop: Loop, command: SteeringCommand): LoopDirective
}

//the same steering command can produce different loop directives depending on the selected gearbox mode
