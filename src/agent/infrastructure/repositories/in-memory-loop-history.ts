import { LoopHistory } from "@agent/domain/loop/loop-history"
import { LoopHistoryRepository } from "@agent/domain/loop/loop-history-repository"

export class InMemoryLoopHistoryRepository implements LoopHistoryRepository {
	private readonly loopHistory: Record<string, LoopHistory> = {}

	save(loopId: string, history: LoopHistory): Promise<void> {
		this.loopHistory[loopId] = history
		return Promise.resolve()
	}
	get(loopId: string): Promise<LoopHistory> {
		return Promise.resolve(this.loopHistory[loopId])
	}
}
