import type { GearSpec } from "@gearbox/gear"
import { createGearboxMode } from "@gearbox/gear"
import type { LoopRepository } from "@loop/repository"
import type { LoopSnapshot } from "@loop/snapshot"

export type ShiftLoopInput = {
	loopId: string
	mode: GearSpec
}

export class ShiftLoopUseCase {
	constructor(private readonly loopRepository: LoopRepository) {}

	async execute(input: ShiftLoopInput): Promise<LoopSnapshot> {
		createGearboxMode(input.mode) // reject an invalid gear before it is saved

		const loop = await this.loopRepository.findById(input.loopId)
		if (!loop) {
			throw new Error("Loop not found")
		}

		loop.shift(input.mode)

		await this.loopRepository.save(loop)
		return loop.getSnapshot()
	}
}
