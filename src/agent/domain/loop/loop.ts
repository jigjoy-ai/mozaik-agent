import { InstructionRecord } from "@agent/domain/loop/instruction-record"
import { UuidGenerator } from "@util/uuid-generator"
import { LoopCheckpoint } from "./loop-checkpoint"
import { AgentRecord } from "../agent/record"

export type LoopStateId = "idle" | "awaiting_result" | "completed" | "stopped"

export class Loop {
	id: string
	agent: AgentRecord
	state: LoopStateId
	pendingInstruction: InstructionRecord | undefined
	reasonOfTermination: string | undefined

	private constructor(
		id: string,
		agent: AgentRecord,
		state: LoopStateId,
		pendingInstruction: InstructionRecord | undefined,
		reasonOfTermination: string | undefined,
	) {
		this.id = id
		this.agent = agent
		this.state = state
		this.pendingInstruction = pendingInstruction
		this.reasonOfTermination = reasonOfTermination
	}

	setBreakpoint(instruction: InstructionRecord): void {
		this.assertIdle()

		if (this.pendingInstruction) {
			throw new Error("An instruction is already pending")
		}

		this.pendingInstruction = instruction
		this.state = "idle"
	}

	getBreakpoint(): InstructionRecord | undefined {
		return this.pendingInstruction
	}

	resolveBreakpoint(instruction: InstructionRecord): void {
		if (this.state !== "awaiting_result") {
			throw new Error("Loop is not awaiting a result")
		}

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
		this.state = "idle"
	}

	continue(): void {
		this.assertIdle()

		this.state = "awaiting_result"
	}

	stop(reason: string): void {
		this.state = "stopped"
		this.reasonOfTermination = reason
	}

	private assertIdle(): void {
		if (this.state !== "idle") {
			throw new Error("Loop is not idle")
		}
	}

	static create(agent: AgentRecord): Loop {
		const id = UuidGenerator.generate()
		return new Loop(id, agent, "idle", undefined, undefined)
	}

	setCheckpoint(checkpoint: LoopCheckpoint): void {
		this.id = checkpoint.id
		this.agent = checkpoint.agent
		this.state = checkpoint.state
		this.pendingInstruction = checkpoint.pendingInstruction
		this.reasonOfTermination = checkpoint.reasonOfTermination
	}

	getCheckpoint(): LoopCheckpoint {
		return {
			id: this.id,
			agent: this.agent,
			state: this.state,
			pendingInstruction: this.pendingInstruction,
			reasonOfTermination: this.reasonOfTermination,
		}
	}

	static rehydrate(checkpoint: LoopCheckpoint): Loop {
		return new Loop(
			checkpoint.id,
			checkpoint.agent,
			checkpoint.state,
			checkpoint.pendingInstruction,
			checkpoint.reasonOfTermination,
		)
	}
}
