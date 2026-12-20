import { InstructionSnapshot } from "@loop/instruction/instruction"

export type LoopSnapshot = {
	id: string
	inProgress?: InstructionSnapshot
	done: InstructionSnapshot[]
}
