import { InstructionRegistry } from "@agent/domain/instruction/instruction-registry"
import { Loop } from "@agent/domain/loop/loop"
import { LoopHistory } from "@agent/domain/loop/loop-history"
import { LoopHistoryRepository } from "@agent/domain/loop/loop-history-repository"

export type ReplayLoopInput = {
	loopId: string
}

export class ReplayLoopUseCase {
	constructor(
		private readonly loopHistoryRepository: LoopHistoryRepository,
		private readonly instructionRegistry: InstructionRegistry,
	) {}

	async execute(input: ReplayLoopInput): Promise<void> {
		const loopHistory: LoopHistory | undefined = await this.loopHistoryRepository.get(input.loopId)
		if (!loopHistory) {
			throw new Error("Loop history not found")
		}

		const checkpoints = loopHistory.getCheckpoints()
		for (const checkpoint of checkpoints) {
			const loop = Loop.rehydrate(checkpoint)
			const pendingInstruction = loop.getPendingInstruction()
			if (!pendingInstruction) {
				throw new Error("Pending instruction not found")
			}

			const instruction = this.instructionRegistry.getInstruction(pendingInstruction.type)
			if (!instruction) {
				throw new Error("Instruction not found")
			}

			if (instruction.type === "inference") {
				continue
			}

			await instruction.run(pendingInstruction.parameters)
		}
	}
}
