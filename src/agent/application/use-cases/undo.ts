import { LoopHistoryRepository } from "@agent/domain/loop/loop-history-repository"
import { LoopRepository } from "@agent/domain/loop/loop-repository"
import { LoopCheckpoint } from "@agent/domain/loop/loop-checkpoint"
import { AgentRepository } from "@agent/domain/agent/agent-repository"

export type UndoInput = {
	loopId: string
}

export class UndoUseCase {
	constructor(
		private readonly agentRepository: AgentRepository,
		private readonly loopRepository: LoopRepository,
		private readonly loopHistoryRepository: LoopHistoryRepository,
	) {}
	async execute(input: UndoInput): Promise<LoopCheckpoint> {
		const loopHistory = await this.loopHistoryRepository.get(input.loopId)
		if (!loopHistory) {
			throw new Error("Loop history not found")
		}
		const loop = await this.loopRepository.findById(input.loopId)
		if (!loop) {
			throw new Error("Loop not found")
		}
		const checkpoint = loopHistory.undo()
		if (!checkpoint) {
			throw new Error("No checkpoint found")
		}
		const agent = await this.agentRepository.findById(checkpoint.agent.id)
		if (!agent) {
			throw new Error("Agent not found")
		}
		loop.setCheckpoint(checkpoint)
		agent.restore(checkpoint.agent)
		await Promise.all([
			this.loopRepository.save(loop),
			this.agentRepository.save(agent),
			this.loopHistoryRepository.save(loop.id, loopHistory),
		])
		return loop.getCheckpoint()
	}
}
