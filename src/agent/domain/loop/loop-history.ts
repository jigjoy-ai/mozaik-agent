import { LoopCheckpoint } from "./loop-checkpoint"

export class LoopHistory {
	private readonly checkpoints: LoopCheckpoint[]
	private currentIndex: number = 0

	constructor(checkpoints: readonly LoopCheckpoint[] = []) {
		this.checkpoints = structuredClone([...checkpoints])
	}

	append(checkpoint: LoopCheckpoint): void {
		this.checkpoints.splice(this.currentIndex + 1)
		this.checkpoints.push(structuredClone(checkpoint))
		this.currentIndex = this.checkpoints.length - 1
	}

	getCheckpoint(index: number): LoopCheckpoint {
		return structuredClone(this.checkpoints[index])
	}

	getCheckpoints(): readonly LoopCheckpoint[] {
		return structuredClone(this.checkpoints)
	}

	undo(): LoopCheckpoint | undefined {
		if (this.currentIndex > 0) {
			this.currentIndex--
			return this.getCheckpoint(this.currentIndex)
		}

		return undefined
	}

	redo(): LoopCheckpoint | undefined {
		if (this.currentIndex < this.checkpoints.length - 1) {
			this.currentIndex++
			return this.getCheckpoint(this.currentIndex)
		}

		return undefined
	}

	getCurrent(): LoopCheckpoint | undefined {
		if (this.currentIndex < 0) {
			return undefined
		}

		return this.getCheckpoint(this.currentIndex)
	}

	getLatest(): LoopCheckpoint | undefined {
		return structuredClone(this.checkpoints[this.checkpoints.length - 1])
	}
}
