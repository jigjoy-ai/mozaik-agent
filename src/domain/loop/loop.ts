import { GearSpec } from "@gearbox/gear"
import { LoopSnapshot } from "@loop/snapshot"
import { InstructionSnapshot } from "@loop/instruction"
import { getPendingInstruction } from "@loop/pending-instruction"

const DEFAULT_GEAR: GearSpec = { type: "cruise_control" }

// Snapshots saved before the Loop had a gear don't carry a mode.
type StoredLoopSnapshot = Omit<LoopSnapshot, "mode"> & { mode?: GearSpec }

export class Loop {
	id: string
	mode: GearSpec
	inProgress?: InstructionSnapshot
	done: InstructionSnapshot[]

	private constructor(
		id: string,
		mode: GearSpec,
		instruction: InstructionSnapshot | undefined,
		done: InstructionSnapshot[],
	) {
		this.id = id
		this.mode = mode
		this.inProgress = instruction
		this.done = done
	}

	shift(mode: GearSpec): void {
		this.mode = mode
	}

	startWorking(instruction: InstructionSnapshot): void {
		if (this.inProgress) {
			throw new Error("An instruction is already pending")
		}

		this.inProgress = instruction
	}

	finish(snapshot: InstructionSnapshot): void {
		if (!this.inProgress) {
			throw new Error("No instruction in progress")
		}

		if (!snapshot.result) {
			throw new Error("Instruction result is required")
		}

		this.done.push(snapshot)

		// The next instruction is ready before anyone decides whether it runs.
		this.inProgress = getPendingInstruction(this.done)
	}

	restore(snapshot: StoredLoopSnapshot): void {
		this.id = snapshot.id
		this.mode = snapshot.mode ?? DEFAULT_GEAR
		this.inProgress = snapshot.inProgress
		this.done = snapshot.done
	}

	getSnapshot(): LoopSnapshot {
		return {
			id: this.id,
			mode: this.mode,
			inProgress: this.inProgress,
			done: this.done,
		}
	}

	static create(mode: GearSpec = DEFAULT_GEAR): Loop {
		const id = crypto.randomUUID()
		return new Loop(id, mode, undefined, [])
	}

	static rehydrate(snapshot: StoredLoopSnapshot): Loop {
		return new Loop(snapshot.id, snapshot.mode ?? DEFAULT_GEAR, snapshot.inProgress, snapshot.done)
	}
}
