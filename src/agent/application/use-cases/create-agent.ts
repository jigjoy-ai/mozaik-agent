import { Agent } from "@agent/domain/agent/agent"
import { AgentRepository } from "@agent/domain/agent/agent-repository"
import { MemoryFactory } from "@agent/domain/agent/memory"
import { AgentRecord } from "@agent/domain/agent/record"
import { CreateAgentParams } from "@agent/types"

export class CreateAgentUseCase {
	private readonly agentRepository: AgentRepository
	private readonly memoryFactory: MemoryFactory

	constructor(agentRepository: AgentRepository, memoryFactory: MemoryFactory) {
		this.agentRepository = agentRepository
		this.memoryFactory = memoryFactory
	}

	async execute(input: CreateAgentParams): Promise<AgentRecord> {
		const memory = this.memoryFactory.create()

		const agent = Agent.create({ name: input.name, instruction: input.instruction, tools: input.tools, memory })
		await this.agentRepository.save(agent)

		return {
			id: agent.getId(),
			name: agent.getName(),
			instruction: agent.getInstruction(),
			tools: agent.getTools(),
			memory: agent.getMemory(),
		}
	}
}
