import type { ToolDefinition } from "@llm/tool"
import type { Context } from "@llm/context"

export type AgentRecord = {
	id: string
	name: string
	instruction: string
	tools: ToolDefinition[]
	context: Context
}
