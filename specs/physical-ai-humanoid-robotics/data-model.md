# Data Model: Physical AI & Humanoid Robotics Book

## Entity: Book Module
- **Fields**:
  - id: string (e.g., "module-01-physical-ai-foundations")
  - title: string (e.g., "Physical AI Foundations")
  - description: string (module overview)
  - order: integer (1-6, for curriculum sequence)
  - prerequisites: string[] (list of required modules)
  - learningOutcomes: string[] (what students will learn)
  - contentFiles: string[] (list of markdown files in the module)

- **Validation Rules**:
  - id must follow format: "module-{number}-{name}"
  - order must be between 1 and 6
  - title must be non-empty
  - learningOutcomes must contain at least 1 outcome

## Entity: Content Page
- **Fields**:
  - slug: string (URL-friendly identifier)
  - title: string (page title)
  - module: string (parent module id)
  - order: integer (order within module)
  - content: string (markdown content)
  - purpose: enum (concept, setup, lab, capstone, reference)
  - aiReadable: boolean (structured for AI parsing)

- **Validation Rules**:
  - slug must be unique within the book
  - title must be non-empty
  - module must reference an existing module
  - content must be valid markdown

## Entity: Navigation Item
- **Fields**:
  - id: string (unique identifier)
  - label: string (display name)
  - type: enum (category, doc, link)
  - items: NavigationItem[] (for categories)
  - docId: string (for doc type, references Content Page)
  - priority: integer (for ordering)

- **Validation Rules**:
  - id must be unique
  - label must be non-empty
  - type-specific fields must be provided

## Entity: Curriculum Sequence
- **Fields**:
  - modules: string[] (ordered list of module IDs)
  - weeklyBreakdown: object (mapping weeks to modules)
  - capstoneModule: string (final capstone module ID)

- **Validation Rules**:
  - modules must reference existing modules
  - capstoneModule must be one of the modules in the list
  - weeklyBreakdown must account for all 13 weeks

## Entity: Technical Requirement
- **Fields**:
  - id: string (unique identifier)
  - description: string (what is required)
  - tools: string[] (list of required tools)
  - versions: string[] (required versions)
  - platforms: string[] (supported platforms)

- **Validation Rules**:
  - id must be unique
  - description must be non-empty
  - tools must be valid and verified

## State Transitions
- Content Page: draft → review → approved → published
- Module: planned → in-progress → completed → validated
- Book: initial → draft → reviewed → published