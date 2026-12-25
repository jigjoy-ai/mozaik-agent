# Mozaik Agent

### A Supple Agent Harness.

A harness you can understand, control, and extend.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-SDK-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

---

## Anemic and supple

The domain model of today's AI SDKs is **anemic**. It covers the basics: you give the agent a prompt, and it runs the loop on its own until it is done. That is enough for a chatbot or a single task.

But agents working with people and with each other are a complex domain, and a complex domain needs a richer design. An agent waits for approval, hands its work to another agent, follows rules, resumes after a restart. Each of those needs the loop. Yet the loop, the most important concept in an agent, is rarely modeled at all. It is a `while` hidden inside the SDK, so you can't see it, steer it or extend it.

A **supple** harness models the domain explicitly. The loop, its instructions and the rules that govern them are real concepts in the code, so you can understand them, control them and extend them.

Both words come from domain-driven design: an anemic model holds data without behavior, and a supple design is one that is easy to understand and change.

## Explicit loop modeling

**Pattern: [Backlog](https://www.aipatterns.io/design-patterns/backlog)**

An agent's work is a backlog of instructions: an inference or a tool call. The Loop keeps the instructions **to do**, the one **in progress** and the ones that are **done**, like a team's backlog.

```ts
loop.startWorking(instruction) // the next inference or tool call, before it runs
loop.inProgress // anyone can read it: a person, a rule, another agent
loop.finish(snapshot) // the instruction with its result; the next one to do is now in progress
loop.todo // the tool calls the model asked for, then the inference that sees their results
loop.done // everything the agent has already done
```

Because the instruction in progress is just data until it runs, your application decides **when, whether and how** it runs. Approvals, handoffs, pausing and resuming after a restart are all built on that one gap.

Mozaik Agent keeps each instruction as a snapshot (`{ type, parameters, result }`), so a Loop can be saved and restored at any step. The code that runs an instruction stays separate from it.

## Loop steering

**Pattern: [Gearbox](https://www.aipatterns.io/design-patterns/gearbox)**

Backlog keeps the next instruction ready. Gearbox decides when it runs. The same command can lead to a different next step depending on the mode the Gearbox is in, and you can change the mode while the agent is working.

Here an agent runs on its own, and then a person takes the wheel:

```ts
const gearbox = new Gearbox(new CruiseControlMode())

// Cruise control: when one instruction finishes, the next one runs straight away.
gearbox.steer(loop, { type: "instruction_completed" }) // { type: "execute", instruction: loop.inProgress }

// A person wants to check each step. Shift to manual while the agent is working.
gearbox.shift(new ManualMode())

// Now the agent waits. The next instruction stays in the backlog, untouched.
gearbox.steer(loop, { type: "instruction_completed" }) // { type: "wait" }
loop.inProgress // the person can read it, and change it or drop it

// When the person is happy, they advance and that one instruction runs.
gearbox.steer(loop, { type: "advance" }) // { type: "execute", instruction: loop.inProgress }
```

Other modes are built the same way. `ConditionalMode` runs on its own until a breakpoint is hit, such as `new SpecificToolBreakpoint("delete_file")`, and breakpoints can be combined with `and`, `or` and `not`.

With the agent module you don't handle the Gearbox yourself. Each Loop keeps its mode, described as plain data, so it is saved and restored with the Loop:

```ts
const loop = await createLoop({ agentId: agent.id, mode: { type: "cruise_control" } }) // the default

// Stop before the agent deletes anything.
await shiftLoop({ loopId: loop.id, mode: { type: "conditional", stopAt: { type: "tool", name: "delete_file" } } })

// The Gearbox decides whether the instruction in progress runs. In cruise control one advance
// runs inferences and tool calls until the model answers; in manual it runs one instruction.
const { directive } = await steerLoop({ loopId: loop.id, command: "advance" })
directive.type // "execute", "wait" or "stop"
```

## Agent DNA

**Pattern: [DNA](https://www.aipatterns.io/design-patterns/dna)**

Agent behavior is enforced by code, not left to the prompt, and swappable at runtime. An agent's DNA is its list of behaviors, and each one is connected to a situation: "a tool call that deletes files waits for approval", "a revision that is out of date is rejected".

The DNA is checked while an instruction is in progress, before it runs. Change the list and the agent behaves differently from the next check on. It is built with [Mozaik DNA](https://github.com/jigjoy-ai/mozaik-dna).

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
const { createAgent, createLoop, setInstruction, steerLoop, getLoop } = resolveAgentModule()

const agent = await createAgent({ name: "assistant", instruction: "You are a helpful assistant.", tools: [] })
const loop = await createLoop({ agentId: agent.id })

// Set the instruction to work on. Nothing has run yet, and the next one can be set when this one is done.
await setInstruction({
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
await steerLoop({ loopId: loop.id, command: "advance" })

const { done } = await getLoop(loop.id)
console.log(done[done.length - 1].result)
```

Tools are registered with `registerTool(name, tool)` and run as a `tool_call` instruction the same way. Each provider reads its key from the environment (`ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, `GEMINI_API_KEY`). Pass `inferenceRunnerConfig.supportedModels` to `initAgentModule` to bring your own models.

Loops are kept in memory unless you say otherwise: pass a `loopRepository` to `initAgentModule` and every step is saved through it. `Loop.rehydrate(snapshot)` restores a Loop from its saved snapshot, so work can continue after a restart.

## Design philosophy

In 1977 Christopher Alexander wrote *A Pattern Language*, a shared vocabulary for designing towns and buildings. Software picked up the idea with *Design Patterns*. We want to carry it on for AI agents in **[A Pattern Language for AI Agents](https://www.aipatterns.io)**, and Mozaik Agent is built from those patterns.

## Contributing

Contributions, ideas and bug reports are welcome. Read the [Contributing Guidelines](CONTRIBUTING.md), open an [issue](https://github.com/jigjoy-ai/mozaik-agent/issues), or submit a pull request.

If a supple harness is what you've been missing, consider [starring the repository](https://github.com/jigjoy-ai/mozaik-agent).

## License

MIT. See [LICENSE](LICENSE).

Built by [JigJoy](https://jigjoy.ai).
