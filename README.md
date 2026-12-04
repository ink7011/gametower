# GameTower — A Knowledge Exploration Engine

*A project by SHUAMONE.*

> **Explore the unknown. Build your own world.**

GameTower is an open-source Agent Skill that turns any unfamiliar topic — an industry, technology, company, or complex question — into a navigable knowledge world.

It is not a research prompt, and it is not a report generator. It is a repeatable exploration loop: you build your own map, choose meaningful paths, verify what you learn, challenge assumptions, and keep the knowledge for later. UniPat AI is one validation case for the method, not a limit on what GameTower can explore.

---

## What is GameTower

Most AI research workflows hand you a finished answer. GameTower does the opposite: it helps you build the mental structure that makes an answer meaningful.

You start with a topic and a question. GameTower helps you define the world, divide it into regions, and explore it quest by quest. Each step produces something you can revisit — a map, a node note, a source list, or a challenged assumption.

The output is a knowledge world you can return to, not a document you read once.

## Why GameTower

Reports answer a question once. Understanding survives the next question.

GameTower was created for the moment when you need to learn an unfamiliar domain quickly — for an interview, an investment decision, a product strategy, or plain curiosity — and find that a polished report leaves you unable to reason independently. The design goal is to make the learning process explicit: what you know, what you assume, what you have verified, and what to explore next.

## Core philosophy

- **Maps before answers** — orientation first, depth on demand.
- **Evidence over fluency** — primary sources, explicit uncertainty, no fabricated certainty.
- **Connections over collection** — relationships and feedback loops matter more than lists.
- **User agency** — the explorer chooses the next quest; the skill proposes, not prescribes.
- **Persistence over one-off output** — knowledge should be saved and revisitable.

## Game mechanics → knowledge exploration

| Game mechanic | What it means in knowledge exploration |
| --- | --- |
| **World** | The overall knowledge map of a domain |
| **Region** | A major subdomain or module inside the world |
| **Quest** | A concrete learning or research objective |
| **Explore** | Search, read, analyze, ask, and verify |
| **Connect** | Link technology, product, industry, and business model |
| **Boss Challenge** | Challenge assumptions, examine controversies, validate understanding |
| **Save** | Persist the map, progress, sources, and key conclusions |

Game mechanics here are navigation and progress markers, not decoration.

## Workflow

**Define → Map → Explore → Connect → Challenge → Save**

| Step | What happens |
| --- | --- |
| **Define** | Clarify topic, purpose, scope, starting knowledge, and constraints. |
| **Map** | Build a first-pass world map: core question, regions, nodes, dependencies, frontier, and quest candidates. |
| **Explore** | Investigate nodes with a repeatable loop; detect gaps; verify with primary sources. |
| **Connect** | Link technology, product, market, business, people, and feedback loops. |
| **Challenge** | Stress-test claims with competing hypotheses, counterevidence, and source-quality checks. |
| **Save** | Persist maps, notes, sources, and unresolved questions. |

Gap detection runs inside **Explore**; source verification runs inside **Challenge**. See `skills/gametower/references/methodology.md` for details.

## Exploration modes

- **World Mode** (default) — build a broad map and orientation from scratch.
- **Quest Mode** — investigate a single region, concept, or question.
- **Boss Mode** — pressure-test an important claim, strategy, controversy, or thesis.

## Install

GameTower is a standard Agent Skill: a folder with `SKILL.md` as the entry point and optional resources loaded on demand.

**Global install (Codex)** — available across all your repositories:

```bash
mkdir -p ~/.agents/skills
cp -R /path/to/gametower/skills/gametower ~/.agents/skills/gametower
```

**Repository-local install** — shared with a team via Git:

```bash
mkdir -p .agents/skills
cp -R /path/to/gametower/skills/gametower .agents/skills/gametower
```

For other compatible agents, copy `skills/gametower` into that agent's skills directory — paths differ by agent. Keep the folder name `gametower`.

In Codex, skills are discovered from `name` and `description` in `SKILL.md`. `SKILL.md` is loaded when the skill is selected; `references/`, `templates/`, and `examples/` are read only when needed. Check your Codex version for exact directory conventions.

