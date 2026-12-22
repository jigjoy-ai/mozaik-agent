import type { AdvanceLoopUseCase } from "@application/use-cases/advance-loop"
import { createGearboxMode } from "@gearbox/gear"
import { Gearbox } from "@gearbox/gearbox"
import type { SteeringCommand } from "@gearbox/steering"
import type { LoopDirective } from "@loop/directive"
import type { LoopRepository } from "@loop/repository"
import type { LoopSnapshot } from "@loop/snapshot"

export type SteerLoopInput = {
	loopId: string
	command: SteeringCommand["type"]
}

export type SteerLoopResult = {
	// What the Gearbox decided: only "execute" runs the instruction in progress.
	directive: LoopDirective
	loop: LoopSnapshot
}

export class SteerLoopUseCase {
	constructor(
		private readonly loopRepository: LoopRepository,
		private readonly advanceLoop: AdvanceLoopUseCase,
	) {}

	async execute(input: SteerLoopInput): Promise<SteerLoopResult> {
		const loop = await this.loopRepository.findById(input.loopId)
		if (!loop) {
			throw new Error("Loop not found")
		}

		const gearbox = new Gearbox(createGearboxMode(loop.mode))
		const directive = gearbox.steer(loop, { type: input.command })

		if (directive.type === "execute") {
			return { directive, loop: await this.advanceLoop.execute({ loopId: loop.id }) }
		}

		return { directive, loop: loop.getSnapshot() }
	}
}
