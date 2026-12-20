import { InferenceParams, InferenceResult } from "./inference"
import { ToolCallParams, ToolCallResult } from "./tool-call"

export type InstructionParams = InferenceParams | ToolCallParams
export type InstructionResult = InferenceResult | ToolCallResult

export abstract class Instruction {
	abstract type: string

	abstract run(params: InstructionParams): Promise<InstructionResult>
}
