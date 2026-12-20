import { Instruction } from "@loop/instruction/instruction"

export type LoopCheckpoint = {
	id: string
	pendingInstruction?: Instruction
	history: Instruction[]
}
