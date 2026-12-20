# Mozaik Agent

### A Supple Agent Harness.

A harness you can understand, control, and extend.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-SDK-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

---

## Anemic and supple

Most agent harnesses are **anemic**. The loop is a bare `while` around model and tool calls, with no model of its own: nothing holds the instruction in progress, nothing records what is done, and behavior lives in prompts. The important concepts exist only implicitly in code, so there is nothing to see, steer or extend.

A **supple** harness models those concepts explicitly. The loop, its instructions and the rules around them are real objects, so you can read them, steer them and replace them:

| Anemic harness                                  | Supple harness                                                        |
| ----------------------------------------------- | --------------------------------------------------------------------- |
| The loop is a bare `while` hidden in the code.  | The loop is modeled explicitly: what is in progress and what is done. |
| Behavior is tuned through prompts.              | Behavior is decided by rules you can read and test.                   |
| The model provider is wired into the loop.      | Every model sits behind one gateway you can swap.                     |

Both words come from domain-driven design: an anemic model holds data without behavior, and a supple design is one that is easy to understand and change.

Mozaik Agent is built on three ideas, each described as a design pattern in **[A Pattern Language for AI Agents](https://www.aipatterns.io)**.

## Explicit loop modeling

**Pattern: [Backlog](https://www.aipatterns.io/design-patterns/backlog)**

An agent's work is a backlog of instructions: an inference or a tool call. The Loop keeps the instruction **in progress** and the instructions that are **done**, like a team's backlog.

```ts
loop.startWorking(instruction) // the next inference or tool call, before it runs
loop.inProgress // anyone can read it: a person, a rule, another agent
loop.finish(snapshot) // the instruction with its result
loop.done // everything the agent has already done
```

Because the instruction in progress is just data until it runs, your application decides **when, whether and how** it runs. Approvals, handoffs, pausing and resuming after a restart are all built on that one gap.

Mozaik Agent keeps each instruction as a snapshot (`{ type, parameters, result }`), so a Loop can be saved and restored at any step. The code that runs an instruction stays separate from it.

## Agent behavior rules

**Pattern: [Behavior Policy](https://www.aipatterns.io/design-patterns/behavior-policy)**

What an agent may do is decided by rules, not by hoping the prompt holds. A rule connects a condition to an action: "a tool call that deletes files waits for approval", "a revision that is out of date is rejected".

Rules run at the moment an instruction is in progress, before it executes. They live in code you can read, test and version, through [Mozaik Rule Engine](https://github.com/jigjoy-ai/mozaik-rule-engine).

## LLM gateway

**Pattern: [LLM Gateway](https://www.aipatterns.io/design-patterns/llm-gateway)**

Every model is called through one interface. An inference names a model, and the gateway finds it, checks the request against what that model supports, and calls its provider.

Anthropic, OpenAI and Gemini are supported out of the box. Bring your own models by passing them to the gateway: the rest of the harness doesn't change.

## Using it

```bash
npm install @jigjoy/mozaik-agent
```

Create an agent and a Loop, start working on an instruction, and decide when it runs:

```ts
import { initAgentModule, resolveAgentModule } from "@jigjoy/mozaik-agent"

initAgentModule()
const { createAgent, createLoop, setBreakpoint, advanceLoop, getLoop } = resolveAgentModule()

const agent = await createAgent({ name: "assistant", instruction: "You are a helpful assistant.", tools: [] })
const loop = await createLoop({ agentId: agent.id })

// Start working on an inference. Nothing has run yet.
await setBreakpoint({
	loopId: loop.id,
	instruction: {
		type: "inference",
		parameters: {
			model: "claude-sonnet-5-5",
			maxOutputTokens: 1024,
			context: { items: [{ type: "user_message", text: "Explain an agent harness in one sentence." }] },
		},
	},
})

// The inference is in progress: inspect it, change it, or don't run it at all.
const { inProgress } = await getLoop(loop.id)

// Run it. The result lands in `done`.
await advanceLoop({ loopId: loop.id })

const { done } = await getLoop(loop.id)
console.log(done[done.length - 1].result)
```

Tools are registered with `registerTool(name, tool)` and run as a `tool_call` instruction the same way. Each provider reads its key from the environment (`ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, `GEMINI_API_KEY`). Pass `inferenceRunnerConfig.supportedModels` to `initAgentModule` to bring your own models.

Loops are kept in memory unless you say otherwise: pass a `loopRepository` to `initAgentModule` and every step is saved through it. `Loop.rehydrate(snapshot)` restores a Loop from its saved snapshot, so work can continue after a restart.

## Design philosophy

**The loop is a model, not a side effect.** An agent's progress is state you can read, store and hand over, not something buried in a call stack.

**Instructions are visible before they run.** The harness knows _what_ is about to happen before deciding _how_. That is the foundation for approvals, rules and handoffs.

**Control belongs to the application.** Some instructions run straight away. Others wait for a person, a rule or another agent. The harness doesn't choose for you.

**Patterns, not magic.** Every part of Mozaik Agent maps to a named design pattern you can read about, question and implement yourself.

## Contributing

Contributions, ideas and bug reports are welcome. Read the [Contributing Guidelines](CONTRIBUTING.md), open an [issue](https://github.com/jigjoy-ai/mozaik-agent/issues), or submit a pull request.

If a supple harness is what you've been missing, consider [starring the repository](https://github.com/jigjoy-ai/mozaik-agent).

## License

MIT. See [LICENSE](LICENSE).

Built by [JigJoy](https://jigjoy.ai).
