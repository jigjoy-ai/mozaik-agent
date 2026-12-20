import { Instruction } from "@loop/instruction/instruction"
import { LoopCheckpoint } from "@loop/checkpoint"
import { LoopRepository } from "@loop/repository"

export type SetBreakpointInput = {
	loopId: string
	instruction: Instruction
}

export class SetBreakpointUseCase {
	constructor(private readonly loopRepository: LoopRepository) {}

	async execute(input: SetBreakpointInput): Promise<LoopCheckpoint> {
		const loop = await this.loopRepository.findById(input.loopId)
		if (!loop) {
			throw new Error("Loop not found")
		}

		loop.setPendingInstruction(input.instruction)

		await this.loopRepository.save(loop)
		return loop.getCheckpoint()
	}
}
