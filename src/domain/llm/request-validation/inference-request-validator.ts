import type { InferenceParams } from "@src/domain/loop/instruction/inference"
import type { ModelSpecification } from "@llm/generative-model"
import type { RequestValidationRule } from "@llm/request-validation/rule"
import { ReasoningEffortValidation } from "@llm/request-validation/reasoning-effort"
import { ToolUseRequestingValidation } from "@llm/request-validation/tool-calling"
import { StreamingValidation } from "@llm/request-validation/streaming"
import { StructuredOutputValidation } from "@llm/request-validation/structured-output"
import { ContextValidation } from "@llm/request-validation/context"

export const defaultRequestValidationRules: RequestValidationRule[] = [
	new ReasoningEffortValidation(),
	new ToolUseRequestingValidation(),
	new StreamingValidation(),
	new StructuredOutputValidation(),
	new ContextValidation(),
]

export class InferenceInstructionValidator {
	constructor(private readonly rules: RequestValidationRule[] = defaultRequestValidationRules) {}

	validate(instruction: InferenceParams, model: ModelSpecification): void {
		for (const rule of this.rules) {
			if (!rule.isValid(instruction, model)) {
				throw new Error(`Request validation "${rule.name}" failed for model "${model.name}"`)
			}
		}
	}
}
