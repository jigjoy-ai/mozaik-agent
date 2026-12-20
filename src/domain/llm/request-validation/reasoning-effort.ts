import type { RequestValidationRule } from "@llm/request-validation/rule"
import type { ModelSpecification } from "@llm/generative-model"
import { InferenceParams } from "@domain/instruction/inference"

export class ReasoningEffortValidation implements RequestValidationRule {
	readonly name = "reasoning-effort"

	isValid(params: InferenceParams, model: ModelSpecification): boolean {
		if (params.reasoningEffort === undefined) {
			return true
		}

		if (!model.supportsReasoningEffort) {
			return false
		}

		return model.supportedReasoningEfforts.includes(params.reasoningEffort)
	}
}
