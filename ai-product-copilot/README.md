# Briefly — AI Product Copilot

A small product-discovery prototype that turns an early feature brief into a reviewable PRD and an evaluation plan.

## Why this exists
Product teams often receive ambiguous feature requests. Before implementation, they need to clarify the user problem, define scope, write testable stories, choose success metrics and evaluate output quality. Briefly makes that first-draft workflow visible and reviewable.

## What it does
- Captures a feature idea, user problem, target audience and constraints.
- Produces a structured PRD: summary, goals, non-goals, user stories, acceptance criteria, requirements, risks and open questions.
- Produces an evaluation plan: success metrics, test cases and a quality rubric.
- Supports live LLM generation through the OpenAI Chat Completions API.
- Has an explicitly labelled deterministic demo mode when no API key is configured.
- Escapes generated text before rendering and keeps the API key on the server.

## Run locally
Requires Node.js 18+.

```bash
cd ai-product-copilot
cp .env.example .env
# Set OPENAI_API_KEY in your environment if you want live AI generation.
npm start
```

The server uses environment variables directly; no third-party packages are required. Open http://localhost:3000.

For live generation, set `OPENAI_API_KEY` and optionally `OPENAI_MODEL` before starting the server. Without a key, the app returns deterministic demo content and labels it as demo output. Never commit a real API key.

## Product decisions
- **Human-in-the-loop:** output is a draft; a PM must review assumptions, scope and acceptance criteria.
- **Structured output:** a fixed JSON schema makes the result easier to inspect and compare.
- **No invented evidence:** the generation instruction explicitly prohibits fabricated customer evidence, baselines and commitments.
- **Transparent fallback:** demo mode is labelled instead of pretending a template response came from an LLM.

## Evaluation approach
Use the same three brief classes for each model/prompt revision:
1. Complete and specific brief — expect relevant stories and measurable goals.
2. Vague brief — expect assumptions and clarification questions, not fabricated detail.
3. Conflicting brief — expect the conflict to be surfaced as a risk or question.

Score each output 1–5 on relevance, testability, factual restraint and risk coverage. Track task completion rate, time to first useful result, and edit/rejection rate. Establish baselines before setting numeric targets.

## Current limitations / next steps
- No persistence, authentication, team collaboration or deployment.
- The demo fallback is deterministic and is not an AI model.
- Live AI mode requires the user to configure an API key and incur provider usage costs.
- Next iteration: save versioned PRDs, add side-by-side prompt/model comparisons, collect human ratings, and run a small user test.

## Stack
Node.js built-in HTTP server, HTML, CSS, JavaScript, OpenAI-compatible Chat Completions API.
