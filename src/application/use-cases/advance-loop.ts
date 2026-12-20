import { Loop } from "@loop/loop"
import { LoopRepository } from "@loop/repository"
import { InstructionRegistry } from "@loop/instruction"
import { LoopSnapshot } from "@loop/snapshot"
import { InstructionSnapshot } from "@loop/instruction"

export type AdvanceLoopInput = {
	loopId: string
}

export class AdvanceLoopUseCase {
	constructor(
		private readonly loopRepository: LoopRepository,
		private readonly instructionRegistry: InstructionRegistry,
	) {}

	async execute(input: AdvanceLoopInput): Promise<LoopSnapshot> {
		const loop: Loop | undefined = await this.loopRepository.findById(input.loopId)
		if (!loop) {
			throw new Error("Loop not found")
		}

		const inProgress = loop.inProgress
		if (!inProgress) {
			throw new Error("No instruction in progress")
		}

		const instruction = this.instructionRegistry.get(inProgress.type)
		if (!instruction) {
			throw new Error("Instruction not found")
		}

		const result = await instruction.run(inProgress.parameters)

		const snapshot = {
			type: inProgress.type,
			parameters: inProgress.parameters,
			result: result,
		} as InstructionSnapshot

		loop.finish(snapshot)

		await this.loopRepository.save(loop)

		return loop.getSnapshot()
	}
}
