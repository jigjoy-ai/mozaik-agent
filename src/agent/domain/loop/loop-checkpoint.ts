import { LoopStateId } from "@agent/domain/loop/loop"
import { InstructionRecord } from "@agent/domain/loop/instruction-record"

export type LoopCheckpoint = {
	id: string
	assignee: string
	state: LoopStateId
	pendingInstruction?: InstructionRecord
	reasonOfTermination?: string
}
