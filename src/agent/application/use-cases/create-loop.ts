import { Loop } from "@agent/domain/loop/loop"
import { LoopRepository } from "@agent/domain/loop/loop-repository"
import { AgentRepository } from "@agent/domain/agent/agent-repository"
import { LoopCheckpoint } from "@agent/domain/loop/loop-checkpoint"
import { LoopHistoryRepository } from "@agent/domain/loop/loop-history-repository"
import { LoopHistory } from "@agent/domain/loop/loop-history"

export type CreateLoopInput = {
	agentId: string
}

export class CreateLoopUseCase {
	constructor(
		private readonly agentRepository: AgentRepository,
		private readonly loopRepository: LoopRepository,
		private readonly loopHistoryRepository: LoopHistoryRepository,
	) {}

	async execute(input: CreateLoopInput): Promise<LoopCheckpoint> {
		const agent = await this.agentRepository.findById(input.agentId)
		if (!agent) {
			throw new Error("Agent not found")
		}

		const agentRecord = agent.toRecord()
		const loop = Loop.create(agentRecord)
		await this.loopRepository.save(loop)

		const loopHistory = new LoopHistory()
		const checkpoint = loop.getCheckpoint()
		loopHistory.append(checkpoint)
		await this.loopHistoryRepository.save(loop.id, loopHistory)
		return checkpoint
	}
}
