import { InferenceInstructionValidator } from "./domain/llm/request-validation/inference-request-validator"
import { ProcessorRegistry } from "@infrastructure/registries/processor-registry"
import { ToolRegistry } from "./domain/loop/tool-registry"
import { RuntimeMemoryFactory } from "./infrastructure/memory/runtime-memory-factory"
import { supportedModels } from "./infrastructure/providers/supported-models"
import { InMemoryAgentRepository } from "./infrastructure/repositories/in-memory-agent-repository"
import { InMemoryLoopRepository } from "./infrastructure/repositories/in-memory-loop-repository"
import { AgentModuleConfig } from "./types"
import { DefaultInferenceProcessor } from "./application/instructions/inference"
import { DefaultToolCallProcessor } from "./application/instructions/tool-call"

export function createAgentDependencies(config: AgentModuleConfig = {}) {
	const agentRepository = config.agentRepository ?? new InMemoryAgentRepository()
	const loopRepository = config.loopRepository ?? new InMemoryLoopRepository()
	const memoryFactory = config.memoryFactory ?? new RuntimeMemoryFactory()
	const models = config.inferenceRunnerConfig?.supportedModels ?? supportedModels

	const toolRegistry = new ToolRegistry()
	const processorRegistry = new ProcessorRegistry()

	processorRegistry.register(
		"inference_processor",
		new DefaultInferenceProcessor(models, new InferenceInstructionValidator()),
	)
	processorRegistry.register("tool_call_processor", new DefaultToolCallProcessor(toolRegistry))

	return { agentRepository, loopRepository, memoryFactory, toolRegistry, processorRegistry }
}

export type AgentDependencies = ReturnType<typeof createAgentDependencies>
