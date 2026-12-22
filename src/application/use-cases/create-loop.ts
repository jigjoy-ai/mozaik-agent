import { createGearboxMode, GearSpec } from "@gearbox/gear"
import { Loop } from "@loop/loop"
import { LoopRepository } from "@loop/repository"
import { AgentRepository } from "@agent/agent-repository"
import { LoopSnapshot } from "@loop/snapshot"

export type CreateLoopInput = {
	agentId: string
	mode?: GearSpec
}

export class CreateLoopUseCase {
	constructor(
		private readonly agentRepository: AgentRepository,
		private readonly loopRepository: LoopRepository,
	) {}

	async execute(input: CreateLoopInput): Promise<LoopSnapshot> {
		if (input.mode) {
			createGearboxMode(input.mode) // reject an invalid gear before it is saved
		}

		const agent = await this.agentRepository.findById(input.agentId)
		if (!agent) {
			throw new Error("Agent not found")
		}

		const loop = Loop.create(input.mode)
		await this.loopRepository.save(loop)

		const snapshot = loop.getSnapshot()
		return snapshot
	}
}
