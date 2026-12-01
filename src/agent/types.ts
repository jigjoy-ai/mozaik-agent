import { MemoryFactory } from "@agent/domain/agent/memory"
import { GenerativeModel } from "@agent/domain/inference/generative-model"
import { AgentRepository } from "@agent/domain/agent/agent-repository"
import { LoopRepository } from "@agent/domain/loop/loop-repository"
import { Tool, ToolDefinition } from "@agent/domain/inference/tool"
import { InstructionRegistry } from "@agent/domain/instruction/instruction-registry"
import { AdvanceLoopInput } from "@agent/application/use-cases/advance-loop"
import { SetBreakpointInput } from "@agent/application/use-cases/set-breakpoint"
import { CreateLoopInput } from "@agent/application/use-cases/create-loop"
import { LoopCheckpoint } from "@agent/domain/loop/loop-checkpoint"
import { StopLoopInput } from "./application/use-cases/stop-loop"
import { AgentRecord } from "@agent/domain/agent/record"
import { LoopHistoryRepository } from "@agent/domain/loop/loop-history-repository"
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
	stopLoop: (input: StopLoopInput) => Promise<void>
}

type CreateAgentParams = {
	name: string
	instruction: string
	tools: ToolDefinition[]
}

export type { InferenceRunnerConfig, AgentModuleConfig, AgentModule, CreateAgentParams }
