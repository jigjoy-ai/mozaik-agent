import { InstructionRecord } from "@agent/domain/loop/instruction-record"
import { UuidGenerator } from "@util/uuid-generator"
import { LoopCheckpoint } from "./loop-checkpoint"

export type LoopStateId = "idle" | "awaiting_result" | "completed" | "stopped"

export class Loop {
	id: string
	assignee: string
	state: LoopStateId
	pendingInstruction: InstructionRecord | undefined
	reasonOfTermination: string | undefined

	private constructor(
		id: string,
		assignee: string,
		state: LoopStateId,
		pendingInstruction: InstructionRecord | undefined,
	) {
		this.id = id
		this.assignee = assignee
		this.state = state
		this.pendingInstruction = pendingInstruction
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

	handoff(recipientId: string): void {
		this.assignee = recipientId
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

	static create(assignee: string): Loop {
		const id = UuidGenerator.generate()
		return new Loop(id, assignee, "idle", undefined)
	}

	getCheckpoint(): LoopCheckpoint {
		return {
			id: this.id,
			assignee: this.assignee,
			state: this.state,
			pendingInstruction: this.pendingInstruction,
			reasonOfTermination: this.reasonOfTermination,
		}
	}

	static rehydrate(checkpoint: LoopCheckpoint): Loop {
		return new Loop(checkpoint.id, checkpoint.assignee, checkpoint.state, checkpoint.pendingInstruction)
	}
}
