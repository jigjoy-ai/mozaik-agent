import { AdvanceLoopUseCase } from "@application/use-cases/advance-loop"
import { CreateAgentUseCase } from "@application/use-cases/create-agent"
import { CreateLoopUseCase } from "@application/use-cases/create-loop"
import { GetLoopUseCase } from "@application/use-cases/get-loop"
import { SetBreakpointUseCase } from "@application/use-cases/set-breakpoint"
import { ShiftLoopUseCase } from "@application/use-cases/shift-loop"
import { SteerLoopUseCase } from "@application/use-cases/steer-loop"
import type { AgentDependencies } from "./agent-dependencies"

export function createAgentUseCases(deps: AgentDependencies) {
	const advanceLoop = new AdvanceLoopUseCase(deps.loopRepository, deps.instructionRegistry)

	return {
		createAgent: new CreateAgentUseCase(deps.agentRepository),
		createLoop: new CreateLoopUseCase(deps.agentRepository, deps.loopRepository),
		advanceLoop,
		steerLoop: new SteerLoopUseCase(deps.loopRepository, advanceLoop),
		shiftLoop: new ShiftLoopUseCase(deps.loopRepository),
		setBreakpoint: new SetBreakpointUseCase(deps.loopRepository),
		getLoop: new GetLoopUseCase(deps.loopRepository),
	}
}

export type AgentUseCases = ReturnType<typeof createAgentUseCases>
