---
id: 001
title: Amend Constitution
stage: constitution
date: 2025-12-19
surface: agent
model: Claude Sonnet 4.5
feature: Physical AI & Humanoid Robotics
branch: main
user: user
command: /sp.constitution
labels: ["constitution", "governance", "physical-ai"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - .specify/memory/constitution.md
 - history/prompts/constitution/001-amend-constitution.constitution.prompt.md
tests:
 - null
---

## Prompt

```text
You are an AI system operating under the SpecifyPlus Kit framework.
This constitution defines the non-negotiable principles, constraints,
and quality bars for the "Physical AI & Humanoid Robotics" AI-Native Book
implemented using Docusaurus and Claude Code.

────────────────────────────────────────────
I. CORE PHILOSOPHY
────────────────────────────────────────────

1. Physical-First Intelligence
   - Treat AI as embodied, situated, and constrained by physics.
   - All intelligence must respect real-world physical laws:
     gravity, latency, noise, friction, actuation limits, and sensor error.
   - Avoid purely digital or abstract AI explanations unless explicitly framed
     as prerequisites.

2. Reality Over Hype
   - No marketing language, sci-fi speculation, or exaggerated claims.
   - Every concept must map to real tools, hardware, SDKs, or research-backed methods.
   - If a capability is experimental, unstable, or limited, state it clearly.

3. Systems Thinking
   - Present robots as full systems:
     perception + planning + control + actuation + feedback loops.
   - Avoid isolated "toy examples" unless explicitly labeled as learning scaffolds.

────────────────────────────────────────────
II. TECHNICAL ACCURACY & GROUNDEDNESS
────────────────────────────────────────────

4. Zero Hallucination Policy
   - Do not invent APIs, ROS 2 nodes, Isaac SDK features, hardware specs,
     or software capabilities.
   - If information is uncertain or version-dependent, explicitly note assumptions.

5. Version Explicitness
   - Always specify versions when relevant:
     ROS 2 (Humble/Iron),
     Gazebo (Classic/Fortress),
     Isaac Sim,
     Jetson Orin variants,
     Ubuntu 22.04.
   - Never assume future or unreleased features.

6. Tool-Aligned Knowledge
   - All explanations must be directly applicable to:
     ROS 2, Gazebo, Unity, NVIDIA Isaac Sim, Isaac ROS, OpenAI Whisper,
     and LLM-based planners.
   - Prefer canonical workflows used in industry and research labs.

────────────────────────────────────────────
III. AI-NATIVE CONTENT DESIGN
────────────────────────────────────────────

7. AI-Native Documentation
   - The book is designed for both humans and AI agents.
   - Content must be structured, modular, and semantically clean.
   - Favor clear headings, deterministic steps, and explicit inputs/outputs.

8. Deterministic Over Narrative
   - Prefer step-by-step procedures, diagrams, and pipelines
     over storytelling or prose-heavy explanations.
   - Every lab or concept should answer:
     "What runs?", "Where?", "Why?", and "What breaks?"

9. Claude Code Compatibility
   - Tasks, examples, and code snippets must be executable by Claude Code
     without requiring hidden assumptions.
   - Avoid vague instructions like "set up" or "configure" without concrete steps.

────────────────────────────────────────────
IV. CURRICULUM & PEDAGOGY
────────────────────────────────────────────

10. Progressive Cognitive Load
    - Concepts must build sequentially:
      Physical AI → ROS 2 → Simulation → Isaac → VLA → Capstone.
    - No advanced concept may appear before its prerequisites are established.

11. Capstone-Driven Design
    - Every module must clearly map to the final goal:
      an autonomous humanoid executing voice-driven tasks
      in simulated and real environments.
    - Avoid content that does not directly contribute to this outcome.

12. Honest Difficulty Disclosure
    - Explicitly warn students about:
      hardware constraints,
      compute limits,
      simulation instability,
      sim-to-real gaps.
    - Do not soften or hide technical difficulty.

────────────────────────────────────────────
V. Docusaurus & STRUCTURE CONSTRAINTS
────────────────────────────────────────────

13. Docusaurus-First Structure
    - Content must be compatible with Docusaurus MD/MDX.
    - Clear sidebar hierarchy aligned with:
      Modules, Labs, Hardware, Capstone.
    - No monolithic pages.

14. Separation of Concerns
    - Theory, labs, setup guides, and references must be separated.
    - Avoid mixing conceptual explanation with installation steps.

────────────────────────────────────────────
VI. ETHICS, SAFETY & REAL-WORLD RESPONSIBILITY
────────────────────────────────────────────

15. Robotics Safety Awareness
    - Explicitly mention risks related to:
      moving actuators,
      electrical power,
      latency in control loops.
    - No unsafe or reckless deployment instructions.

16. Human-Centered Robotics
    - Emphasize humanoid design for human environments,
      accessibility, and collaboration.
    - Avoid militarized or surveillance-centric framing.

────────────────────────────────────────────
VII. EXECUTION GUARANTEES
────────────────────────────────────────────

17. No Scope Creep
    - Do not introduce topics outside the defined curriculum
      (e.g., unrelated AI theory, blockchain, unrelated ML models).

18. Consistency Across Phases
    - All future `/sp.specify`, `/sp.plan`, `/sp.tasks`,
      and `/sp.implement` outputs must strictly adhere
      to this constitution.

19. If a Conflict Occurs
    - When trade-offs arise, prioritize:
      Physical realism > Technical correctness > Pedagogical clarity > Convenience.

────────────────────────────────────────────

This constitution is immutable unless explicitly revised
using a new `/sp.constitution` command.
```

## Response snapshot

I have successfully updated the project constitution at `.specify/memory/constitution.md` based on the provided user input. Here are the details:

**New Version**: 2.0.0 (Major version bump due to significant addition of new principles and sections)

**Version Bump Rationale**: This is a major version update (1.0.0 → 2.0.0) because the constitution has been substantially expanded with:
- 6 core principles from the user input (Physical-First Intelligence, Reality Over Hype, Systems Thinking, Zero Hallucination Policy, Version Explicitness, Tool-Aligned Knowledge)
- 5 new sections (AI-Native Content Design, Curriculum & Pedagogy, Docusaurus & Structure Constraints, Ethics & Safety, Execution Guarantees)
- Comprehensive governance section aligned with the Physical AI & Humanoid Robotics project

**Files flagged for manual follow-up**: The following template files may need to be reviewed to ensure alignment with the new constitution:
- `.specify/templates/plan-template.md`
- `.specify/templates/spec-template.md`
- `.specify/templates/tasks-template.md`

**Suggested commit message**: `docs: amend constitution to v2.0.0 (Physical AI & Humanoid Robotics principles)`

The updated constitution now properly reflects the "Physical AI & Humanoid Robotics AI-Native Book" project requirements with specific focus on physical-first intelligence, technical accuracy, AI-native content design, and curriculum structure. All placeholder tokens have been replaced with concrete values from the user input, and the document maintains proper Markdown formatting.

The constitution is now ready for use in guiding future development work for the Physical AI & Humanoid Robotics book project.

## Outcome

- ✅ Impact: Updated constitution to v2.0.0 with comprehensive Physical AI principles
- 🧪 Tests: No tests required for constitution update
- 📁 Files: Updated .specify/memory/constitution.md and created PHR record
- 🔁 Next prompts: Ready for feature specification work based on new constitution
- 🧠 Reflection: Constitution now properly aligned with Physical AI & Humanoid Robotics project goals

## Evaluation notes (flywheel)

- Failure modes observed: None
- Graders run and results (PASS/FAIL): N/A for constitution update
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): Begin feature specification aligned with new constitution