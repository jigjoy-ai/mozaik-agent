import { MemoryFactory } from "./domain/agent/memory"
import { GenerativeModel } from "./domain/llm/generative-model"
import { AgentRepository } from "./domain/agent/agent-repository"
import { LoopRepository } from "./domain/loop/repository"
import { Tool, ToolDefinition } from "./domain/llm/tool"
import { ProcessorRegistry } from "./domain/loop/instruction/processor"
import { AdvanceLoopInput } from "./application/use-cases/advance-loop"
import { SetBreakpointInput } from "./application/use-cases/set-breakpoint"
import { CreateLoopInput } from "./application/use-cases/create-loop"
import { LoopCheckpoint } from "./domain/loop/checkpoint"
import { AgentRecord } from "./domain/agent/record"

type InferenceRunnerConfig = {
	supportedModels?: GenerativeModel[]
	processorRegistry?: ProcessorRegistry
}

type AgentModuleConfig = {
	agentRepository?: AgentRepository
	loopRepository?: LoopRepository
	inferenceRunnerConfig?: InferenceRunnerConfig
	memoryFactory?: MemoryFactory
}

type AgentModule = {
	createAgent: (input: CreateAgentParams) => Promise<AgentRecord>
	registerTool: (name: string, tool: Tool) => void
	advanceLoop: (input: AdvanceLoopInput) => Promise<LoopCheckpoint>
	setBreakpoint: (input: SetBreakpointInput) => Promise<LoopCheckpoint>
	createLoop: (input: CreateLoopInput) => Promise<LoopCheckpoint>
	getLoop: (id: string) => Promise<LoopCheckpoint>
}

type CreateAgentParams = {
	name: string
	instruction: string
	tools: ToolDefinition[]
}

export type { InferenceRunnerConfig, AgentModuleConfig, AgentModule, CreateAgentParams }
