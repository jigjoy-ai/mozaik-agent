import { InstructionSnapshot } from "@loop/instruction"
import { LoopSnapshot } from "@loop/snapshot"
import { LoopRepository } from "@loop/repository"

export type SetInstructionInput = {
	loopId: string
	instruction: InstructionSnapshot
}

export class SetInstructionUseCase {
	constructor(private readonly loopRepository: LoopRepository) {}

	async execute(input: SetInstructionInput): Promise<LoopSnapshot> {
		const loop = await this.loopRepository.findById(input.loopId)
		if (!loop) {
			throw new Error("Loop not found")
		}

		loop.startWorking(input.instruction)

		await this.loopRepository.save(loop)
		return loop.getSnapshot()
	}
}
