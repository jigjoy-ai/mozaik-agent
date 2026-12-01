import { AdvanceLoopUseCase } from "./application/use-cases/advance-loop"
import { CreateAgentUseCase } from "./application/use-cases/create-agent"
import { CreateLoopUseCase } from "./application/use-cases/create-loop"
import { GetLoopUseCase } from "./application/use-cases/get-loop"
import { StopLoopUseCase } from "./application/use-cases/stop-loop"
import { SetBreakpointUseCase } from "./application/use-cases/set-breakpoint"
import type { AgentDependencies } from "./agent-dependencies"
import { UndoUseCase } from "./application/use-cases/undo"

export function createAgentUseCases(deps: AgentDependencies) {
	return {
		createAgent: new CreateAgentUseCase(deps.agentRepository),
		createLoop: new CreateLoopUseCase(deps.agentRepository, deps.loopRepository, deps.loopHistoryRepository),
		advanceLoop: new AdvanceLoopUseCase(
			deps.agentRepository,
			deps.loopRepository,
			deps.loopHistoryRepository,
			deps.instructionRegistry,
		),
		undo: new UndoUseCase(deps.agentRepository, deps.loopRepository, deps.loopHistoryRepository),
		setBreakpoint: new SetBreakpointUseCase(deps.loopRepository, deps.loopHistoryRepository),
		getLoop: new GetLoopUseCase(deps.loopRepository),
		stopLoop: new StopLoopUseCase(deps.loopRepository),
	}
}

export type AgentUseCases = ReturnType<typeof createAgentUseCases>
