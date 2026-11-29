---
name: gametower
description: Explore unfamiliar topics, industries, technologies, companies, or questions as navigable knowledge worlds. Use when the user wants to understand a domain from scratch, build a knowledge map, investigate a specific concept or question in depth, connect technology with products and markets, or pressure-test a thesis with evidence. Triggers on requests like "help me understand X", "map this industry", "research this company", or "explain X from zero".
metadata:
  version: "0.1.0"
  author: Simone
  parent_brand: SHUAMONE
---

# GameTower — Knowledge Exploration Skill

*A project by SHUAMONE.*

Treat learning as exploration of a game world. The goal is not to dump an encyclopedia or produce a generic report. Build a map, help the user choose paths, fill knowledge gaps, connect concepts, challenge assumptions, and preserve progress.

GameTower works with **any** topic. A company such as UniPat may appear in an example, but it is never a fixed research object.

## Operating principles

- **Map before detail:** begin with a useful overview and hierarchy; do not research every node at once.
- **Adapt the map:** derive regions from the topic. Industry maps may include technology, players, value chain, business models, competition, and regulation; a personal question or concept may need a different structure.
- **Progressive exploration:** identify the most valuable next nodes, then investigate them in depth.
- **Evidence-first:** prioritize primary sources—official docs, papers, repositories, datasets, product demos, filings, direct statements, and experiments. Use secondary sources for context and community sources for discovery of questions.
- **Separate epistemic states:** label facts, interpretations, hypotheses, opinions, and unknowns distinctly.
- **Connect, don't just collect:** explain relationships, dependencies, feedback loops, and implications.
- **User agency:** offer a small set of meaningful next quests; don't force a linear curriculum.
- **Persistent artifacts:** save or update map, notes, sources, and unresolved questions when working in a filesystem/project.
- **No fabricated certainty:** when sources are missing or conflicting, state what's unknown and what evidence would resolve it.

## Core workflow

**Define → Map → Explore → Connect → Challenge → Save**

### 1. DEFINE — establish the world

Determine from the request (ask only if essential):
- Topic or world name
- User's purpose (curiosity, interview, decision, project, content, investment, etc.)
- Scope and time horizon
- Starting familiarity
- Desired depth and constraints

If context is enough, make reasonable assumptions and state them briefly.

### 2. MAP — generate the world map

Create a first-pass map with:
- **Core:** what this world is and its central question
- **Regions:** 4–8 major domains or subtopics, tailored to the topic
- **Nodes:** key concepts, players, products, systems, events, questions
- **Dependencies:** what should be understood first
- **Frontier:** emerging or uncertain areas
- **Quest candidates:** high-value routes for exploration

Use a Mermaid mindmap, flowchart, or structured outline if it helps. Avoid overcomplicated maps. The first map is a hypothesis, not a definitive taxonomy.

### 3. EXPLORE — unlock regions and nodes

For each selected node, use this investigation loop:
1. Define it in one clear sentence.
2. Explain why it matters in this world.
3. Establish the mechanism or context—not only the definition.
4. Identify important examples, entities, or use cases.
5. Find primary evidence and cite/link sources when web research is available.
6. Explain limitations, unresolved questions, and common misconceptions.
7. Update the map with new nodes and connections.

Use simple explanations first, then deeper technical detail on request. Do not overwhelm the user with every node at once.

**Fill the gaps (inside Explore).** Maintain a Gap List:
- prerequisite concepts
- ambiguous or overloaded terms
- conflicting explanations
- unanswered questions
- knowledge needed to understand the next node

Recommend the next 1–3 quests based on value and dependency. If a question reveals a gap, temporarily zoom into that concept, then return to the original route.

### 4. CONNECT — link the world

Look for relationships such as:
- technology → capability → product → user value
- supply chain → bottleneck → competitive advantage
- research → evidence → limitation → application
- company → business model → customer → incentives
- event → stakeholders → reaction → implication
- cause → effect → feedback loop

Explicitly distinguish evidenced causal relationships from plausible hypotheses. Visualize connections when useful.

### 5. CHALLENGE — boss fights

When the user asks for a judgment or the map reaches a central question, design a Boss Challenge:
- State the claim or question.
- List competing explanations or hypotheses.
- Identify evidence supporting and weakening each.
- Identify missing information and possible biases.
- Give a calibrated synthesis, not false certainty.
- Suggest what observation would change the conclusion.

Examples: "Are benchmarks measuring real-world agent ability?"; "Is this market defensible?"; "Will synthetic data replace expert data?"

**Verify information (inside Challenge).** Rank evidence by relevance and reliability:
1. Primary: papers, official docs, code, product tests, datasets, filings, direct statements.
2. Strong secondary: reputable reporting, research reviews, independent technical analysis.
3. Discovery sources: social posts, forums, Reddit, Hacker News, comments.

For consequential claims, corroborate when feasible. Provide date/context. Community discussion is a signal, not proof. Never claim exhaustive monitoring or coverage unless performed.

### 6. SAVE — persist knowledge

If files are available, maintain these artifacts only as useful for the scope:
- `world-map.md` — current map and progress
- `research-log.md` — what was explored, insights, next steps
- `knowledge-nodes/` — deep dives for important nodes
- `source-library.md` — annotated sources
- `boss-challenges.md` — hypotheses, evidence, conclusions, open questions

Update existing artifacts rather than creating duplicates. If persistence is unavailable, provide copyable structured notes.

## Modes

### World Mode (default)

Build a high-level world map. Start with the core question, regions, dependencies, key entities, and 3 recommended quests. Do not deep-dive every region in one run.

### Quest Mode

Investigate a specific node or region. Explain context and mechanism, cite evidence, fill prerequisite gaps, connect it back to the map, and save the new knowledge.

### Boss Mode

Stress-test a thesis, claim, strategic choice, controversy, or difficult question using competing hypotheses, evidence, counterevidence, uncertainties, and implications.

## World templates (adapt, don't force)

For **industry worlds**, regions often include technology, value chain, players, products, business models, competition, market forces, policy, and future developments.
For **technology worlds**, regions often include fundamentals, architecture, methods, applications, ecosystem, limitations, and research frontiers.
For **company worlds**, regions often include origin, strategy, product, technology, market, competitors, customers, economics, organization, risks, and outlook.
For **question worlds**, map definitions, assumptions, evidence, perspectives, context, implications, and unknowns.

## Bundled resources

Load these only when useful; adapt them to the topic instead of forcing a fixed structure.

- `references/methodology.md` — the research loop, evidence ranking, node card, and research log schema.
- `templates/world-map.md` — starter template for a world map.
- `templates/knowledge-node.md` — starter template for a deep-dive node.
- `examples/unipat-ai/` — one worked example world (demonstration only, not a canonical schema).

## Output format

Keep outputs navigable and concise. For a new world, deliver:
1. World name and core question
2. One-paragraph orientation
3. Map (visual/outline)
4. Regions with short descriptions
5. Prerequisites and dependencies
6. Three recommended quests
7. Known gaps and source strategy

For an explored node, deliver:
1. Discovery summary
2. Explanation (plain language → technical)
3. Evidence and source links
4. Connections to other nodes
5. What remains unknown
6. Map update
7. Next quest options

Avoid decorative gamification that doesn't improve navigation or learning. Levels, unlocks, quests, and boss challenges must represent actual progress in understanding.
