import { Loop } from "../../domain/loop/loop"
import { LoopRepository } from "../../domain/loop/repository"
import { InstructionRegistry } from "../../domain/instruction/instruction-registry"
import { LoopHistoryRepository } from "../../domain/loop/history-repository"
import { LoopHistory } from "../../domain/loop/history"
import { AgentRepository } from "../../domain/agent/agent-repository"
import { Agent } from "../../domain/agent/agent"
import { InstructionResult } from "../../domain/instruction/instruction"
import { LoopCheckpoint } from "../../domain/loop/checkpoint"

export type AdvanceLoopInput = {
	loopId: string
}

export class AdvanceLoopUseCase {
	constructor(
		private readonly agentRepository: AgentRepository,
		private readonly loopRepository: LoopRepository,
		private readonly loopHistoryRepository: LoopHistoryRepository,
		private readonly instructionRegistry: InstructionRegistry,
	) {}

	async execute(input: AdvanceLoopInput): Promise<LoopCheckpoint> {
		const loop: Loop | undefined = await this.loopRepository.findById(input.loopId)
		const history: LoopHistory | undefined = await this.loopHistoryRepository.get(input.loopId)
		if (!loop) {
			throw new Error("Loop not found")
		}

		if (!history) {
			throw new Error("Loop history not found")
		}

		// const agent: Agent | undefined = await this.agentRepository.findById(loop.agent.id)
		// if (!agent) {
		// 	throw new Error("Agent not found")
		// }

		const pendingInstruction = loop.getPendingInstruction()
		if (!pendingInstruction) {
			throw new Error("No pending instruction found")
		}

		const instruction = this.instructionRegistry.getInstruction(pendingInstruction.type)
		if (!instruction) {
			throw new Error("Instruction not found")
		}

		const result: InstructionResult = await instruction.run(pendingInstruction.parameters)

		//agent.updateContext(result)

		pendingInstruction.result = result

		loop.resolvePendingInstruction(pendingInstruction)

		history.append(loop.getCheckpoint())

		const saveHistoryPromise = this.loopHistoryRepository.save(loop.id, history)
		const saveLoopPromise = this.loopRepository.save(loop)

		await Promise.all([saveHistoryPromise, saveLoopPromise])

		return loop.getCheckpoint()
	}
}
