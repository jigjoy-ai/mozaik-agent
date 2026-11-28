import { Memory } from "@agent/domain/agent/memory"
import { AgentRecord } from "@agent/domain/agent/record"
import type { ToolDefinition } from "@agent/domain/inference/tool"
import { UuidGenerator } from "@util/uuid-generator"

export class Agent {
	private id: string
	private name: string
	private instruction: string
	private memory: Memory
	private tools: ToolDefinition[]

	constructor(id: string, name: string, instruction: string, tools: ToolDefinition[], memory: Memory) {
		this.id = id
		this.name = name
		this.instruction = instruction
		this.memory = memory
		this.tools = tools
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

	getMemory(): Memory {
		return this.memory
	}

	static create({
		name,
		instruction,
		tools,
		memory,
	}: {
		name: string
		instruction: string
		tools: ToolDefinition[]
		memory: Memory
	}): Agent {
		const id = UuidGenerator.generate()
		return new Agent(id, name, instruction, tools, memory)
	}

	static rehydrate(record: AgentRecord): Agent {
		return new Agent(record.id, record.name, record.instruction, record.tools, record.memory)
	}
}
