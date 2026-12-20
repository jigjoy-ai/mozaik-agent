import { InstructionParams, InstructionResult } from "@loop/instruction/instruction"

export interface Processor {
	run(params: InstructionParams): Promise<InstructionResult>
}

export interface ProcessorRegistry {
	register(type: string, processor: Processor): void
	get(type: string): Processor
}
