import { LoopStateId } from "@agent/domain/loop/loop"
import { InstructionRecord } from "@agent/domain/loop/instruction-record"
import { AgentRecord } from "../agent/record"

export type LoopCheckpoint = {
	id: string
	agent: AgentRecord
	state: LoopStateId
	pendingInstruction?: InstructionRecord
	reasonOfTermination?: string
}
