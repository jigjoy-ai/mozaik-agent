import { GearSpec } from "@gearbox/gear"
import { InstructionSnapshot } from "@loop/instruction"

export type LoopSnapshot = {
	id: string
	mode: GearSpec
	inProgress?: InstructionSnapshot
	done: InstructionSnapshot[]
}
