import { Instruction } from "@agent/domain/loop/instruction"

export type LoopCheckpoint = {
	id: string
	pendingInstruction?: Instruction
}
