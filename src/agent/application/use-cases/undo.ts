import { Loop } from "@agent/domain/loop/loop"
import { LoopHistory } from "@agent/domain/loop/loop-history"
import { LoopHistoryRepository } from "@agent/domain/loop/loop-history-repository"
import { LoopRepository } from "@agent/domain/loop/loop-repository"

export type UndoInput = {
	loopId: string
}

export class UndoUseCase {
	constructor(
		private readonly loopRepository: LoopRepository,
		private readonly loopHistoryRepository: LoopHistoryRepository,
	) {}

	async execute(input: UndoInput): Promise<void> {
		const loopHistory: LoopHistory | undefined = this.loopHistoryRepository.get(input.loopId)
		if (!loopHistory) {
			throw new Error("Loop history not found")
		}

		const loop: Loop | undefined = await this.loopRepository.findById(input.loopId)

		if (!loop) {
			throw new Error("Loop not found")
		}

		const checkpoint = loopHistory.undo()
		if (!checkpoint) {
			throw new Error("No checkpoint found")
		}

		if (!checkpoint.pendingInstruction) {
			throw new Error("No pending instruction found")
		}

		loop.setBreakpoint(checkpoint.pendingInstruction)

		this.loopRepository.save(loop)
	}
}
