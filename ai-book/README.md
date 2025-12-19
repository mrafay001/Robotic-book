# Physical AI & Humanoid Robotics — AI-Native Docusaurus Book

This website is built using [Docusaurus](https://docusaurus.io/), a modern static website generator. It serves as an AI-Native technical book on "Physical AI & Humanoid Robotics", teaching students how to design, simulate, and deploy embodied AI systems—specifically humanoid robots—using ROS 2, Gazebo, NVIDIA Isaac, and Vision-Language-Action (VLA) pipelines.

## Project Overview

This book teaches students how to:
- Understand Physical AI and embodied intelligence principles
- Master ROS 2 for robotic control
- Simulate robots using Gazebo and Unity
- Develop perception and navigation with NVIDIA Isaac
- Design humanoid robots for natural interaction
- Integrate GPT models for conversational robotics

## Installation

```bash
npm install
```

## Local Development

```bash
npm start
```

This command starts a local development server and opens up a browser window. Most changes are reflected live without having to restart the server.

## Build

```bash
npm run build
```

This command generates static content into the `build` directory and can be served using any static contents hosting service.

## Deployment

Using SSH:

```bash
USE_SSH=true npm run deploy
```

Not using SSH:

```bash
GIT_USER=<Your GitHub username> npm run deploy
```

If you are using GitHub pages for hosting, this command is a convenient way to build the website and push to the `gh-pages` branch.

## Curriculum Structure

The book is organized into 6 modules following a 13-week curriculum:
1. Physical AI Foundations
2. ROS 2 - Robotic Nervous System
3. Simulation - Digital Twin
4. NVIDIA Isaac - AI Brain
5. Vision-Language-Action
6. Humanoid Capstone

Each module builds upon the previous to provide a comprehensive understanding of Physical AI and humanoid robotics.
