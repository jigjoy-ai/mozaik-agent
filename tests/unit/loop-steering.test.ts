import { beforeEach, describe, expect, it } from "@rstest/core"
import { createAgentDependencies } from "@src/agent-dependencies"
import { AgentUseCases, createAgentUseCases } from "@src/agent-use-cases"
import { BreakpointSpec, createBreakpoint, GearSpec } from "@gearbox/gear"
import { Loop } from "@loop/loop"
import { LoopRepository } from "@loop/repository"
import { LoopSnapshot } from "@loop/snapshot"

// Stores serialized snapshots, like a database would, so no Loop instance is shared between calls.
class SerializingLoopRepository implements LoopRepository {
	private readonly rows = new Map<string, string>()

	async save(loop: Loop): Promise<void> {
		this.rows.set(loop.id, JSON.stringify(loop.getSnapshot()))
	}

	async findById(id: string): Promise<Loop | undefined> {
		const row = this.rows.get(id)
		return row ? Loop.rehydrate(JSON.parse(row) as LoopSnapshot) : undefined
	}
}

const toolCall = (name: string) =>
	({ type: "tool_call", parameters: { type: "tool_call", requestId: "1", name, args: "{}" } }) as const

describe("steering a loop", () => {
	let useCases: AgentUseCases
	let calls: string[]
	let whileRunning: () => Promise<unknown>

	beforeEach(() => {
		calls = []
		whileRunning = async () => undefined
		const dependencies = createAgentDependencies({ loopRepository: new SerializingLoopRepository() })
		for (const name of ["read_file", "delete_file"]) {
			dependencies.toolRegistry.registerTool(name, {
				invoke: async () => {
					calls.push(name)
					await whileRunning()
					return "ok"
				},
			} as never)
		}
		useCases = createAgentUseCases(dependencies)
	})

	async function startLoop(tool: string, mode?: GearSpec): Promise<string> {
		const agent = await useCases.createAgent.execute({ name: "a", instruction: "i", tools: [] })
		const loop = await useCases.createLoop.execute({ agentId: agent.id, mode })
		await useCases.setInstruction.execute({ loopId: loop.id, instruction: toolCall(tool) })
		return loop.id
	}

	it("starts in cruise control and runs the instruction in progress on advance", async () => {
		const loopId = await startLoop("read_file")
		const { directive, loop } = await useCases.steerLoop.execute({ loopId, command: "advance" })

		expect(directive.type).toBe("execute")
		expect(calls).toEqual(["read_file"])
		expect(loop.mode).toEqual({ type: "cruise_control" })
		expect(loop.inProgress).toBeUndefined()
		expect(loop.done).toHaveLength(1)
	})

	it("waits when nothing is in progress", async () => {
		const loopId = await startLoop("read_file")
		await useCases.steerLoop.execute({ loopId, command: "advance" })
		const { directive } = await useCases.steerLoop.execute({ loopId, command: "advance" })

		expect(directive.type).toBe("wait")
		expect(calls).toHaveLength(1)
	})

	it.each(["pause", "stop"] as const)("does not run the instruction on %s", async (command) => {
		const loopId = await startLoop("read_file")
		const { loop } = await useCases.steerLoop.execute({ loopId, command })

		expect(calls).toEqual([])
		expect(loop.inProgress).toBeDefined()
	})

	it("stops at a breakpoint until the loop is shifted", async () => {
		const loopId = await startLoop("delete_file", {
			type: "conditional",
			stopAt: { type: "tool", name: "delete_file" },
		})

		const stopped = await useCases.steerLoop.execute({ loopId, command: "advance" })
		expect(stopped.directive.type).toBe("stop")
		expect(stopped.loop.inProgress).toBeDefined()
		expect(calls).toEqual([])

		await useCases.shiftLoop.execute({ loopId, mode: { type: "manual" } })
		await useCases.steerLoop.execute({ loopId, command: "advance" })
		expect(calls).toEqual(["delete_file"])
	})

	it("keeps a shift made while an instruction is running", async () => {
		const loopId = await startLoop("read_file")
		whileRunning = () => useCases.shiftLoop.execute({ loopId, mode: { type: "manual" } })

		const { loop } = await useCases.steerLoop.execute({ loopId, command: "advance" })

		expect(loop.mode).toEqual({ type: "manual" })
		expect(loop.done).toHaveLength(1)
		expect((await useCases.getLoop.execute(loopId)).mode).toEqual({ type: "manual" })
	})

	it("rejects an invalid gear without changing the loop", async () => {
		const loopId = await startLoop("read_file")
		const mode = { type: "conditional", stopAt: { and: [] } } as GearSpec

		await expect(useCases.shiftLoop.execute({ loopId, mode })).rejects.toThrow("at least one")
		await expect(useCases.shiftLoop.execute({ loopId, mode: { type: "turbo" } as never })).rejects.toThrow(
			"Unknown gear",
		)
		expect((await useCases.getLoop.execute(loopId)).mode).toEqual({ type: "cruise_control" })
	})

	it("restores loops saved before they had a mode", () => {
		expect(Loop.rehydrate({ id: "old", done: [] }).mode).toEqual({ type: "cruise_control" })
	})
})

describe("breakpoint specs", () => {
	const isTool: BreakpointSpec = { type: "tool_call" }
	const isDelete: BreakpointSpec = { type: "tool", name: "delete_file" }

	it.each([
		[isTool, true],
		[isDelete, false],
		[{ and: [isTool, isDelete] }, false],
		[{ or: [isTool, isDelete] }, true],
		[{ and: [isTool, { not: isDelete }] }, true],
	] as [BreakpointSpec, boolean][])("%j on a read_file call is %s", (spec, expected) => {
		const loop = Loop.create()
		loop.startWorking(toolCall("read_file"))
		expect(createBreakpoint(spec).isSatisfiedBy(loop)).toBe(expected)
	})
})
