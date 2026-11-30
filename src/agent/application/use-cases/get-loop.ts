import { LoopCheckpoint } from "@agent/domain/loop/loop-checkpoint"
import { LoopRepository } from "@agent/domain/loop/loop-repository"

export class GetLoopUseCase {
	constructor(private readonly loopRepository: LoopRepository) {}

	async execute(id: string): Promise<LoopCheckpoint> {
		const loop = await this.loopRepository.findById(id)
		if (!loop) {
			throw new Error("Loop not found")
		}
		return {
			id: loop.id,
			assignee: loop.assignee,
			state: loop.state,
			pendingInstruction: loop.pendingInstruction,
		}
	}
}
