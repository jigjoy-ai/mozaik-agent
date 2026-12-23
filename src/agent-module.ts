import { AgentModule, AgentModuleConfig } from "./types"
import { createAgentDependencies } from "./agent-dependencies"
import { createAgentUseCases } from "./agent-use-cases"
import { registerAgentBehaviors } from "./agent-behaviors"

let module: AgentModule | undefined

function initAgentModule(config: AgentModuleConfig = {}) {
	if (module) {
		throw new Error("Agent module already initialized")
	}

	const dependencies = createAgentDependencies(config)
	const useCases = createAgentUseCases(dependencies)
	registerAgentBehaviors(useCases)

	module = {
		createAgent: (input) => useCases.createAgent.execute(input),
		registerTool: (name, tool) => {
			dependencies.toolRegistry.registerTool(name, tool)
		},
		steerLoop: (input) => useCases.steerLoop.execute(input),
		shiftLoop: (input) => useCases.shiftLoop.execute(input),
		setInstruction: (input) => useCases.setInstruction.execute(input),
		createLoop: (input) => useCases.createLoop.execute(input),
		getLoop: (id) => useCases.getLoop.execute(id),
	}
}

function resolveAgentModule(): AgentModule {
	if (!module) {
		throw new Error("Agent module is not initialized")
	}

	return module
}

export { initAgentModule, resolveAgentModule }
