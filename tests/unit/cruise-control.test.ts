import { beforeEach, describe, expect, it } from "@rstest/core"
import { createAgentDependencies } from "@src/agent-dependencies"
import { AgentUseCases, createAgentUseCases } from "@src/agent-use-cases"
import { supportedModels } from "@infrastructure/providers/supported-models"
import type { GearSpec } from "@gearbox/gear"
import { Loop } from "@loop/loop"
import type { LoopSnapshot } from "@loop/snapshot"
import type { ModelOutputItem } from "@llm/context"
import type { InferenceParams } from "@llm/inference"

const call = (requestId: string, name: string): ModelOutputItem => ({ type: "tool_call", requestId, name, args: "{}" })

describe("continuing a loop after an instruction completes", () => {
	let useCases: AgentUseCases
	let requests: InferenceParams[]
	let calls: string[]
	let onCall: () => Promise<unknown>

	beforeEach(() => {
		requests = []
		calls = []
		onCall = async () => undefined
		const outputs: ModelOutputItem[][] = [
			[call("1", "read_file"), call("2", "delete_file")],
			[{ type: "model_message", text: "Done" }],
		]
		const { specification } = supportedModels[0]
		const endpoint = {
			infer: async (params: InferenceParams) => {
				requests.push(params)
				return { type: "inference_output" as const, items: outputs[requests.length - 1], rawResponse: {} }
			},
			stream: () => {
				throw new Error("not used")
			},
		}
		const dependencies = createAgentDependencies({
			inferenceRunnerConfig: { supportedModels: [{ specification, endpoint }] },
		})
		for (const name of ["read_file", "delete_file"]) {
			dependencies.toolRegistry.registerTool(name, {
				invoke: async () => {
					calls.push(name)
					await onCall()
					return `${name} ok`
				},
			})
		}
		useCases = createAgentUseCases(dependencies)
	})

	async function startLoop(mode?: GearSpec): Promise<string> {
		const agent = await useCases.createAgent.execute({ name: "a", instruction: "i", tools: [] })
		const loop = await useCases.createLoop.execute({ agentId: agent.id, mode })
		await useCases.setInstruction.execute({
			loopId: loop.id,
			instruction: {
				type: "inference",
				parameters: {
					model: supportedModels[0].specification.name,
					maxOutputTokens: 100,
					context: { items: [{ type: "user_message", text: "Go" }] },
				},
			},
		})
		return loop.id
	}

	const advance = (loopId: string) => useCases.steerLoop.execute({ loopId, command: "advance" })

	it("runs until the model answers on one advance in cruise control", async () => {
		const { loop } = await advance(await startLoop())

		expect(loop.done.map(({ type }) => type)).toEqual(["inference", "tool_call", "tool_call", "inference"])
		expect(loop.inProgress).toBeUndefined()
		expect(requests[1].maxOutputTokens).toBe(100)
		expect(requests[1].context.items.map(({ type }) => type)).toEqual([
			"user_message",
			"tool_call",
			"tool_call",
			"tool_call_result",
			"tool_call_result",
		])
	})

	it("runs one instruction per advance in manual and keeps the next one ready", async () => {
		const loopId = await startLoop({ type: "manual" })

		const first = await advance(loopId)
		expect(first.loop.done).toHaveLength(1)
		expect(first.loop.inProgress).toMatchObject({ type: "tool_call", parameters: { name: "read_file" } })
		expect(first.loop.todo.map(({ type }) => type)).toEqual(["tool_call", "inference"])
		expect(calls).toEqual([])

		await advance(loopId)
		expect(calls).toEqual(["read_file"])
	})

	it("keeps what is left to do when restored from a saved snapshot", async () => {
		const { loop } = await advance(await startLoop({ type: "manual" }))
		const saved = JSON.parse(JSON.stringify(loop)) as LoopSnapshot

		expect(Loop.rehydrate(saved).todo).toEqual(saved.todo)
		expect(saved.todo).toHaveLength(2)
	})

	it("stops before the tool at a breakpoint", async () => {
		const loopId = await startLoop({ type: "conditional", stopAt: { type: "tool", name: "delete_file" } })
		const { loop } = await advance(loopId)

		expect(calls).toEqual(["read_file"])
		expect(loop.inProgress).toMatchObject({ parameters: { name: "delete_file" } })
	})

	it("stops running on its own when shifted to manual along the way", async () => {
		const loopId = await startLoop()
		onCall = () => useCases.shiftLoop.execute({ loopId, mode: { type: "manual" } })
		const { loop } = await advance(loopId)

		expect(calls).toEqual(["read_file"])
		expect(loop.inProgress).toMatchObject({ parameters: { name: "delete_file" } })
	})
})
