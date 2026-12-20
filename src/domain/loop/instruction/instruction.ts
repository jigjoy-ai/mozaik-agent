import { InferenceParams, InferenceResult } from "@llm/inference"
import { ToolCallParams, ToolCallResult } from "@llm/tool"

export type InstructionParams = InferenceParams | ToolCallParams
export type InstructionResult = InferenceResult | ToolCallResult

export type InstructionType = "inference" | "tool_call"

export type Inference = {
	readonly type: "inference"
	readonly parameters: InferenceParams
	result?: InferenceResult
}

export type ToolCall = {
	readonly type: "tool_call"
	readonly parameters: ToolCallParams
	result?: ToolCallResult
}

export type Instruction = ToolCall | Inference
