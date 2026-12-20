import { SemanticEvent } from "@llm/semantic-event"
import { InferenceParams, InferenceResult } from "@llm/inference"

export interface Endpoint {
	infer(params: InferenceParams): Promise<InferenceResult>
	stream(params: InferenceParams): AsyncIterable<SemanticEvent>
}
