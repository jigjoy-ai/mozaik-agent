import { Loop } from "@loop/loop"
import { LoopRepository } from "@loop/repository"
import { ProcessorRegistry } from "@src/domain/loop/instruction/processor"
import { LoopSnapshot } from "@loop/snapshot"
import { InstructionResult, InstructionSnapshot } from "@loop/instruction/instruction"
import { InferenceResult } from "@llm/inference"
import { ToolCallResult } from "@llm/tool"

export type AdvanceLoopInput = {
	loopId: string
}

export class AdvanceLoopUseCase {
	constructor(
		private readonly loopRepository: LoopRepository,
		private readonly processorRegistry: ProcessorRegistry,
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

		const processor = this.processorRegistry.get(inProgress.type)
		if (!processor) {
			throw new Error("Processor not found")
		}

		const result: InstructionResult = await processor.run(inProgress.parameters)

		const snapshot: InstructionSnapshot =
			inProgress.type === "inference"
				? {
						type: inProgress.type,
						parameters: inProgress.parameters,
						result: result as InferenceResult,
					}
				: {
						type: "tool_call",
						parameters: inProgress.parameters,
						result: result as ToolCallResult,
					}

		loop.finsh(snapshot)

		await this.loopRepository.save(loop)

		return loop.getSnapshot()
	}
}
