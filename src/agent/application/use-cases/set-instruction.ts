import { InstructionRecord } from "@agent/domain/loop/loop-breakpoint"
import { LoopRepository } from "@agent/domain/loop/loop-repository"

export type SetInstructionInput = {
	loopId: string
	instruction: InstructionRecord
}

export class SetInstructionUseCase {
	constructor(private readonly loopRepository: LoopRepository) {}

	async execute(input: SetInstructionInput): Promise<void> {
		const loop = await this.loopRepository.findById(input.loopId)
		if (!loop) {
			throw new Error("Loop not found")
		}

		loop.setInstruction(input.instruction)
		await this.loopRepository.save(loop)
	}
}
