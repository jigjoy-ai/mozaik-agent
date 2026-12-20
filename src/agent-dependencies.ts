import { InferenceInstructionValidator } from "@llm/request-validation/inference-request-validator"
import { InMemoryInstructionRegistry } from "@infrastructure/registries/instruction-registry"
import { ToolRegistry } from "@loop/tool-registry"
import { RuntimeMemoryFactory } from "@infrastructure/memory/runtime-memory-factory"
import { supportedModels } from "@infrastructure/providers/supported-models"
import { InMemoryAgentRepository } from "@infrastructure/repositories/in-memory-agent-repository"
import { InMemoryLoopRepository } from "@infrastructure/repositories/in-memory-loop-repository"
import { AgentModuleConfig } from "./types"
import { Inference } from "@application/instructions/inference"
import { ToolCall } from "@application/instructions/tool-call"

export function createAgentDependencies(config: AgentModuleConfig = {}) {
	const agentRepository = config.agentRepository ?? new InMemoryAgentRepository()
	const loopRepository = config.loopRepository ?? new InMemoryLoopRepository()
	const memoryFactory = config.memoryFactory ?? new RuntimeMemoryFactory()
	const models = config.inferenceRunnerConfig?.supportedModels ?? supportedModels

	const toolRegistry = new ToolRegistry()
	const instructionRegistry = new InMemoryInstructionRegistry()

	instructionRegistry.register("inference", new Inference(models, new InferenceInstructionValidator()))
	instructionRegistry.register("tool_call", new ToolCall(toolRegistry))

	return { agentRepository, loopRepository, memoryFactory, toolRegistry, instructionRegistry }
}

export type AgentDependencies = ReturnType<typeof createAgentDependencies>
