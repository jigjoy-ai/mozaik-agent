import { Command, CommandContract } from "@jigjoy/mozaik-rule-engine"
import { AdvanceLoopInput } from "./application/use-cases/advance-loop"
import { AgentUseCases } from "./agent-use-cases"
import { CreateAgentParams } from "./types"
import { CreateLoopInput } from "./application/use-cases/create-loop"
import { SetInstructionInput } from "./application/use-cases/set-instruction"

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

	@Command({ name: "create-loop" })
	class CreateLoopCommand implements CommandContract<CreateLoopInput> {
		invoke(input: CreateLoopInput): unknown {
			return useCases.createLoop.execute(input)
		}
	}

	@Command({ name: "set-instruction" })
	class SetInstructionCommand implements CommandContract<SetInstructionInput> {
		invoke(input: SetInstructionInput): unknown {
			return useCases.setInstruction.execute(input)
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
