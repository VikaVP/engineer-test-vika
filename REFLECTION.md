# Reflection

> **Required.** Fill in all sections before submitting. A blank or incomplete REFLECTION.md will significantly affect your evaluation.

---

## 1. Architectural Decisions

Describe **3 architectural decisions** you made. For each, explain:

- What the decision was
- What alternatives you considered
- The trade-off you accepted
- What you would change with more time

**Decision 1: Using React Query for data fetching and mutations**

_Context: The app requires fetching, filtering, pagination, and mutating recipes (create/update/delete) with consistent UI updates.

_Options considered: Native fetch + useEffect + local state, React Query (TanStack Query)

_Decision and trade-offs: React Query is chosen because it provides built-in caching, background refetching, mutation handling, and cache invalidation, which simplifies managing server state.

_With more time I'd: Implement optimistic updates for delete/edit, add error/success toast

---

**Decision 2: Using Zod for schema validation**

_Context: The app requires consistent validation for recipe creation and updates, both on the client and server.

_Options considered: Mongoose schema validation only, Zod (schema-first validation)

_Decision and trade-offs: Zod is chosen to define a single source of truth for data shape and validation, which can be reused across frontend and backend.

_With more time I'd: mprove error mapping for better UX feedback

---

**Decision 3: Using Mongoose with Next.js API routes**

_Context:The backend needed a quick way to persist recipes with minimal setup.

_Options considered: Raw MongoDB driver, Mongoose ODM

_Decision and trade-offs: Mongoose is chosen because it provides schema modeling, validation, and easy CRUD operations with minimal setup.

_With more time I'd: Add indexing and query optimization

---

## 2. Bugs Found in the Scaffold

If you noticed any issues in the existing scaffold code (before building your own feature), describe them here:

- **File and line**: Recipe form (ingredients list rendering)
- **Description**: Inputs lost focus when typing due to unstable React keys (key depended on changing values like name)
- **Fix applied**: Replaced dynamic keys with stable identifiers (index / id)

- **File and line**: Mongoose model initialization
- **Description**: Runtime error Cannot read properties of undefined (reading 'Recipe') due to unsafe access of mongoose.models
- **Fix applied**: Used optional chaining and HMR-safe pattern:
mongoose.models?.Recipe || mongoose.model(...)
_(Leave this section blank if you found no issues.)_

---

## 3. AI Tool Usage

Disclose every AI tool you used. Be specific.

| Tool                | Task(s)                                                                       | Representative prompt                                              | What you kept                                                           | What you changed or rejected                                                   |
| ------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------ | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Claude (via Cursor) | Generate initial UI structure and functions; refactor into modular components | “generate a recipe CRUD UI with React, MUI, and modular structure” | Base component structure, initial CRUD flow, separation into components | Refactored state management, improved typing, simplified over-engineered parts |
| Claude (via Cursor) | Code refactoring and modularization                                           | “split this into reusable components and clean structure”          | Component breakdown (List, Form, Dialog separation)                     | Adjusted prop flow and removed unnecessary abstractions                        |
| ChatGPT             | Debugging Mongoose typing issues                                              | “why Schema not assignable to Model type?”                         | General fix direction                                                   | Adjusted types to match project structure                                      |
| ChatGPT             | UI improvements (MUI layout, delete UX)                                       | “make UI more fancy and modern”                                    | Layout ideas, spacing, UX patterns                                      | Simplified styling to fit project scope                                        |
| ChatGPT             | React bug debugging                                                           | “input loses focus after typing”                                   | Root cause (unstable keys)                                              | Implemented own stable key approach                                            |


_Why this matters: we're evaluating your judgment in working with AI tools, not whether you used them._

---

## 4. What I'd Improve Given More Time

List improvements you would make if you had additional time, in priority order:

1. Implement optimistic UI updates (especially for delete and edit)
2. Add better UX feedback (snackbar, success states, undo delete)
3. Improve architecture by separating API, service, and data layers

---

## 5. Ambiguities I Encountered and How I Resolved Them

The spec was intentionally underspecified in a few places. For each ambiguity you encountered:

- **What was unclear**: Whether validation should be handled only in backend or shared
- **Decision I made**: Use Zod for shared validation (frontend + backend)
- **Reasoning**: Reduces duplication and ensures consistency

- **What was unclear**: Whether delete should be hard delete or soft delete
- **Decision I made**: Implement hard delete
- **Reasoning**: Simpler for scope and aligns with CRUD expectations

_(If you didn't encounter any ambiguities, revisit the spec — they are there.)_

---

## 6. Changes I Made to Scaffold Config

If you modified `tsconfig.json`, ESLint config, `next.config.ts`, `package.json` (adding/removing dependencies), or any other scaffold infrastructure file, document it here:

- **File changed**: package.json
- **What changed**: Added/Updated:
@tanstack/react-query
zod
mongoose
@mui/material
@mui/icons-material
- **Reason**: 
Add mui icons-material for icon and upgrade some dependencies

_(Leave blank if you made no changes to scaffold config files.)_
