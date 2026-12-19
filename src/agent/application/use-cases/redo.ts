import { Loop } from "@agent/domain/loop/loop"
import { LoopCheckpoint } from "@agent/domain/loop/loop-checkpoint"
import { LoopHistoryRepository } from "@agent/domain/loop/loop-history-repository"
import { LoopRepository } from "@agent/domain/loop/loop-repository"

export type RedoInput = {
	loopId: string
}

export class RedoUseCase {
	constructor(
		private readonly loopRepository: LoopRepository,
		private readonly loopHistoryRepository: LoopHistoryRepository,
	) {}

	async execute(input: RedoInput): Promise<LoopCheckpoint> {
		const loop: Loop | undefined = await this.loopRepository.findById(input.loopId)
		if (!loop) {
			throw new Error("Loop not found")
		}

		const loopHistory = await this.loopHistoryRepository.get(input.loopId)
		if (!loopHistory) {
			throw new Error("Loop history not found")
		}

		const checkpoint = loopHistory.redo()
		if (!checkpoint) {
			throw new Error("No checkpoint found")
		}

		if (!checkpoint.pendingInstruction) {
			throw new Error("No pending instruction found")
		}

		loop.setPendingInstruction(checkpoint.pendingInstruction)

		this.loopRepository.save(loop)

		return checkpoint
	}
}
