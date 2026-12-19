import { Instruction } from "@agent/domain/loop/instruction"
import { LoopCheckpoint } from "./loop-checkpoint"

export class Loop {
	id: string
	pendingInstruction: Instruction | undefined

	private constructor(id: string, pendingInstruction: Instruction | undefined) {
		this.id = id
		this.pendingInstruction = pendingInstruction
	}

	setPendingInstruction(instruction: Instruction): void {
		if (this.pendingInstruction) {
			throw new Error("An instruction is already pending")
		}

		this.pendingInstruction = instruction
	}

	getPendingInstruction(): Instruction | undefined {
		return this.pendingInstruction
	}

	resolvePendingInstruction(instruction: Instruction): void {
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

	restore(checkpoint: LoopCheckpoint): void {
		this.id = checkpoint.id
		this.pendingInstruction = checkpoint.pendingInstruction
	}

	getCheckpoint(): LoopCheckpoint {
		return {
			id: this.id,
			pendingInstruction: this.pendingInstruction,
		}
	}

	static create(): Loop {
		const id = crypto.randomUUID()
		return new Loop(id, undefined)
	}

	static rehydrate(checkpoint: LoopCheckpoint): Loop {
		return new Loop(checkpoint.id, checkpoint.pendingInstruction)
	}
}
