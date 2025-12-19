# Quickstart Guide: Physical AI & Humanoid Robotics Book

## Prerequisites

- Node.js (version 18.0 or higher)
- npm or yarn package manager
- Git (optional, for version control)
- Text editor or IDE

## Setup Instructions

### 1. Initialize the Docusaurus Project

Run the following command to create the book project:

```bash
npx create-docusaurus@latest ai-book classic
```

### 2. Navigate to the Project Directory

```bash
cd ai-book
```

### 3. Install Additional Dependencies (if needed)

The classic template includes most necessary dependencies, but you may want to add these for enhanced functionality:

```bash
npm install --save remark-math@5 rehype-katex@6
```

### 4. Project Structure Setup

After initialization, set up the module-based structure:

```bash
mkdir -p docs/{intro,module-01-physical-ai-foundations,module-02-ros2-robotic-nervous-system,module-03-simulation-digital-twin,module-04-nvidia-isaac-ai-brain,module-05-vision-language-action,module-06-humanoid-capstone,references}
```

### 5. Create Initial Content Files

Create index files for each module:

```bash
touch docs/intro/index.md
touch docs/module-01-physical-ai-foundations/index.md
touch docs/module-02-ros2-robotic-nervous-system/index.md
touch docs/module-03-simulation-digital-twin/index.md
touch docs/module-04-nvidia-isaac-ai-brain/index.md
touch docs/module-05-vision-language-action/index.md
touch docs/module-06-humanoid-capstone/index.md
touch docs/references/verified-sources.md
```

### 6. Configure Docusaurus

Update `docusaurus.config.js` to include proper sidebar configuration:

```javascript
export default {
  // ... other config
  presets: [
    [
      '@docusaurus/preset-classic',
      {
        docs: {
          sidebarPath: './sidebars.js',
          // ... other options
        },
        blog: false, // Disable blog if not needed
        theme: {
          customCss: './src/css/custom.css',
        },
      },
    ],
  ],
  // ... rest of config
};
```

### 7. Configure Sidebars

Create or update `sidebars.js` with the module structure:

```javascript
export default {
  docs: [
    {
      type: 'category',
      label: 'Introduction',
      items: ['intro/index'],
    },
    {
      type: 'category',
      label: 'Module 1: Physical AI Foundations',
      collapsed: false,
      items: [
        'module-01-physical-ai-foundations/index',
        'module-01-physical-ai-foundations/embodied-intelligence',
        'module-01-physical-ai-foundations/sensors-and-actuators',
      ],
    },
    {
      type: 'category',
      label: 'Module 2: ROS 2 - Robotic Nervous System',
      items: [
        'module-02-ros2-robotic-nervous-system/index',
        'module-02-ros2-robotic-nervous-system/ros2-architecture',
        'module-02-ros2-robotic-nervous-system/nodes-topics-services',
        'module-02-ros2-robotic-nervous-system/urdf-humanoids',
      ],
    },
    {
      type: 'category',
      label: 'Module 3: Simulation - Digital Twin',
      items: [
        'module-03-simulation-digital-twin/index',
        'module-03-simulation-digital-twin/gazebo-basics',
        'module-03-simulation-digital-twin/physics-and-sensors',
        'module-03-simulation-digital-twin/unity-visualization',
      ],
    },
    {
      type: 'category',
      label: 'Module 4: NVIDIA Isaac - AI Brain',
      items: [
        'module-04-nvidia-isaac-ai-brain/index',
        'module-04-nvidia-isaac-ai-brain/isaac-sim-overview',
        'module-04-nvidia-isaac-ai-brain/isaac-ros-perception',
        'module-04-nvidia-isaac-ai-brain/nav2-and-motion',
      ],
    },
    {
      type: 'category',
      label: 'Module 5: Vision-Language-Action',
      items: [
        'module-05-vision-language-action/index',
        'module-05-vision-language-action/vla-architecture',
        'module-05-vision-language-action/voice-to-action',
        'module-05-vision-language-action/llm-to-ros-actions',
      ],
    },
    {
      type: 'category',
      label: 'Module 6: Humanoid Capstone',
      items: [
        'module-06-humanoid-capstone/index',
        'module-06-humanoid-capstone/humanoid-kinematics',
        'module-06-humanoid-capstone/manipulation-and-grasping',
        'module-06-humanoid-capstone/full-capstone-project',
      ],
    },
    {
      type: 'category',
      label: 'References',
      items: ['references/verified-sources'],
    },
  ],
};
```

## Development Workflow

### Start Development Server

```bash
npm start
```

This command starts a local development server and opens your site in a browser. Most changes are reflected live without restarting the server.

### Build for Production

```bash
npm run build
```

This command generates static content in the `build` directory and can be served using any static hosting service.

### Deploy

```bash
npm run deploy
```

This command builds your site and deploys it to GitHub Pages (if configured).

## Content Creation Guidelines

1. Each module should start with an `index.md` that provides an overview
2. Content should be structured for both human readers and AI agents
3. Use clear headings and deterministic formatting
4. Include code examples and diagrams where appropriate
5. Follow the curriculum sequence and learning outcomes from the specification