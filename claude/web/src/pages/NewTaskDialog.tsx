import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useData, useStore } from "../data/store";
import { memberName } from "../data/selectors";
import { PriorityId, TaskStatusId, type Task } from "../data/types";
import { Button, Field, Modal, Select, TextArea, TextInput } from "../ui/primitives";

export function NewTaskDialog({
  open,
  onClose,
  defaults = {},
}: {
  open: boolean;
  onClose: () => void;
  defaults?: Partial<Task>;
}) {
  const data = useData();
  const { upsert } = useStore();
  const navigate = useNavigate();

  const [form, setForm] = useState<Partial<Task>>(defaults);
  const [openAfter, setOpenAfter] = useState(false);

  // Re-seed each time the dialog opens so "add to In Progress" lands in the
  // right column rather than reusing the previous open's values.
  useEffect(() => {
    if (open) {
      setForm({
        status_id: TaskStatusId.ToDo,
        priority_id: PriorityId.Medium,
        ...defaults,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const projectId = form.project_id ?? data.project[0]?.id;
  const canSave = Boolean(form.title?.trim()) && projectId != null;

  function save() {
    if (!canSave) return;
    const created = upsert("task", {
      project_id: projectId,
      title: form.title!.trim(),
      description: form.description ?? null,
      status_id: form.status_id ?? TaskStatusId.ToDo,
      priority_id: form.priority_id ?? PriorityId.Medium,
      assigned_to: form.assigned_to ?? null,
      epic_id: form.epic_id ?? null,
      sprint_id: form.sprint_id ?? null,
      component_id: form.component_id ?? null,
      fix_version_id: form.fix_version_id ?? null,
      parent_task_id: form.parent_task_id ?? null,
      due_date: form.due_date ?? null,
      estimate_hours: form.estimate_hours ?? null,
    });
    onClose();
    if (openAfter) navigate(`/task/${created.id}`);
  }

  const num = (v: string) => (v === "" ? null : Number(v));

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Create issue"
      width="max-w-xl"
      footer={
        <>
          <label className="mr-auto flex cursor-pointer items-center gap-1.5 text-xs text-ink-muted">
            <input
              type="checkbox"
              checked={openAfter}
              onChange={(e) => setOpenAfter(e.target.checked)}
              className="accent-[rgb(var(--accent))]"
            />
            Open after creating
          </label>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={save} disabled={!canSave}>
            Create
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <Field label="Project">
          <Select
            value={projectId ?? ""}
            onChange={(e) => setForm({ ...form, project_id: Number(e.target.value) })}
          >
            {data.project.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Title">
          <TextInput
            autoFocus
            value={form.title ?? ""}
            placeholder="What needs to be done?"
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === "Enter" && canSave) save();
            }}
          />
        </Field>

        <Field label="Description">
          <TextArea
            rows={3}
            value={form.description ?? ""}
            placeholder="Add more detail…"
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Status">
            <Select
              value={form.status_id ?? TaskStatusId.ToDo}
              onChange={(e) => setForm({ ...form, status_id: Number(e.target.value) })}
            >
              {data.task_status.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Priority">
            <Select
              value={form.priority_id ?? PriorityId.Medium}
              onChange={(e) => setForm({ ...form, priority_id: Number(e.target.value) })}
            >
              {data.priority.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Assignee">
            <Select
              value={form.assigned_to ?? ""}
              onChange={(e) => setForm({ ...form, assigned_to: num(e.target.value) })}
            >
              <option value="">Unassigned</option>
              {data.member.map((m) => (
                <option key={m.id} value={m.id}>
                  {memberName(m)}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Epic">
            <Select
              value={form.epic_id ?? ""}
              onChange={(e) => setForm({ ...form, epic_id: num(e.target.value) })}
            >
              <option value="">None</option>
              {data.epic
                .filter((e) => e.project_id === projectId)
                .map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name}
                  </option>
                ))}
            </Select>
          </Field>

          <Field label="Sprint">
            <Select
              value={form.sprint_id ?? ""}
              onChange={(e) => setForm({ ...form, sprint_id: num(e.target.value) })}
            >
              <option value="">Backlog</option>
              {data.sprint
                .filter((s) => s.project_id === projectId)
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
            </Select>
          </Field>

          <Field label="Estimate (hours)">
            <TextInput
              type="number"
              min={0}
              step={0.5}
              value={form.estimate_hours ?? ""}
              onChange={(e) => setForm({ ...form, estimate_hours: num(e.target.value) })}
            />
          </Field>
        </div>
      </div>
    </Modal>
  );
}
