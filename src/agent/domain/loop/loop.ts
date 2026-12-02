import { InstructionRecord } from "@agent/domain/loop/instruction-record"
import { UuidGenerator } from "@util/uuid-generator"
import { LoopCheckpoint } from "./loop-checkpoint"
import { AgentRecord } from "../agent/record"

export class Loop {
	id: string
	agent: AgentRecord
	pendingInstruction: InstructionRecord | undefined

	private constructor(id: string, agent: AgentRecord, pendingInstruction: InstructionRecord | undefined) {
		this.id = id
		this.agent = agent
		this.pendingInstruction = pendingInstruction
	}

	setBreakpoint(instruction: InstructionRecord): void {
		if (this.pendingInstruction) {
			throw new Error("An instruction is already pending")
		}

		this.pendingInstruction = instruction
	}

	getBreakpoint(): InstructionRecord | undefined {
		return this.pendingInstruction
	}

	resolveBreakpoint(instruction: InstructionRecord): void {
		if (!this.pendingInstruction) {
			throw new Error("No instruction to resolve")
		}

		if (this.pendingInstruction.type !== instruction.type) {
			throw new Error("Instruction type mismatch")
		}

		if (!instruction.result) {
			throw new Error("Instruction result is required")
		}

		this.pendingInstruction = undefined
	}

	static create(agent: AgentRecord): Loop {
		const id = UuidGenerator.generate()
		return new Loop(id, agent, undefined)
	}

	setCheckpoint(checkpoint: LoopCheckpoint): void {
		this.id = checkpoint.id
		this.agent = checkpoint.agent
		this.pendingInstruction = checkpoint.pendingInstruction
	}

	getCheckpoint(): LoopCheckpoint {
		return {
			id: this.id,
			agent: this.agent,
			pendingInstruction: this.pendingInstruction,
		}
	}

	static rehydrate(checkpoint: LoopCheckpoint): Loop {
		return new Loop(checkpoint.id, checkpoint.agent, checkpoint.pendingInstruction)
	}
}