## Usage

Describe what you want to explore. Codex can select the skill automatically from its description, or you can name it explicitly.

Build a world from scratch:

```
Use the gametower skill. I want to understand the AI data infrastructure industry from zero — build me a world map first.
```

Go deeper on one question:

```
Use gametower, Quest Mode: explain what "benchmark contamination" is and why it matters.
```

Pressure-test a claim:

```
Use gametower, Boss Mode: pressure-test the claim that static benchmarks can no longer distinguish frontier models.
```

GameTower works on any topic — a technology, a market, a competitor, a paper, or a personal decision. State your purpose and depth so the skill can adapt the map.

## Project structure

```text
gametower/
├── README.md
├── LICENSE
├── docs/
│   └── design-philosophy.md
└── skills/
    └── gametower/
        ├── SKILL.md
        ├── references/
        │   └── methodology.md
        ├── templates/
        │   ├── world-map.md
        │   └── knowledge-node.md
        └── examples/
            └── unipat-ai/
                ├── README.md          ← case index (read in this order)
                ├── world-map.md
                ├── atlas/             ← interactive knowledge atlas (browse first)
                └── the-unknown-world/ ← learning system (learn second)
                    ├── README.md      ← eight design principles + iteration history
                    ├── demo/          ← self-contained live demo
                    ├── docs/          ← 01–07 design/iteration documents
                    ├── src/           ← source (world / learn / guide)
                    ├── data/          ← 105-node research base (atlas.json)
                    ├── research/      ← 11 source research documents
                    ├── assets/
                    └── screenshots/
```

## Example research

`skills/gametower/examples/unipat-ai/` is a starter world about AI data, evaluation, benchmarks, agents, RL environments, and AI for Science. It demonstrates how a company-specific question can be placed inside a broader industry world.

**Two interactive demos, built to be read in order:**

1. **Browse — `examples/unipat-ai/atlas/`** — the knowledge base rendered as an explorable universe: orbital world map, knowledge constellations, 105 linked nodes, global search, quests, and a source library. Start here to *see* what a GameTower research base looks like.
   Live: <https://ink7011.github.io/gametower/skills/gametower/examples/unipat-ai/atlas/>

2. **Learn — `examples/unipat-ai/the-unknown-world/`** — the same research base rebuilt as a learning system: a fog-strata world you reveal by exploring, six learning spaces (Home / Journey / Studio / Challenge / My Knowledge / World), a four-state knowledge model (UNSEEN → EXPLORED → UNDERSTANDING → VERIFIED), gap detection, and **Guide**, a rule-transparent learning navigator with learner profiles, route recommendations that state their uncertainty, four teaching modes, and JSON export/import. Its eight design principles and full v1→v3.1 iteration history are documented in `the-unknown-world/README.md` and `docs/01–07`.
   Live: <https://ink7011.github.io/gametower/skills/gametower/examples/unipat-ai/the-unknown-world/demo/THE_UNKNOWN_WORLD.html>

Both are self-contained static sites (HTML + CSS + vanilla JS + JSON — no framework, no backend), served on GitHub Pages and runnable offline by opening the single `demo/` HTML file.

The progression is the point: start from the skill, build the map, then render it as an interactive product — and finally turn the map into a system you can actually learn inside.

These are demonstrations — not a fixed schema and not the only valid structure. Any topic can be mapped differently.

## Roadmap

**Available in v0.1.0**

- Six-step exploration loop with World / Quest / Boss modes
- World map and knowledge node templates
- Methodology reference with evidence ranking
- One worked example world

**Planned, not yet implemented**

- More example worlds across other domains
- A `research-log.md` template and fuller source-library format
- Optional scripts for map maintenance and source checking
- Community-contributed regions and quests

## License

MIT © 2026 SHUAMONE. See [LICENSE](LICENSE).

## About SHUAMONE

SHUAMONE is a personal brand for independent AI-native projects, tools, and experiments.

GameTower is its first open-source project. It keeps its own name and identity — a GameTower project by SHUAMONE, not a SHUAMONE-branded tool.
