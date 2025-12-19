// @ts-check

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

/**
 * Creating a sidebar enables you to:
 - create an ordered group of docs
 - render a sidebar for each doc of that group
 - provide next/previous navigation

 The sidebars can be generated from the filesystem, or explicitly defined here.

 Create as many sidebars as you want.

 @type {import('@docusaurus/plugin-content-docs').SidebarsConfig}
 */
const sidebars = {
  // Define the main documentation sidebar for the Physical AI & Humanoid Robotics book
  docsSidebar: [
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

export default sidebars;
