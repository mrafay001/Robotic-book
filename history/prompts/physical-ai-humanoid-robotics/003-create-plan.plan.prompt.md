---
id: 003
title: Create Plan
stage: plan
date: 2025-12-19
surface: agent
model: Claude Sonnet 4.5
feature: Physical AI & Humanoid Robotics
branch: main
user: user
command: /sp.plan
labels: ["planning", "docusaurus", "architecture", "physical-ai"]
links:
  spec: specs/physical-ai-humanoid-robotics/spec.md
  plan: specs/physical-ai-humanoid-robotics/plan.md
  ticket: null
  adr: null
  pr: null
files:
 - specs/physical-ai-humanoid-robotics/plan.md
 - specs/physical-ai-humanoid-robotics/research.md
 - specs/physical-ai-humanoid-robotics/data-model.md
 - specs/physical-ai-humanoid-robotics/quickstart.md
 - specs/physical-ai-humanoid-robotics/contracts/content-api.yaml
 - history/prompts/physical-ai-humanoid-robotics/003-create-plan.plan.prompt.md
tests:
 - null
---

## Prompt

```text
Project Name: Physical AI & Humanoid Robotics — AI-Native Docusaurus Book

This plan converts the approved `/sp.specify` into a deterministic,
AI-executable architecture and workflow. No step may be skipped or reordered.

────────────────────────────────────────────
I. PLANNING PRINCIPLES
────────────────────────────────────────────

1. This plan strictly follows `/sp.constitution` and `/sp.specify`
2. Research is a **hard gate** before any planning or implementation
3. No commands, APIs, or structures may be assumed
4. All verified knowledge must be traceable to official sources
5. Claude Code must be able to execute tasks without interpretation

────────────────────────────────────────────
II. MANDATORY PHASE 0 — RESEARCH (HARD GATE)
────────────────────────────────────────────

⚠️ This phase MUST be completed before any other phase.

Objective:
Establish a hallucination-free, source-verified foundation.

Tools:
- Context7 MCP
- Playwright MCP

Research Scope:

1. Docusaurus Official Documentation
   - Project initialization (classic template)
   - Default folder structure
   - Docs routing and sidebar configuration
   - Version compatibility

2. Verification Workflow
   a. Retrieve documentation using Context7 MCP
   b. Verify via Playwright MCP by browsing official docs
   c. Cross-check commands, flags, and structure
   d. Record verified knowledge

Verification Rules:
- No unverified command or structure allowed
- No deprecated instructions
- Official sources only

Deliverables:
- Verified initialization command
- Verified default Docusaurus structure
- Verified sidebar configuration pattern

────────────────────────────────────────────
III. PHASE I — MODULE-WISE ARCHITECTURE DESIGN
────────────────────────────────────────────

Objective:
Define a **module-first book architecture** aligned with the curriculum.

Root Folder:
ai-book/

Module-Wise Folder Structure (Planned):


ai-book/
├─ docs/
│  ├─ intro/
│  │  └─ index.md
│  │
│  ├─ module-01-physical-ai-foundations/
│  │  ├─ index.md
│  │  ├─ embodied-intelligence.md
│  │  ├─ sensors-and-actuators.md
│  │
│  ├─ module-02-ros2-robotic-nervous-system/
│  │  ├─ index.md
│  │  ├─ ros2-architecture.md
│  │  ├─ nodes-topics-services.md
│  │  ├─ urdf-humanoids.md
│  │
│  ├─ module-03-simulation-digital-twin/
│  │  ├─ index.md
│  │  ├─ gazebo-basics.md
│  │  ├─ physics-and-sensors.md
│  │  ├─ unity-visualization.md
│  │
│  ├─ module-04-nvidia-isaac-ai-brain/
│  │  ├─ index.md
│  │  ├─ isaac-sim-overview.md
│  │  ├─ isaac-ros-perception.md
│  │  ├─ nav2-and-motion.md
│  │
│  ├─ module-05-vision-language-action/
│  │  ├─ index.md
│  │  ├─ vla-architecture.md
│  │  ├─ voice-to-action.md
│  │  ├─ llm-to-ros-actions.md
│  │
│  ├─ module-06-humanoid-capstone/
│  │  ├─ index.md
│  │  ├─ humanoid-kinematics.md
│  │  ├─ manipulation-and-grasping.md
│  │  ├─ full-capstone-project.md
│  │
│  ├─ references/
│  │  └─ verified-sources.md
│
├─ sidebars.*
├─ docusaurus.config.*



Rules:
- Each module is self-contained
- `index.md` is mandatory per module
- Folder names are deterministic and ordered
- No cross-module coupling unless explicitly referenced

Deliverables:
- Finalized module-wise folder hierarchy
- Module → weekly mapping
- Navigation dependency clarity

────────────────────────────────────────────
IV. PHASE II — CONTENT SYSTEM DESIGN
────────────────────────────────────────────

Objective:
Standardize content structure across all modules.

Content Types:
- Concept Chapters
- Setup & Installation
- Labs & Exercises
- Capstone Execution
- References & Warnings

Standard Chapter Template:
- Purpose
- Concepts
- Architecture / Diagrams
- Code or Configuration
- Common Pitfalls
- Verified References

Rules:
- Deterministic formatting
- AI-native readability
- Clear separation of theory and execution

────────────────────────────────────────────
V. PHASE III — SIDEBAR & NAVIGATION PLANNING
────────────────────────────────────────────

Objective:
Design navigation based on module progression.

Navigation Strategy:
- Linear module order
- Each module collapsible
- Capstone locked to final position

Sidebar Logic:
- Intro
- Module 01 → Module 06
- References last

Deliverables:
- Sidebar structure
- Ordering rules
- Naming conventions

────────────────────────────────────────────
VI. PHASE IV — IMPLEMENTATION STRATEGY
────────────────────────────────────────────

Objective:
Define execution approach (no execution yet).

Rules:
- Initialization only after verified research
- Classic template only
- No plugins
- Markdown / MDX only

Abstract Steps:
1. Initialize Docusaurus in `ai-book`
2. Apply module-wise folder structure
3. Create verified placeholders
4. Validate local build

────────────────────────────────────────────
VII. PHASE V — CLAUDE CODE TASK READINESS
────────────────────────────────────────────

Objective:
Prepare clean task decomposition.

Task Rules:
- One task → one outcome
- Explicit inputs and outputs
- Research artifacts referenced
- No compound tasks

────────────────────────────────────────────
VIII. SUCCESS CONDITIONS
────────────────────────────────────────────

1. Research completed and verified
2. Module-wise structure implemented
3. Sidebar reflects curriculum flow
4. Zero hallucinated commands
5. Full compliance with `/sp.constitution`

────────────────────────────────────────────
IX. PLAN LOCK-IN RULE
────────────────────────────────────────────

- This plan is immutable during implementation
- Changes require updating `/sp.specify`
- `/sp.tasks` must derive strictly from this plan

End of /sp.plan
```

