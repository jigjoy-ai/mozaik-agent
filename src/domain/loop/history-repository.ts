import { LoopHistory } from "./history"

export interface LoopHistoryRepository {
	save(loopId: string, history: LoopHistory): Promise<void>
	get(loopId: string): Promise<LoopHistory>
}
