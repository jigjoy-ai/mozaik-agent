import { InstructionSnapshot } from "@loop/instruction/instruction"
import { LoopSnapshot } from "@loop/snapshot"
import { LoopRepository } from "@loop/repository"

export type SetBreakpointInput = {
	loopId: string
	instruction: InstructionSnapshot
}

export class SetBreakpointUseCase {
	constructor(private readonly loopRepository: LoopRepository) {}

	async execute(input: SetBreakpointInput): Promise<LoopSnapshot> {
		const loop = await this.loopRepository.findById(input.loopId)
		if (!loop) {
			throw new Error("Loop not found")
		}

		loop.startWorking(input.instruction)

		await this.loopRepository.save(loop)
		return loop.getSnapshot()
	}
}
