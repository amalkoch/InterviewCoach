# Interview Coach

A voice-first, multi-agent interview practice tool. You speak, four
specialized AI agents listen, score, advise, and synthesize a final
report — each agent runs on the LLM best suited to its task.

Built for the *Applied Generative AI* final project, IE 5374.

---

## What it does

1. **You pick a role, level, and interview mode** (behavioral / technical / mixed).
2. **The Question Generator** writes a realistic interview question for you.
3. **You record your answer with your voice.** Whisper transcribes it.
4. **The Answer Evaluator** scores your answer across 4 dimensions
   (clarity, structure, relevance, impact).
5. **The Career Advisor** writes specific strengths, things to sharpen,
   and a study plan.
6. **The Feedback Synthesizer** combines everything into a final report
   with an overall score (0–100) and a closing note.

The whole loop runs in under a minute.

---

## Architecture

```
User Voice
   ↓
Browser MediaRecorder  ──→  POST /api/transcribe  (Whisper)
   ↓
                       Interview state machine
                                  ↓
POST /api/agents/question      → OpenAI gpt-4o-mini       (RISEN prompt)
POST /api/agents/evaluate      → DeepSeek deepseek-chat   (Few-Shot + CoT)
POST /api/agents/advise        → Anthropic Claude 4.5     (CO-STAR)
POST /api/agents/synthesize    → OpenAI gpt-4o-mini       (RTF)
                                  ↓
                          FeedbackReport
                                  ↓
                          Feedback screen
```

### Why these models

| Agent | Model | Why this one |
|---|---|---|
| Question Generator | `gpt-4o-mini` | Creative, varied output. Cheap. |
| Answer Evaluator | `deepseek-chat` (V3) | Strong analytical reasoning at ~10× lower cost than GPT-4o. |
| Career Advisor | `claude-sonnet-4-5` | Best at nuanced, tone-sensitive long-form writing. |
| Feedback Synthesizer | `gpt-4o-mini` | Strong summarization. |

### Prompt engineering

Every prompt is authored using the **prompt-master** methodology
([github.com/nidhinjs/prompt-master](https://github.com/nidhinjs/prompt-master))
— a 7-step pipeline that picks the right prompt framework per task:

- **RISEN** (Role · Instruction · Steps · End · Narrowing) for question generation
- **Few-Shot + Chain of Thought** for scoring (rigid JSON output, reasoning needed)
- **CO-STAR** (Context · Objective · Style · Tone · Audience · Response) for advice
- **RTF** (Role · Task · Format) for synthesis

See [`PROMPTS.md`](./PROMPTS.md) for full details.

---

## Tech stack

- **Framework:** Next.js 16 (App Router, Turbopack) · React 19
- **Styling:** Tailwind CSS v4 · custom design system in `src/app/globals.css`
- **Motion:** Framer Motion
- **Type:** TypeScript (strict)
- **Fonts:** Geist (sans/mono) · Monaspace Krypton (mono accents, local font)
- **LLM SDKs:** `openai` (used for both OpenAI and DeepSeek via baseURL override)
  and `@anthropic-ai/sdk`
- **STT:** OpenAI Whisper API

---

## Local setup

```bash
# 1. Install dependencies
npm install

# 2. Copy the env template and fill in your keys
cp .env.example .env.local
# then edit .env.local

# 3. Run the dev server
npm run dev
```

Open <http://localhost:3000>.

### Required environment variables

| Variable | Source |
|---|---|
| `OPENAI_API_KEY` | <https://platform.openai.com> |
| `DEEPSEEK_API_KEY` | <https://platform.deepseek.com> |
| `CLAUDE_API_KEY` | <https://console.anthropic.com> |

All three are required. Whisper uses the OpenAI key.

### Optional environment variables

| Variable | Default |
|---|---|
| `OPENAI_MODEL` | `gpt-4o-mini` |
| `DEEPSEEK_MODEL` | `deepseek-chat` |
| `ANTHROPIC_MODEL` | `claude-sonnet-4-5` |

---

## Scripts

```bash
npm run dev         # Start dev server (Turbopack)
npm run build       # Production build + type check
npm run start       # Serve the production build
npm run typecheck   # Type check only, no build
```

---

## Project structure

```
src/
├── app/
│   ├── api/
│   │   ├── transcribe/route.ts           Whisper STT endpoint
│   │   └── agents/
│   │       ├── question/route.ts         → OpenAI
│   │       ├── evaluate/route.ts         → DeepSeek
│   │       ├── advise/route.ts           → Anthropic
│   │       └── synthesize/route.ts       → OpenAI
│   ├── globals.css                       Design system tokens + utilities
│   ├── layout.tsx                        Root layout + fonts
│   └── page.tsx                          Screen orchestrator
│
├── components/
│   ├── AgentTrail.tsx                    4-agent pipeline indicator
│   ├── ScoreRing.tsx                     Animated overall-score ring
│   ├── VoiceWaveform.tsx                 Recording waveform
│   └── screens/
│       ├── LandingScreen.tsx
│       ├── SetupScreen.tsx
│       ├── InterviewScreen.tsx
│       └── FeedbackScreen.tsx
│
├── hooks/
│   └── useAudioRecorder.ts               MediaRecorder wrapper
│
└── lib/
    ├── clients/
    │   ├── openai.ts                     Singleton OpenAI client
    │   ├── deepseek.ts                   OpenAI-compatible client
    │   └── anthropic.ts                  Anthropic SDK client
    ├── prompts/
    │   ├── question.ts                   RISEN
    │   ├── evaluate.ts                   Few-Shot + CoT
    │   ├── advise.ts                     CO-STAR
    │   └── synthesize.ts                 RTF
    ├── parse-json.ts                     Robust JSON extraction from LLM output
    ├── session.ts                        Client-side screen routing types
    ├── types.ts                          Shared API types
    └── utils.ts                          cn() helper
```

---

## Deploying to Vercel

1. Push this repo to GitHub.
2. Import the repo at <https://vercel.com/new>.
3. Add the three required env vars (`OPENAI_API_KEY`, `DEEPSEEK_API_KEY`,
   `CLAUDE_API_KEY`) in **Settings → Environment Variables**.
4. Deploy.

The `/api/*` routes all run as Node.js serverless functions on Vercel.
No additional configuration needed.

---

## Course-requirement checklist

This project satisfies all five requirements in the assignment brief:

| Requirement | Where it lives |
|---|---|
| ✅ Open-ended queries | Free-form spoken answers transcribed by Whisper |
| ✅ Multi-agent architecture | 4 specialized agents in `src/lib/prompts/` + `src/app/api/agents/` |
| ✅ Interactive UI | Custom Next.js + Framer Motion in `src/components/screens/` |
| ✅ 3+ LLMs with intelligent routing | OpenAI · DeepSeek · Anthropic — routed per task |
| ✅ Scalable & adaptable | Modular agents; easy to add roles, modes, or models |

---

## Credits

Design references: [rauno.me](https://rauno.me), [linear.app](https://linear.app),
[stripe.press](https://stripe.press).

Fonts: [Geist](https://vercel.com/font) by Vercel,
[Monaspace](https://monaspace.githubnext.com) by GitHub Next.
