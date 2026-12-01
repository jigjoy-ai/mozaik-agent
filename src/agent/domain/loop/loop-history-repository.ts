import { LoopHistory } from "./loop-history"

export interface LoopHistoryRepository {
	save(loopId: string, history: LoopHistory): Promise<void>
	get(loopId: string): Promise<LoopHistory>
}
