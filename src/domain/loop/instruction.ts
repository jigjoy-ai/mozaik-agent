import { InferenceParams, InferenceResult } from "@llm/inference"
import { ToolCallParams, ToolCallResult } from "@llm/tool"

export type InstructionParams = InferenceParams | ToolCallParams
export type InstructionResult = InferenceResult | ToolCallResult

export type InstructionType = "inference" | "tool_call"

export type InferenceSnapshot = {
	type: "inference"
	readonly parameters: InferenceParams
	readonly result?: InferenceResult
}

export type ToolCallSnapshot = {
	type: "tool_call"
	readonly parameters: ToolCallParams
	readonly result?: ToolCallResult
}

export type InstructionSnapshot = InferenceSnapshot | ToolCallSnapshot

export abstract class Instruction<Params = unknown, Result = unknown> {
	abstract run(params: Params): Promise<Result>
}

export abstract class InferenceInstruction extends Instruction<InferenceParams, InferenceResult> {}

export abstract class ToolCallInstruction extends Instruction<ToolCallParams, ToolCallResult> {}

export interface InstructionRegistry {
	register(type: string, instruction: Instruction): void
	get(type: string): Instruction
}
