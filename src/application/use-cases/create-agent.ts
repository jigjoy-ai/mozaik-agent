import { Agent } from "@agent/agent"
import { AgentRepository } from "@agent/agent-repository"
import { AgentRecord } from "@agent/record"
import { CreateAgentParams } from "@src/types"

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
