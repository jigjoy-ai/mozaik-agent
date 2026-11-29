import { AdvanceLoopUseCase } from "./application/use-cases/advance-loop"
import { CreateAgentUseCase } from "./application/use-cases/create-agent"
import { CreateLoopUseCase } from "./application/use-cases/create-loop"
import { GetLoopUseCase } from "./application/use-cases/get-loop"
import { PauseLoopUseCase } from "./application/use-cases/pause-loop"
import { SetInstructionUseCase } from "./application/use-cases/set-instruction"
import type { AgentDependencies } from "./agent-dependencies"

export function createAgentUseCases(deps: AgentDependencies) {
	return {
		createAgent: new CreateAgentUseCase(deps.agentRepository),
		createLoop: new CreateLoopUseCase(deps.agentRepository, deps.loopRepository),
		advanceLoop: new AdvanceLoopUseCase(deps.loopRepository, deps.instructionRegistry),
		setInstruction: new SetInstructionUseCase(deps.loopRepository),
		getLoop: new GetLoopUseCase(deps.loopRepository),
		pauseLoop: new PauseLoopUseCase(deps.loopRepository),
	}
}

export type AgentUseCases = ReturnType<typeof createAgentUseCases>
