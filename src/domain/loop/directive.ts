import { InstructionSnapshot } from "@loop/instruction/instruction"

export type LoopDirective = { type: "execute"; instruction: InstructionSnapshot } | { type: "wait" } | { type: "stop" }
