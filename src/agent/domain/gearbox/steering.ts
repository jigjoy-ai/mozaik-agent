import { LoopEvent } from "../loop/loop-event"

export type SteeringCommand = { type: "advance" } | { type: "pause" } | { type: "resume" } | { type: "stop" }
export type SteeringInput = SteeringCommand | LoopEvent
