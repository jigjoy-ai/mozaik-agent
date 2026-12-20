import { ToolCallParams } from "@llm/tool"
import { ToolCallResult } from "@llm/tool"
import { ToolRegistry } from "@loop/tool-registry"
import { Tool } from "@llm/tool"
import { Instruction } from "@loop/instruction/instruction"

export class DefaultToolCallProcessor extends Instruction<ToolCallParams, ToolCallResult> {
	constructor(private readonly toolRegistry: ToolRegistry) {
		super()
	}

	async run(params: ToolCallParams): Promise<ToolCallResult> {
		const tool = this.toolRegistry.getTool(params.toolName)
		if (!tool) {
			throw new Error(`Tool not found: ${params.toolName}`)
		}
		const output = await this.call(params, tool)

		return output
	}

	private async call(input: ToolCallParams, tool: Tool): Promise<ToolCallResult> {
		try {
			const result = await tool.invoke(JSON.parse(input.toolArguments))
			const resultText = typeof result === "string" ? result : JSON.stringify(result)
			return {
				type: "tool_call_output",
				items: [
					{
						type: "tool_call_result",
						requestId: input.requestId,
						result: {
							type: "input_text",
							text: resultText,
						},
					},
				],
			}
		} catch (error) {
			return {
				type: "tool_call_output",
				items: [
					{
						type: "tool_call_result",
						requestId: input.requestId,
						result: {
							type: "input_text",
							text: `Error calling tool: ${error}`,
						},
					},
				],
			}
		}
	}
}
