import type { Breakpoint } from "@gearbox/breakpoint"
import { AndBreakpoint, NotBreakpoint, OrBreakpoint } from "@gearbox/breakpoint"
import { SpecificToolBreakpoint } from "@gearbox/breakpoints/specific-tool"
import { ToolCallBreakpoint } from "@gearbox/breakpoints/tool-call"
import type { GearboxMode } from "@gearbox/mode"
import { ConditionalMode } from "@gearbox/modes/conditional"
import { CruiseControlMode } from "@gearbox/modes/cruise-control"
import { ManualMode } from "@gearbox/modes/manual"

// A gear is a gearbox mode described as plain data, so it can be saved with the Loop.
export type GearSpec = { type: "cruise_control" } | { type: "manual" } | { type: "conditional"; stopAt: BreakpointSpec }

export type BreakpointSpec =
	| { type: "tool_call" }
	| { type: "tool"; name: string }
	| { and: BreakpointSpec[] }
	| { or: BreakpointSpec[] }
	| { not: BreakpointSpec }

export function createGearboxMode(gear: GearSpec): GearboxMode {
	switch (gear.type) {
		case "cruise_control":
			return new CruiseControlMode()
		case "manual":
			return new ManualMode()
		case "conditional":
			return new ConditionalMode(createBreakpoint(gear.stopAt))
		default:
			throw new Error(`Unknown gear: ${JSON.stringify(gear)}`)
	}
}

export function createBreakpoint(spec: BreakpointSpec): Breakpoint {
	if ("and" in spec) {
		return combine(spec.and, (left, right) => new AndBreakpoint(left, right))
	}
	if ("or" in spec) {
		return combine(spec.or, (left, right) => new OrBreakpoint(left, right))
	}
	if ("not" in spec) {
		return new NotBreakpoint(createBreakpoint(spec.not))
	}

	switch (spec.type) {
		case "tool_call":
			return new ToolCallBreakpoint()
		case "tool":
			return new SpecificToolBreakpoint(spec.name)
		default:
			throw new Error(`Unknown breakpoint: ${JSON.stringify(spec)}`)
	}
}

function combine(specs: BreakpointSpec[], join: (left: Breakpoint, right: Breakpoint) => Breakpoint): Breakpoint {
	if (specs.length === 0) {
		throw new Error("A combined breakpoint needs at least one breakpoint")
	}
	return specs.map(createBreakpoint).reduce(join)
}
