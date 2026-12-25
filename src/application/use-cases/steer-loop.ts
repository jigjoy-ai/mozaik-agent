import { createGearboxMode } from "@gearbox/gear"
import { Gearbox } from "@gearbox/gearbox"
import type { SteeringCommand, SteeringInput } from "@gearbox/steering"
import type { LoopDirective } from "@loop/directive"
import type { InstructionRegistry, InstructionSnapshot } from "@loop/instruction"
import type { Loop } from "@loop/loop"
import type { LoopRepository } from "@loop/repository"
import type { LoopSnapshot } from "@loop/snapshot"

export type SteerLoopInput = {
	loopId: string
	command: SteeringCommand["type"]
}

export type SteerLoopResult = {
	// What the Gearbox decided about the command. After "execute", `loop` shows where the Loop came to rest.
	directive: LoopDirective
	loop: LoopSnapshot
}

export class SteerLoopUseCase {
	constructor(
		private readonly loopRepository: LoopRepository,
		private readonly instructionRegistry: InstructionRegistry,
	) {}

	async execute(input: SteerLoopInput): Promise<SteerLoopResult> {
		let loop = await this.findLoop(input.loopId)
		const directive = this.steer(loop, { type: input.command })

		let current = directive
		while (current.type === "execute") {
			loop = await this.runAndFinish(input.loopId, current.instruction)
			current = this.steer(loop, { type: "instruction_completed" })
		}

		return { directive, loop: loop.getSnapshot() }
	}

	private steer(loop: Loop, input: SteeringInput): LoopDirective {
		return new Gearbox(createGearboxMode(loop.mode)).steer(loop, input)
	}

	private async runAndFinish(loopId: string, instruction: InstructionSnapshot): Promise<Loop> {
		const finished = await this.run(instruction)

		// The Loop may have been shifted while the instruction was running, so finish the latest version of it.
		const latest = await this.findLoop(loopId)
		latest.finish(finished)
		await this.loopRepository.save(latest)
		return latest
	}

	private async run({ type, parameters }: InstructionSnapshot): Promise<InstructionSnapshot> {
		const result = await this.instructionRegistry.get(type).run(parameters)
		return { type, parameters, result } as InstructionSnapshot
	}

	private async findLoop(id: string): Promise<Loop> {
		const loop = await this.loopRepository.findById(id)
		if (!loop) {
			throw new Error("Loop not found")
		}
		return loop
	}
}
