import { Instruction, InstructionRegistry } from "@loop/instruction"

export class InMemoryInstructionRegistry implements InstructionRegistry {
	private readonly instructions: Map<string, Instruction> = new Map()

	register(type: string, instruction: Instruction): void {
		this.instructions.set(type, instruction)
	}

	get(type: string): Instruction {
		const instruction = this.instructions.get(type)
		if (!instruction) {
			throw new Error(`Instruction type ${type} not found`)
		}
		return instruction
	}
}
