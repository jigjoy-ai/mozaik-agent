import type { InferenceParams } from "@src/domain/loop/instruction/inference"
import type { ModelSpecification } from "@llm/generative-model"

export interface RequestValidationRule {
	readonly name: string
	isValid(params: InferenceParams, model: ModelSpecification): boolean
}
