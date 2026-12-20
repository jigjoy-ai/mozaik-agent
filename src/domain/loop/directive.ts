import { Instruction } from "@loop/instruction/instruction"

export type LoopDirective = { type: "execute"; instruction: Instruction } | { type: "wait" } | { type: "stop" }
