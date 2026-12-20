import { StructuredOutputFormat } from "@llm/request-validation/structured-output"
import type { Context, ModelOutputItem } from "@llm/context"
import type { ToolDefinition } from "@llm/tool"
import { TokenUsage } from "@llm/token-usage"
import { Processor } from "@loop/instruction/processor"

export type InferenceParams = {
	model: string
	maxOutputTokens?: number
	reasoningEffort?: string
	tools?: ToolDefinition[]
	streaming?: boolean
	structuredOutput?: StructuredOutputFormat
	context: Context
}

export type InferenceResult = {
	readonly type: "inference_output"
	items: ModelOutputItem[]
	tokenUsage?: TokenUsage | undefined
	rawResponse: any
}

export interface InferenceProcessor extends Processor {
	run(input: InferenceParams): Promise<InferenceResult>
}
