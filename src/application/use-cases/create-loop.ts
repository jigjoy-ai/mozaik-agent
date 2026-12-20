import { Loop } from "@loop/loop"
import { LoopRepository } from "@loop/repository"
import { AgentRepository } from "@agent/agent-repository"
import { LoopCheckpoint } from "@loop/checkpoint"

export type CreateLoopInput = {
	agentId: string
}

export class CreateLoopUseCase {
	constructor(
		private readonly agentRepository: AgentRepository,
		private readonly loopRepository: LoopRepository,
	) {}

	async execute(input: CreateLoopInput): Promise<LoopCheckpoint> {
		const agent = await this.agentRepository.findById(input.agentId)
		if (!agent) {
			throw new Error("Agent not found")
		}

		const agentRecord = agent.toRecord()
		const loop = Loop.create()
		await this.loopRepository.save(loop)

		const checkpoint = loop.getCheckpoint()
		return checkpoint
	}
}
