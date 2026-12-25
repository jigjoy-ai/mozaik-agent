import { GearSpec } from "@gearbox/gear"
import { LoopSnapshot } from "@loop/snapshot"
import { InstructionSnapshot } from "@loop/instruction"
import type { ContextItem, ToolCallItem } from "@llm/context"
import type { InferenceParams } from "@llm/inference"

const DEFAULT_GEAR: GearSpec = { type: "cruise_control" }

// Older snapshots don't carry a mode or a todo list.
type StoredLoopSnapshot = Omit<LoopSnapshot, "mode" | "todo"> & Partial<Pick<LoopSnapshot, "mode" | "todo">>

export class Loop {
	id: string
	mode: GearSpec
	todo: InstructionSnapshot[]
	inProgress?: InstructionSnapshot
	done: InstructionSnapshot[]

	private constructor(
		id: string,
		mode: GearSpec,
		todo: InstructionSnapshot[],
		instruction: InstructionSnapshot | undefined,
		done: InstructionSnapshot[],
	) {
		this.id = id
		this.mode = mode
		this.todo = todo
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

		this.planAfter(snapshot)
		;[this.inProgress, ...this.todo] = this.todo
	}

	private planAfter(finished: InstructionSnapshot): void {
		const items: ContextItem[] = finished.result?.items ?? []

		if (finished.type === "tool_call") {
			// The inference waiting in the list has to see this result.
			this.todo = this.todo.map((next) => (next.type === "inference" ? inferWith(next.parameters, items) : next))
			return
		}

		const toolCalls = items.filter((item): item is ToolCallItem => item.type === "tool_call").map(callTool)
		if (toolCalls.length > 0) {
			this.todo = [...toolCalls, inferWith(finished.parameters, items)]
		}
	}

	restore(snapshot: StoredLoopSnapshot): void {
		this.id = snapshot.id
		this.mode = snapshot.mode ?? DEFAULT_GEAR
		this.todo = snapshot.todo ?? []
		this.inProgress = snapshot.inProgress
		this.done = snapshot.done
	}

	getSnapshot(): LoopSnapshot {
		return {
			id: this.id,
			mode: this.mode,
			todo: this.todo,
			inProgress: this.inProgress,
			done: this.done,
		}
	}

	static create(mode: GearSpec = DEFAULT_GEAR): Loop {
		const id = crypto.randomUUID()
		return new Loop(id, mode, [], undefined, [])
	}

	static rehydrate(snapshot: StoredLoopSnapshot): Loop {
		return new Loop(
			snapshot.id,
			snapshot.mode ?? DEFAULT_GEAR,
			snapshot.todo ?? [],
			snapshot.inProgress,
			snapshot.done,
		)
	}
}

function callTool({ requestId, name, args }: ToolCallItem): InstructionSnapshot {
	return { type: "tool_call", parameters: { requestId, name, args } }
}

function inferWith(parameters: InferenceParams, items: ContextItem[]): InstructionSnapshot {
	return {
		type: "inference",
		parameters: { ...parameters, context: { items: [...parameters.context.items, ...items] } },
	}
}
