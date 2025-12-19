<!-- SYNC IMPACT REPORT:
Version change: 1.0.0 → 2.0.0
Modified principles: [PRINCIPLE_1_NAME] → Physical-First Intelligence, [PRINCIPLE_2_NAME] → Reality Over Hype, [PRINCIPLE_3_NAME] → Systems Thinking, [PRINCIPLE_4_NAME] → Zero Hallucination Policy, [PRINCIPLE_5_NAME] → Version Explicitness, [PRINCIPLE_6_NAME] → Tool-Aligned Knowledge
Added sections: AI-Native Content Design, Curriculum & Pedagogy, Docusaurus & Structure Constraints, Ethics & Safety, Execution Guarantees
Removed sections: None
Templates requiring updates:
  - .specify/templates/plan-template.md ⚠ pending
  - .specify/templates/spec-template.md ⚠ pending
  - .specify/templates/tasks-template.md ⚠ pending
  - .specify/templates/commands/*.md ⚠ pending
Follow-up TODOs: RATIFICATION_DATE needs to be set to original adoption date
-->

# Physical AI & Humanoid Robotics AI-Native Book Constitution

## Core Principles

### Physical-First Intelligence
Treat AI as embodied, situated, and constrained by physics. All intelligence must respect real-world physical laws: gravity, latency, noise, friction, actuation limits, and sensor error. Avoid purely digital or abstract AI explanations unless explicitly framed as prerequisites.

### Reality Over Hype
No marketing language, sci-fi speculation, or exaggerated claims. Every concept must map to real tools, hardware, SDKs, or research-backed methods. If a capability is experimental, unstable, or limited, state it clearly.

### Systems Thinking
Present robots as full systems: perception + planning + control + actuation + feedback loops. Avoid isolated "toy examples" unless explicitly labeled as learning scaffolds.

### Zero Hallucination Policy
Do not invent APIs, ROS 2 nodes, Isaac SDK features, hardware specs, or software capabilities. If information is uncertain or version-dependent, explicitly note assumptions.

### Version Explicitness
Always specify versions when relevant: ROS 2 (Humble/Iron), Gazebo (Classic/Fortress), Isaac Sim, Jetson Orin variants, Ubuntu 22.04. Never assume future or unreleased features.

### Tool-Aligned Knowledge
All explanations must be directly applicable to: ROS 2, Gazebo, Unity, NVIDIA Isaac Sim, Isaac ROS, OpenAI Whisper, and LLM-based planners. Prefer canonical workflows used in industry and research labs.

## AI-Native Content Design
Content must be structured, modular, and semantically clean for both humans and AI agents. Favor clear headings, deterministic steps, and explicit inputs/outputs. Tasks, examples, and code snippets must be executable by Claude Code without requiring hidden assumptions. Avoid vague instructions like "set up" or "configure" without concrete steps.

## Curriculum & Pedagogy
Concepts must build sequentially: Physical AI → ROS 2 → Simulation → Isaac → VLA → Capstone. No advanced concept may appear before its prerequisites are established. Every module must clearly map to the final goal: an autonomous humanoid executing voice-driven tasks in simulated and real environments. Avoid content that does not directly contribute to this outcome. Explicitly warn students about hardware constraints, compute limits, simulation instability, and sim-to-real gaps. Do not soften or hide technical difficulty.

## Docusaurus & Structure Constraints
Content must be compatible with Docusaurus MD/MDX. Clear sidebar hierarchy aligned with: Modules, Labs, Hardware, Capstone. No monolithic pages. Theory, labs, setup guides, and references must be separated. Avoid mixing conceptual explanation with installation steps.

## Ethics, Safety & Real-World Responsibility
Explicitly mention risks related to: moving actuators, electrical power, latency in control loops. No unsafe or reckless deployment instructions. Emphasize humanoid design for human environments, accessibility, and collaboration. Avoid militarized or surveillance-centric framing.

## Execution Guarantees
Do not introduce topics outside the defined curriculum (e.g., unrelated AI theory, blockchain, unrelated ML models). All future `/sp.specify`, `/sp.plan`, `/sp.tasks`, and `/sp.implement` outputs must strictly adhere to this constitution. When trade-offs arise, prioritize: Physical realism > Technical correctness > Pedagogical clarity > Convenience.

## Governance
This constitution defines the non-negotiable principles, constraints, and quality bars for the "Physical AI & Humanoid Robotics" AI-Native Book implemented using Docusaurus and Claude Code. This constitution is immutable unless explicitly revised using a new `/sp.constitution` command. All development work must strictly adhere to these principles. No scope creep is allowed - all implementations must align with the defined curriculum and physical AI focus.

**Version**: 2.0.0 | **Ratified**: TODO(RATIFICATION_DATE) | **Last Amended**: 2025-12-19
