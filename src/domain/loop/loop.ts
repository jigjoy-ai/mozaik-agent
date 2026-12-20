import { LoopSnapshot } from "@loop/snapshot"
import { InstructionSnapshot } from "@loop/instruction/instruction"

export class Loop {
	id: string
	inProgress?: InstructionSnapshot
	done: InstructionSnapshot[]

	private constructor(id: string, instruction: InstructionSnapshot | undefined, done: InstructionSnapshot[]) {
		this.id = id
		this.inProgress = instruction
		this.done = done
	}

	startWorking(instruction: InstructionSnapshot): void {
		if (this.inProgress) {
			throw new Error("An instruction is already pending")
		}

		this.inProgress = instruction
	}

	finsh(snapshot: InstructionSnapshot): void {
		if (!this.inProgress) {
			throw new Error("No instruction in progress")
		}

		if (!snapshot.result) {
			throw new Error("Instruction result is required")
		}

		this.done.push(snapshot)

		this.inProgress = undefined
	}

	restore(snapshot: LoopSnapshot): void {
		this.id = snapshot.id
		this.inProgress = snapshot.inProgress
		this.done = snapshot.done
	}

	getSnapshot(): LoopSnapshot {
		return {
			id: this.id,
			inProgress: this.inProgress,
			done: this.done,
		}
	}

	static create(): Loop {
		const id = crypto.randomUUID()
		return new Loop(id, undefined, [])
	}

	static rehydrate(snapshot: LoopSnapshot): Loop {
		return new Loop(snapshot.id, snapshot.inProgress, snapshot.done)
	}
}
