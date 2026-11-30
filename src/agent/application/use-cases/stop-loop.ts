import { LoopRepository } from "@agent/domain/loop/loop-repository"

export type StopLoopInput = {
	loopId: string
	reason: string
}

export class StopLoopUseCase {
	constructor(private readonly loopRepository: LoopRepository) {}

	async execute(input: StopLoopInput): Promise<void> {
		const loop = await this.loopRepository.findById(input.loopId)
		if (!loop) {
			throw new Error("Loop not found")
		}
		loop.stop(input.reason)
		await this.loopRepository.save(loop)
	}
}
