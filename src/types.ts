import { MemoryFactory } from "@agent/memory"
import { GenerativeModel } from "@llm/generative-model"
import { AgentRepository } from "@agent/agent-repository"
import { LoopRepository } from "@loop/repository"
import { Tool, ToolDefinition } from "@llm/tool"
import { ProcessorRegistry } from "@loop/instruction/processor"
import { AdvanceLoopInput } from "@application/use-cases/advance-loop"
import { SetBreakpointInput } from "@application/use-cases/set-breakpoint"
import { CreateLoopInput } from "@application/use-cases/create-loop"
import { LoopSnapshot } from "@loop/snapshot"
import { AgentRecord } from "@agent/record"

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
	advanceLoop: (input: AdvanceLoopInput) => Promise<LoopSnapshot>
	setBreakpoint: (input: SetBreakpointInput) => Promise<LoopSnapshot>
	createLoop: (input: CreateLoopInput) => Promise<LoopSnapshot>
	getLoop: (id: string) => Promise<LoopSnapshot>
}

type CreateAgentParams = {
	name: string
	instruction: string
	tools: ToolDefinition[]
}

export type { InferenceRunnerConfig, AgentModuleConfig, AgentModule, CreateAgentParams }
