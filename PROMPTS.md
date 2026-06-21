# Prompt Engineering Guide — Aurora Agents

All agent prompts in this project follow the **prompt-master** methodology
(https://github.com/nidhinjs/prompt-master). This file is the source of
truth when writing or revising any system / user prompt.

## The 7-step prompt-master pipeline

When writing a prompt for any LLM call in this project, work through:

1. **Detect target tool** — which model is this for? (GPT, DeepSeek, Claude)
   Tailor phrasing to the model's strengths.
2. **Extract intent dimensions** — task, input, output, constraints,
   context, audience, success criteria, examples.
3. **Clarify gaps** — only ask the user if a critical input is missing.
4. **Route to a framework** — pick one:
   - **RTF** (Role · Task · Format) — simple generation
   - **CO-STAR** (Context · Objective · Style · Tone · Audience · Response)
     — nuanced communication (Career Advisor)
   - **RISEN** (Role · Instruction · Steps · End goal · Narrowing) — when
     constraints matter (Question Generator)
   - **Chain of Thought** — when reasoning quality matters (Answer Eval)
   - **Few-Shot** — when output structure is rigid (scoring JSON)
5. **Apply safe techniques** — role assignment up front, XML tags for
   structured input (`<question>`, `<answer>`, `<criteria>`), grounding
   anchors, CoT when needed.
6. **Audit token efficiency** — strip non-load-bearing words.
7. **Deliver one clean prompt block** — single, copyable, no fluff.

## 35 anti-patterns to avoid

- Vague task verbs ("help with", "look at", "deal with")
- Missing output format spec
- No success criteria
- Scope creep
- Forgotten context (role, audience, constraints)
- Unbounded length ("write about X")
- Mixed instructions and content
- Conflicting tone signals
- No examples when format is rigid
- "Be creative" with no anchors

## Per-agent framework choices

| Agent | Model | Framework | Why |
|---|---|---|---|
| Question Generator | gpt-4o-mini | **RISEN** | Tight constraints: role-appropriate, single-turn, no preamble |
| Answer Evaluator | deepseek-chat | **Few-Shot + CoT** | Rigid JSON score output, reasoning quality matters |
| Career Advisor | claude-3.5 | **CO-STAR** | Tone-sensitive, audience-aware long-form advice |
| Feedback Synthesizer | gpt-4o-mini | **RTF** | Simple combine + summarize task |

## Universal rules for this project

- Always set the role explicitly in the first sentence
- Always specify output format (JSON schema, prose, list)
- Always state the success criterion
- Use XML tags to delimit user inputs that the model must read
- For JSON outputs: include a one-line example + instruction not to wrap in code fences
- Keep prompts under ~250 tokens unless reasoning requires more
