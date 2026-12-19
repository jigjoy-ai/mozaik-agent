import { Instruction } from "./instruction"

export type LoopDirective = { type: "execute"; instruction: Instruction } | { type: "wait" } | { type: "stop" }
