import type { InferenceParams } from "@llm/inference"
import type { ModelSpecification } from "@llm/generative-model"

export interface RequestValidationRule {
	readonly name: string
	isValid(params: InferenceParams, model: ModelSpecification): boolean
}
