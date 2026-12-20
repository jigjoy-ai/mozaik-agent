import type { InferenceParams } from "@src/domain/loop/instruction/inference"
import type { ModelSpecification } from "@llm/generative-model"
import type { RequestValidationRule } from "@llm/request-validation/rule"

export type StructuredOutputFormat = {
	name?: string
	schema: Record<string, any>
	strict?: boolean
}

export class StructuredOutputValidation implements RequestValidationRule {
	readonly name = "structured-output"

	isValid(params: InferenceParams, model: ModelSpecification): boolean {
		if (params.structuredOutput === undefined) {
			return true
		}

		return model.supportsStructuredOutput
	}
}
