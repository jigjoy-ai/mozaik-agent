import { Behavior, BehaviorContract } from "@jigjoy/mozaik-epigenetics"
import { AgentUseCases } from "./agent-use-cases"
import { CreateAgentParams } from "./types"
import { CreateLoopInput } from "@application/use-cases/create-loop"
import { SetBreakpointInput } from "@application/use-cases/set-breakpoint"
import { ShiftLoopInput } from "@application/use-cases/shift-loop"
import { SteerLoopInput } from "@application/use-cases/steer-loop"

const registerAgentBehaviors = (useCases: AgentUseCases) => {
	@Behavior({ name: "create-agent" })
	class CreateAgentBehavior implements BehaviorContract<CreateAgentParams> {
		perform(input: CreateAgentParams): unknown {
			return useCases.createAgent.execute(input)
		}
	}

	@Behavior({ name: "steer-loop" })
	class SteerLoopBehavior implements BehaviorContract<SteerLoopInput> {
		perform(input: SteerLoopInput): unknown {
			return useCases.steerLoop.execute(input)
		}
	}

	@Behavior({ name: "shift-loop" })
	class ShiftLoopBehavior implements BehaviorContract<ShiftLoopInput> {
		perform(input: ShiftLoopInput): unknown {
			return useCases.shiftLoop.execute(input)
		}
	}

	@Behavior({ name: "create-loop" })
	class CreateLoopBehavior implements BehaviorContract<CreateLoopInput> {
		perform(input: CreateLoopInput): unknown {
			return useCases.createLoop.execute(input)
		}
	}

	@Behavior({ name: "set-breakpoint" })
	class SetBreakpointBehavior implements BehaviorContract<SetBreakpointInput> {
		perform(input: SetBreakpointInput): unknown {
			return useCases.setBreakpoint.execute(input)
		}
	}

	@Behavior({ name: "get-loop" })
	class GetLoopBehavior implements BehaviorContract<string> {
		perform(id: string): unknown {
			return useCases.getLoop.execute(id)
		}
	}
}

export { registerAgentBehaviors }
