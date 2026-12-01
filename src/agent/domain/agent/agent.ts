import { AgentRecord } from "@agent/domain/agent/record"
import type { ToolDefinition } from "@agent/domain/inference/tool"
import { UuidGenerator } from "@util/uuid-generator"
import { Context } from "../inference/context"
import { InstructionResult } from "../instruction/instruction"

export class Agent {
	private id: string
	private name: string
	private instruction: string
	private tools: ToolDefinition[]
	private context: Context

	constructor(id: string, name: string, instruction: string, tools: ToolDefinition[], context: Context) {
		this.id = id
		this.name = name
		this.instruction = instruction
		this.tools = tools
		this.context = context
	}

	getId(): string {
		return this.id
	}

	getName(): string {
		return this.name
	}

	getInstruction(): string {
		return this.instruction
	}

	getTools(): ToolDefinition[] {
		return this.tools
	}

	getContext(): Context {
		return this.context
	}

	updateContext(result: InstructionResult): void {
		this.context = {
			items: [...this.context.items, ...result.items],
		}
	}

	toRecord(): AgentRecord {
		return {
			id: this.id,
			name: this.name,
			instruction: this.instruction,
			tools: this.tools,
			context: this.context,
		}
	}

	restore(record: AgentRecord): void {
		this.name = record.name
		this.instruction = record.instruction
		this.tools = structuredClone(record.tools)
		this.context = structuredClone(record.context)
	}

	static create({ name, instruction, tools }: { name: string; instruction: string; tools: ToolDefinition[] }): Agent {
		const id = UuidGenerator.generate()
		const context: Context = {
			items: [
				{
					type: "system_message",
					text: instruction,
				},
			],
		}
		return new Agent(id, name, instruction, tools, context)
	}

	static rehydrate(record: AgentRecord): Agent {
		return new Agent(record.id, record.name, record.instruction, record.tools, record.context)
	}
}
