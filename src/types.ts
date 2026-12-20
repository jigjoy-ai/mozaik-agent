import { MemoryFactory } from "./domain/agent/memory"
import { GenerativeModel } from "./domain/llm/generative-model"
import { AgentRepository } from "./domain/agent/agent-repository"
import { LoopRepository } from "./domain/loop/repository"
import { Tool, ToolDefinition } from "./domain/llm/tool"
import { InstructionRegistry } from "./domain/instruction/instruction-registry"
import { AdvanceLoopInput } from "./application/use-cases/advance-loop"
import { SetBreakpointInput } from "./application/use-cases/set-breakpoint"
import { CreateLoopInput } from "./application/use-cases/create-loop"
import { LoopCheckpoint } from "./domain/loop/checkpoint"
import { AgentRecord } from "./domain/agent/record"
import { LoopHistoryRepository } from "./domain/loop/history-repository"
import { UndoInput } from "./application/use-cases/undo"

type InferenceRunnerConfig = {
	supportedModels?: GenerativeModel[]
	instructionRegistry?: InstructionRegistry
}

type AgentModuleConfig = {
	agentRepository?: AgentRepository
	loopRepository?: LoopRepository
	loopHistoryRepository?: LoopHistoryRepository
	inferenceRunnerConfig?: InferenceRunnerConfig
	memoryFactory?: MemoryFactory
}

type AgentModule = {
	createAgent: (input: CreateAgentParams) => Promise<AgentRecord>
	registerTool: (name: string, tool: Tool) => void
	advanceLoop: (input: AdvanceLoopInput) => Promise<LoopCheckpoint>
	setBreakpoint: (input: SetBreakpointInput) => Promise<LoopCheckpoint>
	createLoop: (input: CreateLoopInput) => Promise<LoopCheckpoint>
	undo: (input: UndoInput) => Promise<LoopCheckpoint>
	getLoop: (id: string) => Promise<LoopCheckpoint>
}

type CreateAgentParams = {
	name: string
	instruction: string
	tools: ToolDefinition[]
}

export type { InferenceRunnerConfig, AgentModuleConfig, AgentModule, CreateAgentParams }
