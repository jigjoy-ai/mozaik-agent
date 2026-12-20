import { ToolCallParams } from "@llm/tool"
import { ToolCallProcessor, ToolCallResult } from "@llm/tool"
import { ToolRegistry } from "@loop/tool-registry"
import { Tool } from "@llm/tool"

export class DefaultToolCallProcessor implements ToolCallProcessor {
	constructor(private readonly toolRegistry: ToolRegistry) {}

	async run(input: ToolCallParams): Promise<ToolCallResult> {
		const tool = this.toolRegistry.getTool(input.toolName)
		if (!tool) {
			throw new Error(`Tool not found: ${input.toolName}`)
		}
		const output = await this.call(input, tool)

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
