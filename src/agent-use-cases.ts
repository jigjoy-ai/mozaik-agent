import { CreateAgentUseCase } from "@application/use-cases/create-agent"
import { CreateLoopUseCase } from "@application/use-cases/create-loop"
import { GetLoopUseCase } from "@application/use-cases/get-loop"
import { SetInstructionUseCase } from "@application/use-cases/set-instruction"
import { ShiftLoopUseCase } from "@application/use-cases/shift-loop"
import { SteerLoopUseCase } from "@application/use-cases/steer-loop"
import type { AgentDependencies } from "./agent-dependencies"

export function createAgentUseCases(deps: AgentDependencies) {
	return {
		createAgent: new CreateAgentUseCase(deps.agentRepository),
		createLoop: new CreateLoopUseCase(deps.agentRepository, deps.loopRepository),
		steerLoop: new SteerLoopUseCase(deps.loopRepository, deps.instructionRegistry),
		shiftLoop: new ShiftLoopUseCase(deps.loopRepository),
		setInstruction: new SetInstructionUseCase(deps.loopRepository),
		getLoop: new GetLoopUseCase(deps.loopRepository),
	}
}

export type AgentUseCases = ReturnType<typeof createAgentUseCases>
