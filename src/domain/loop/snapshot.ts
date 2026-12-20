import { InstructionSnapshot } from "@loop/instruction"

export type LoopSnapshot = {
	id: string
	inProgress?: InstructionSnapshot
	done: InstructionSnapshot[]
}
