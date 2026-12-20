import { LoopSnapshot } from "@loop/snapshot"
import { LoopRepository } from "@loop/repository"

export class GetLoopUseCase {
	constructor(private readonly loopRepository: LoopRepository) {}

	async execute(id: string): Promise<LoopSnapshot> {
		const loop = await this.loopRepository.findById(id)
		if (!loop) {
			throw new Error("Loop not found")
		}
		return {
			id: loop.id,
			inProgress: loop.inProgress,
			done: loop.done,
		}
	}
}
