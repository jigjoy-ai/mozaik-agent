import { Command, CommandContract } from "@jigjoy/mozaik-rule-engine"
import { AdvanceLoopInput } from "@application/use-cases/advance-loop"
import { AgentUseCases } from "./agent-use-cases"
import { CreateAgentParams } from "./types"
import { CreateLoopInput } from "@application/use-cases/create-loop"
import { SetBreakpointInput } from "@application/use-cases/set-breakpoint"
import { ShiftLoopInput } from "@application/use-cases/shift-loop"
import { SteerLoopInput } from "@application/use-cases/steer-loop"

const registerAgentCommands = (useCases: AgentUseCases) => {
	@Command({ name: "create-agent" })
	class CreateAgentCommand implements CommandContract<CreateAgentParams> {
		invoke(input: CreateAgentParams): unknown {
			return useCases.createAgent.execute(input)
		}
	}

	@Command({ name: "advance-loop" })
	class AdvanceLoopCommand implements CommandContract<AdvanceLoopInput> {
		invoke(input: AdvanceLoopInput): unknown {
			return useCases.advanceLoop.execute(input)
		}
	}

	@Command({ name: "steer-loop" })
	class SteerLoopCommand implements CommandContract<SteerLoopInput> {
		invoke(input: SteerLoopInput): unknown {
			return useCases.steerLoop.execute(input)
		}
	}

	@Command({ name: "shift-loop" })
	class ShiftLoopCommand implements CommandContract<ShiftLoopInput> {
		invoke(input: ShiftLoopInput): unknown {
			return useCases.shiftLoop.execute(input)
		}
	}

	@Command({ name: "create-loop" })
	class CreateLoopCommand implements CommandContract<CreateLoopInput> {
		invoke(input: CreateLoopInput): unknown {
			return useCases.createLoop.execute(input)
		}
	}

	@Command({ name: "set-breakpoint" })
	class SetBreakpointCommand implements CommandContract<SetBreakpointInput> {
		invoke(input: SetBreakpointInput): unknown {
			return useCases.setBreakpoint.execute(input)
		}
	}

	@Command({ name: "get-loop" })
	class GetLoopCommand implements CommandContract<string> {
		invoke(id: string): unknown {
			return useCases.getLoop.execute(id)
		}
	}
}

export { registerAgentCommands }
