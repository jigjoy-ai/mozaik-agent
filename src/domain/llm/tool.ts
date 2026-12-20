export interface ToolDefinition {
	name: string
	description: string
	parameters: Record<string, unknown>
	strict: boolean
}

export interface Tool {
	invoke: (args: Record<string, unknown>) => Promise<unknown> | unknown
}

import { ContextItem } from "@llm/context"
import { Processor } from "@loop/instruction/processor"

export type ToolCallParams = {
	readonly requestId: string
	readonly toolName: string
	readonly toolArguments: string
}

export type ToolCallResult = {
	readonly type: "tool_call_output"
	items: ContextItem[]
}

export type ToolCallSnapshot = {
	parameters: ToolCallParams
	result?: ToolCallResult
}

export interface ToolCallProcessor extends Processor {
	run(input: ToolCallParams): Promise<ToolCallResult>
}
