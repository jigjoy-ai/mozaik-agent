import { Loop } from "../../domain/loop/loop"
import { LoopRepository } from "../../domain/loop/repository"
import { AgentRepository } from "../../domain/agent/agent-repository"
import { LoopCheckpoint } from "../../domain/loop/checkpoint"
import { LoopHistoryRepository } from "../../domain/loop/history-repository"
import { LoopHistory } from "../../domain/loop/history"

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
		const loop = Loop.create()
		await this.loopRepository.save(loop)

		const loopHistory = new LoopHistory()
		const checkpoint = loop.getCheckpoint()
		loopHistory.append(checkpoint)
		await this.loopHistoryRepository.save(loop.id, loopHistory)
		return checkpoint
	}
}
