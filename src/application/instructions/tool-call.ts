import { ToolCallParams } from "@llm/tool"
import { ToolCallResult } from "@llm/tool"
import { ToolRegistry } from "@loop/tool-registry"
import { Tool } from "@llm/tool"
import { ToolCallInstruction } from "@loop/instruction"

export class ToolCall extends ToolCallInstruction {
	constructor(private readonly toolRegistry: ToolRegistry) {
		super()
	}

	async run(params: ToolCallParams): Promise<ToolCallResult> {
		const tool = this.toolRegistry.getTool(params.name)
		if (!tool) {
			throw new Error(`Tool not found: ${params.name}`)
		}
		const output = await this.call(params, tool)

		return output
	}

	createResult(requestId: string, resultText: string): ToolCallResult {
		return {
			type: "tool_call_output",
			items: [
				{
					type: "tool_call_result",
					requestId: requestId,
					result: {
						type: "input_text",
						text: resultText,
					},
				},
			],
		}
	}

	private async call(input: ToolCallParams, tool: Tool): Promise<ToolCallResult> {
		try {
			const result = await tool.invoke(JSON.parse(input.args))
			const resultText = typeof result === "string" ? result : JSON.stringify(result)
			return this.createResult(input.requestId, resultText)
		} catch (error) {
			return this.createResult(input.requestId, `Error calling tool: ${error}`)
		}
	}
}
