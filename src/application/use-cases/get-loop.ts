import { LoopCheckpoint } from "../../domain/loop/checkpoint"
import { LoopRepository } from "../../domain/loop/repository"

export class GetLoopUseCase {
	constructor(private readonly loopRepository: LoopRepository) {}

	async execute(id: string): Promise<LoopCheckpoint> {
		const loop = await this.loopRepository.findById(id)
		if (!loop) {
			throw new Error("Loop not found")
		}
		return {
			id: loop.id,
			pendingInstruction: loop.pendingInstruction,
			history: loop.history,
		}
	}
}
