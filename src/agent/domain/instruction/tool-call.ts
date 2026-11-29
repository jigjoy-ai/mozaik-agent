import { ToolCallResultItem } from "../inference/context"
import { Instruction } from "./instruction"

export type ToolCallParams = {
	readonly toolName: string
	readonly toolArguments: string
}

export type ToolCallBreakpoint = {
	readonly type: "tool_call"
	readonly requestId: string
	readonly parameters: ToolCallParams
}

export type ToolCallResult = {
	readonly type: "tool_call_output"
	items: ToolCallResultItem[]
}

export abstract class ToolCallInstruction extends Instruction {
	abstract run(input: ToolCallParams): Promise<ToolCallResult>
}
