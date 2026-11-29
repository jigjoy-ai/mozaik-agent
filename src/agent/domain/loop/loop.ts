import { InstructionRecord } from "@agent/domain/loop/loop-breakpoint"
import { UuidGenerator } from "@util/uuid-generator"
import { LoopRecord } from "./loop-record"

export type LoopStateId = "idle" | "awaiting_result" | "completed" | "stopped" | "paused"

export class Loop {
	id: string
	assignee: string
	state: LoopStateId
	pendingInstruction: InstructionRecord | undefined
	completedInstructions: InstructionRecord[]

	private constructor(
		id: string,
		assignee: string,
		state: LoopStateId,
		pendingInstruction: InstructionRecord | undefined,
		completedInstructions: InstructionRecord[],
	) {
		this.id = id
		this.assignee = assignee
		this.state = state
		this.pendingInstruction = pendingInstruction
		this.completedInstructions = completedInstructions
	}

	setInstruction(instruction: InstructionRecord): void {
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

		this.completedInstructions.push(instruction)
		this.pendingInstruction = undefined
	}

	getLatestInstruction(): InstructionRecord | undefined {
		return this.pendingInstruction || this.completedInstructions[this.completedInstructions.length - 1]
	}

	handoff(recipientId: string): void {
		this.assignee = recipientId
	}

	pause(): void {
		this.state = "paused"
	}

	stop(): void {
		this.state = "stopped"
	}

	static create(assignee: string): Loop {
		const id = UuidGenerator.generate()
		return new Loop(id, assignee, "idle", undefined, [])
	}

	static rehydrate(record: LoopRecord): Loop {
		return new Loop(
			record.id,
			record.assignee,
			record.state,
			record.pendingInstruction,
			record.completedInstructions,
		)
	}
}
