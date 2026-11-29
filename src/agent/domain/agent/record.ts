import type { ToolDefinition } from "@agent/domain/inference/tool"
import type { Context } from "../inference/context"

export type AgentRecord = {
	id: string
	name: string
	instruction: string
	tools: ToolDefinition[]
	context: Context
}
