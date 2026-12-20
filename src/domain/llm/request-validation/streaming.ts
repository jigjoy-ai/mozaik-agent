import type { ModelSpecification } from "@llm/generative-model"
import type { RequestValidationRule } from "@llm/request-validation/rule"
import type { InferenceParams } from "@src/domain/loop/instruction/inference"

export class StreamingValidation implements RequestValidationRule {
	readonly name = "streaming"

	isValid(params: InferenceParams, model: ModelSpecification): boolean {
		if (!params.streaming) {
			return true
		}

		return model.supportsStreaming
	}
}
