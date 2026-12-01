import { Agent } from "@agent/domain/agent/agent"
import { AgentRepository } from "@agent/domain/agent/agent-repository"

export class InMemoryAgentRepository implements AgentRepository {
	private readonly agents: Map<string, Agent> = new Map()

	exists(id: string): Promise<boolean> {
		return Promise.resolve(this.agents.has(id))
	}
	findById(id: string): Promise<Agent | undefined> {
		return Promise.resolve(this.agents.get(id))
	}
	findAll(): Promise<Agent[]> {
		return Promise.resolve(Array.from(this.agents.values()))
	}

	async save(agent: Agent): Promise<void> {
		this.agents.set(agent.getId(), agent)
	}
}
