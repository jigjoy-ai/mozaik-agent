import { Processor } from "@loop/instruction/processor"

export class ProcessorRegistry {
	private readonly instructions: Map<string, Processor> = new Map()

	register(type: string, instruction: Processor): void {
		this.instructions.set(type, instruction)
	}

	get(type: string): Processor {
		const instruction = this.instructions.get(type)
		if (!instruction) {
			throw new Error(`Instruction type ${type} not found`)
		}
		return instruction
	}
}
