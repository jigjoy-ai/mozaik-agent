import { LoopDirective } from "@loop/directive"
import { Loop } from "@loop/loop"
import { SteeringInput } from "@gearbox/steering"

export interface GearboxMode {
	decide(loop: Loop, input: SteeringInput): LoopDirective
}

//the same steering input can produce different loop directives depending on the selected gearbox mode
