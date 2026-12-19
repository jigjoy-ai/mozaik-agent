import { InferenceParams, InferenceResult } from "../instruction/inference"
import { ToolCallParams, ToolCallResult } from "../instruction/tool-call"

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

export type Instruction = Inference | ToolCall
