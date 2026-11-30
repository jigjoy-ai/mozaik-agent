import { InferenceParams, InferenceResult } from "@agent/domain/instruction/inference"
import { ToolCallParams, ToolCallResult } from "@agent/domain/instruction/tool-call"

export type InstructionParams = InferenceParams | ToolCallParams
export type InstructionResult = InferenceResult | ToolCallResult

export abstract class Instruction {
	abstract type: string

	abstract run(params: InstructionParams): Promise<InstructionResult>
}
