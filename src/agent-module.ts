import { AgentModule, AgentModuleConfig } from "@src/types"
import { createAgentDependencies } from "@src/agent-dependencies"
import { createAgentUseCases } from "@src/agent-use-cases"
import { registerAgentCommands } from "@src/agent-commands"

let module: AgentModule | undefined

function initAgentModule(config: AgentModuleConfig = {}) {
	if (module) {
		throw new Error("Agent module already initialized")
	}

	const dependencies = createAgentDependencies(config)
	const useCases = createAgentUseCases(dependencies)
	registerAgentCommands(useCases)

	module = {
		createAgent: (input) => useCases.createAgent.execute(input),
		registerTool: (name, tool) => {
			dependencies.toolRegistry.registerTool(name, tool)
		},
		advanceLoop: (input) => useCases.advanceLoop.execute(input),
		setBreakpoint: (input) => useCases.setBreakpoint.execute(input),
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
