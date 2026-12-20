import { LoopCheckpoint } from "./checkpoint"
import { Instruction } from "./instruction/instruction"

export class Loop {
	id: string
	pendingInstruction: Instruction | undefined
	history: Instruction[]

	private constructor(id: string, pendingInstruction: Instruction | undefined, history: Instruction[]) {
		this.id = id
		this.pendingInstruction = pendingInstruction
		this.history = history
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

		this.history.push(instruction)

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
			history: this.history,
		}
	}

	static create(): Loop {
		const id = crypto.randomUUID()
		return new Loop(id, undefined, [])
	}

	static rehydrate(checkpoint: LoopCheckpoint): Loop {
		return new Loop(checkpoint.id, checkpoint.pendingInstruction, checkpoint.history)
	}
}
