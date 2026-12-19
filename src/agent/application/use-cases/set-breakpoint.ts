import { Instruction } from "@agent/domain/loop/instruction"
import { LoopCheckpoint } from "@agent/domain/loop/loop-checkpoint"
import { LoopHistoryRepository } from "@agent/domain/loop/loop-history-repository"
import { LoopRepository } from "@agent/domain/loop/loop-repository"

export type SetBreakpointInput = {
	loopId: string
	instruction: Instruction
}

export class SetBreakpointUseCase {
	constructor(
		private readonly loopRepository: LoopRepository,
		private readonly loopHistoryRepository: LoopHistoryRepository,
	) {}

	async execute(input: SetBreakpointInput): Promise<LoopCheckpoint> {
		const loop = await this.loopRepository.findById(input.loopId)
		if (!loop) {
			throw new Error("Loop not found")
		}

		const loopHistory = await this.loopHistoryRepository.get(input.loopId)
		if (!loopHistory) {
			throw new Error("Loop history not found")
		}

		loop.setPendingInstruction(input.instruction)

		loopHistory.append(loop.getCheckpoint())
		await this.loopRepository.save(loop)
		return loop.getCheckpoint()
	}
}
