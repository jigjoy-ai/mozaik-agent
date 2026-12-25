import type { ContextItem, ToolCallItem, ToolCallResultItem } from "@llm/context"
import type { InferenceSnapshot, InstructionSnapshot } from "@loop/instruction"

/**
 * What follows from the work already done: the tool calls the model asked for, one by one,
 * then an inference that sees their results. Nothing follows once the model has answered.
 */
export function getPendingInstruction(done: InstructionSnapshot[]): InstructionSnapshot | undefined {
	const lastInferenceIndex = done.map(({ type }) => type).lastIndexOf("inference")
	if (lastInferenceIndex === -1) return undefined

	const inference = done[lastInferenceIndex] as InferenceSnapshot
	const output: ContextItem[] = inference.result?.items ?? []
	const toolCalls = output.filter((item): item is ToolCallItem => item.type === "tool_call")
	if (toolCalls.length === 0) return undefined

	const toolOutput = itemsOf(done.slice(lastInferenceIndex + 1))
	const pendingCall = toolCalls.find((call) => !hasResult(call, toolOutput))
	if (pendingCall) {
		const { requestId, name, args } = pendingCall
		return { type: "tool_call", parameters: { requestId, name, args } }
	}

	const { parameters } = inference
	return {
		type: "inference",
		parameters: { ...parameters, context: { items: [...parameters.context.items, ...output, ...toolOutput] } },
	}
}

function itemsOf(instructions: InstructionSnapshot[]): ContextItem[] {
	return instructions.reduce<ContextItem[]>((items, { result }) => [...items, ...(result?.items ?? [])], [])
}

function hasResult(call: ToolCallItem, items: ContextItem[]): boolean {
	return items
		.filter((item): item is ToolCallResultItem => item.type === "tool_call_result")
		.some((item) => item.requestId === call.requestId)
}
