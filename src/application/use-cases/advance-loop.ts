import { Loop } from "@loop/loop"
import { LoopRepository } from "@loop/repository"
import { ProcessorRegistry } from "@src/domain/loop/instruction/processor"
import { InstructionResult } from "@loop/instruction/instruction"
import { LoopCheckpoint } from "@loop/checkpoint"

export type AdvanceLoopInput = {
	loopId: string
}

export class AdvanceLoopUseCase {
	constructor(
		private readonly loopRepository: LoopRepository,
		private readonly processorRegistry: ProcessorRegistry,
	) {}

	async execute(input: AdvanceLoopInput): Promise<LoopCheckpoint> {
		const loop: Loop | undefined = await this.loopRepository.findById(input.loopId)
		if (!loop) {
			throw new Error("Loop not found")
		}

		// const agent: Agent | undefined = await this.agentRepository.findById(loop.agent.id)
		// if (!agent) {
		// 	throw new Error("Agent not found")
		// }

		const pendingInstruction = loop.getPendingInstruction()
		if (!pendingInstruction) {
			throw new Error("No pending instruction found")
		}

		const processor = this.processorRegistry.get(pendingInstruction.type)
		if (!processor) {
			throw new Error("Processor not found")
		}

		const result: InstructionResult = await processor.run(pendingInstruction.parameters)

		//agent.updateContext(result)
		pendingInstruction.result = result

		loop.resolvePendingInstruction(pendingInstruction)

		await this.loopRepository.save(loop)

		return loop.getCheckpoint()
	}
}
