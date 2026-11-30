import { LoopHistory } from "@agent/domain/loop/loop-history"
import { LoopHistoryRepository } from "@agent/domain/loop/loop-history-repository"

export class InMemoryLoopHistoryRepository implements LoopHistoryRepository {
	private readonly loopHistory: Record<string, LoopHistory> = {}

	save(loopId: string, history: LoopHistory): void {
		this.loopHistory[loopId] = history
	}

	get(loopId: string): LoopHistory {
		return this.loopHistory[loopId]
	}
}
