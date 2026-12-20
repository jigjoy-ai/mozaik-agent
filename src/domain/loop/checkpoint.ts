import { Instruction } from "./instruction"

export type LoopCheckpoint = {
	id: string
	pendingInstruction?: Instruction
	history: Instruction[]
}
