# Research: Docusaurus Initialization and Configuration for Physical AI & Humanoid Robotics Book

## Decision: Docusaurus Classic Template Initialization
**Rationale**: Based on official Docusaurus documentation, the classic template is the recommended starting point for documentation sites. It includes standard documentation, blog, custom pages, and CSS framework with dark mode support, which aligns with the requirements for the Physical AI & Humanoid Robotics book.

**Verified Command**:
```bash
npx create-docusaurus@latest ai-book classic
```

Alternative command that also works:
```bash
npm init docusaurus@latest ai-book classic
```

## Decision: Project Structure
**Rationale**: The verified Docusaurus project structure follows the classic template pattern with docs, src, static, configuration files, and sidebars. This structure supports the module-based architecture required for the Physical AI curriculum.

**Verified Structure**:
```
ai-book/
├── docs/
│   ├── intro/
│   │   └── index.md
│   ├── module-01-physical-ai-foundations/
│   │   ├── index.md
│   │   ├── embodied-intelligence.md
│   │   └── sensors-and-actuators.md
│   ├── module-02-ros2-robotic-nervous-system/
│   │   ├── index.md
│   │   ├── ros2-architecture.md
│   │   ├── nodes-topics-services.md
│   │   └── urdf-humanoids.md
│   ├── module-03-simulation-digital-twin/
│   │   ├── index.md
│   │   ├── gazebo-basics.md
│   │   ├── physics-and-sensors.md
│   │   └── unity-visualization.md
│   ├── module-04-nvidia-isaac-ai-brain/
│   │   ├── index.md
│   │   ├── isaac-sim-overview.md
│   │   ├── isaac-ros-perception.md
│   │   └── nav2-and-motion.md
│   ├── module-05-vision-language-action/
│   │   ├── index.md
│   │   ├── vla-architecture.md
│   │   ├── voice-to-action.md
│   │   └── llm-to-ros-actions.md
│   ├── module-06-humanoid-capstone/
│   │   ├── index.md
│   │   ├── humanoid-kinematics.md
│   │   ├── manipulation-and-grasping.md
│   │   └── full-capstone-project.md
│   └── references/
│       └── verified-sources.md
├── src/
│   ├── components/
│   ├── css/
│   │   └── custom.css
│   └── pages/
├── static/
│   └── img/
├── docusaurus.config.js
├── sidebars.js
├── package.json
├── README.md
└── yarn.lock (or package-lock.json)
```

## Decision: Configuration Files
**Rationale**: Docusaurus requires specific configuration files to manage site settings, navigation, and styling. These files must be properly configured to support the book's structure.

**Verified Configuration Elements**:

### docusaurus.config.js
- Must include `sidebarPath: './sidebars.js'` in the docs plugin configuration
- Uses `@docusaurus/preset-classic` with docs, blog, pages, and theme configurations
- Supports custom CSS via `theme: { customCss: './src/css/custom.css' }`

### sidebars.js
- Defines navigation structure using category and item patterns
- Supports collapsible categories for each module
- Uses `type: 'category'` and `type: 'doc'` items for navigation

## Decision: Documentation Best Practices
**Rationale**: Following Docusaurus best practices ensures maintainability and proper functionality of the book site.

**Verified Practices**:
- Use `type: 'category'` for module groupings in sidebars
- Each module directory should have an `index.md` file
- Support both `.md` and `.mdx` file extensions
- Use `_category_.json` files for additional category configuration if needed

## Decision: Development Workflow
**Rationale**: Proper development workflow ensures smooth content creation and site maintenance.

**Verified Commands**:
- `npm start` - Start local development server
- `npm run build` - Build static site for production
- `npm run serve` - Serve built site locally for testing

## Alternatives Considered
- **Docusaurus 2 vs 3**: Both versions support the classic template, but latest version (3.x) is recommended for new projects
- **Custom template vs Classic**: Classic template was chosen as it provides all necessary features without requiring custom development
- **TypeScript vs JavaScript**: Standard JavaScript configuration was chosen for broader compatibility, though TypeScript option is available