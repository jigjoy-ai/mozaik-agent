import type { RequestValidationRule } from "@llm/request-validation/rule"
import type { ModelSpecification } from "@llm/generative-model"
import { InferenceParams } from "@src/domain/loop/instruction/inference"

export class ToolUseRequestingValidation implements RequestValidationRule {
	readonly name = "tool-calling"

	isValid(params: InferenceParams, model: ModelSpecification): boolean {
		if (params.tools === undefined) {
			return true
		}

		return model.supportsFunctionCalling
	}
}
