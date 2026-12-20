import { Agent } from "../../domain/agent/agent"
import { AgentRepository } from "../../domain/agent/agent-repository"
import { AgentRecord } from "../../domain/agent/record"
import { CreateAgentParams } from "../../types"

export class CreateAgentUseCase {
	private readonly agentRepository: AgentRepository

	constructor(agentRepository: AgentRepository) {
		this.agentRepository = agentRepository
	}

	async execute(input: CreateAgentParams): Promise<AgentRecord> {
		const agent = Agent.create({ name: input.name, instruction: input.instruction, tools: input.tools })
		await this.agentRepository.save(agent)

		return {
			id: agent.getId(),
			name: agent.getName(),
			instruction: agent.getInstruction(),
			tools: agent.getTools(),
			context: agent.getContext(),
		}
	}
}
