import { Loop } from "@loop/loop"

export abstract class Breakpoint {
	abstract isSatisfiedBy(loop: Loop): boolean
	and(other: Breakpoint): Breakpoint {
		return new AndBreakpoint(this, other)
	}
	or(other: Breakpoint): Breakpoint {
		return new OrBreakpoint(this, other)
	}
	not(): Breakpoint {
		return new NotBreakpoint(this)
	}
}

export class AndBreakpoint extends Breakpoint {
	constructor(
		private readonly left: Breakpoint,
		private readonly right: Breakpoint,
	) {
		super()
	}
	isSatisfiedBy(loop: Loop): boolean {
		return this.left.isSatisfiedBy(loop) && this.right.isSatisfiedBy(loop)
	}
}

export class OrBreakpoint extends Breakpoint {
	constructor(
		private readonly left: Breakpoint,
		private readonly right: Breakpoint,
	) {
		super()
	}
	isSatisfiedBy(loop: Loop): boolean {
		return this.left.isSatisfiedBy(loop) || this.right.isSatisfiedBy(loop)
	}
}

export class NotBreakpoint extends Breakpoint {
	constructor(private readonly breakpoint: Breakpoint) {
		super()
	}
	isSatisfiedBy(loop: Loop): boolean {
		return !this.breakpoint.isSatisfiedBy(loop)
	}
}

// class InstructionLimitBreakpoint implements Breakpoint {
// 	constructor(private readonly limit: number) {}

// 	isSatisfiedBy(loop: Loop): boolean {
// 		return loop.history.length >= this.limit
// 	}
// }