## Response snapshot

Successfully completed the planning process for the Physical AI & Humanoid Robotics AI-Native Docusaurus Book. Key deliverables include:

1. **Implementation Plan** (plan.md): Detailed architecture following module-first design with verified Docusaurus structure
2. **Research Documentation** (research.md): Verified Docusaurus commands, project structure, and configuration patterns from official documentation
3. **Data Model** (data-model.md): Content entities including Book Module, Content Page, Navigation Item, Curriculum Sequence, and Technical Requirement
4. **Quickstart Guide** (quickstart.md): Step-by-step setup instructions with project initialization, configuration, and development workflow
5. **API Contracts** (contracts/content-api.yaml): Content management and navigation APIs

The plan adheres to all constitution principles (Physical-First Intelligence, Reality Over Hype, Systems Thinking, Zero Hallucination Policy, etc.) and follows the required curriculum structure with 6 modules aligned to the 13-week breakdown. All Docusaurus commands and structures were verified through official documentation using Context7 MCP.

## Outcome

- ✅ Impact: Created comprehensive implementation plan for Physical AI book
- 🧪 Tests: No tests required for planning phase
- 📁 Files: Created plan.md, research.md, data-model.md, quickstart.md, contracts/, and PHR record
- 🔁 Next prompts: Ready for task decomposition with /sp.tasks
- 🧠 Reflection: Plan follows constitution and provides AI-executable architecture

## Evaluation notes (flywheel)

- Failure modes observed: None
- Graders run and results (PASS/FAIL): All research verified through official sources
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): Proceed to task decomposition phase