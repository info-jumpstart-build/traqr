# Traqr Requirements

High-level use cases for Traqr, a Jira-style issue tracker. This doc drives the data
model in `traqr.csv` — each section below maps to a set of tables added or extended
for that capability.

## 1. Teams, membership & roles

- A team has a name and description, and owns a set of projects.
- A member belongs to exactly one team, with a first/last name and email.
- A member has a role (Admin, Member, Viewer) that governs what they can do within
  their team — e.g., who can edit workflow/lookup data vs. just work tasks.

## 2. Projects

- A project belongs to a team, has a name, description, status, and optional
  start/target dates.
- A project can be broken into **components** (e.g., "API", "UI", "Database") each
  with an optional default assignee, so incoming work can be auto-routed.
- A project can define **versions** (fix versions/releases) with a release date and
  released flag, so work can be tied to a specific release.

## 3. Epics & work breakdown

- An epic groups related tasks under a larger deliverable within a project — it has
  a name, description, status, color, and target dates.
- A task can optionally belong to an epic.
- A task can optionally have a **parent task**, so work can be broken into subtasks
  without introducing a new issue type.

## 4. Sprints & boards

- A project can run sprints — named, dated iterations with a goal and status
  (Future/Active/Closed).
- A task can optionally be assigned to a sprint for iteration planning.
- A project can have one or more boards (Scrum or Kanban type) as saved views over
  its work.

## 5. Task tracking

- A task belongs to a project, has a title, description, status, priority, optional
  assignee, due date, and hour estimate (all pre-existing).
- A task can optionally reference a component and a fix version.
- A task can carry one or more **labels** for free-form tagging/filtering.
- A task can be **linked** to other tasks with a typed relationship (e.g., Blocks,
  Is Blocked By, Relates To, Duplicates), enabling dependency tracking across tasks.
- A member can **watch** a task to follow its updates without being the assignee.

## 6. Collaboration

- Members can leave **comments** on a task, each attributed to an author.
- Members can attach **files** to a task (name, URL, uploader, size) for supporting
  material like screenshots or specs.

## 7. Time tracking

- Members can log actual time spent against a task via **worklog** entries (date,
  hours, description), so estimate-vs-actual can be tracked, not just the estimate.

## Out of scope (for now)

- **Custom fields.** Jira lets admins add arbitrary fields per project/issue type at
  runtime. Traqr's schema is generated from `traqr.csv`, so new fields are a schema
  change (new CSV rows), not a runtime configuration option.
- **Configurable workflow engine.** Status is still a simple enum FK on `task` /
  `epic` / `project` / `sprint`; there's no transition graph, validators, or
  post-functions like Jira workflows. Status history is available via `IS_AUDITED=1`
  row-versioning, but not as named transitions.
- **Fine-grained permission schemes.** `role` gives each member one role within
  their team; there's no per-project permission scheme or issue-level security.
- **Cross-project issue linking / multi-team membership.** A member still belongs
  to one team, and task links (`task_link`) only connect tasks within the same
  schema, not across separately-scoped installations.

## Data model summary

New/changed tables (see `traqr.csv` for full column definitions):

| Area | Tables |
|---|---|
| Roles | `role` (+ `member.role_id`) |
| Components/Versions | `component`, `version` |
| Epics | `epic_status`, `epic` (+ `task.epic_id`) |
| Sprints/Boards | `sprint_status`, `sprint` (+ `task.sprint_id`), `board_type`, `board` |
| Subtasks | `task.parent_task_id` (self-referencing) |
| Labels | `label`, `task_label` |
| Issue links | `link_type`, `task_link` |
| Watchers | `task_watcher` |
| Comments | `comment` |
| Attachments | `attachment` |
| Time tracking | `worklog` |
