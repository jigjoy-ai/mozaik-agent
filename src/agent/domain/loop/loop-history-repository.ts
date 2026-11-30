import { LoopHistory } from "./loop-history"

export interface LoopHistoryRepository {
	save(loopId: string, history: LoopHistory): void
	get(loopId: string): LoopHistory
}
