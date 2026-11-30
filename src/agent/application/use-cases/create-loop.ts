import { Loop } from "@agent/domain/loop/loop"
import { LoopRepository } from "@agent/domain/loop/loop-repository"
import { AgentRepository } from "@agent/domain/agent/agent-repository"
import { LoopCheckpoint } from "@agent/domain/loop/loop-checkpoint"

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
		const loop = Loop.create(input.agentId)
		await this.loopRepository.save(loop)
		return {
			id: loop.id,
			assignee: loop.assignee,
			state: loop.state,
			pendingInstruction: loop.pendingInstruction,
		}
	}
}
