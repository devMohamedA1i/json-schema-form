import React, { useMemo, useState } from "react";
import type { z } from "zod";
import { initialValues, validateValues, zodToFields } from "./schema.js";

export function JsonSchemaForm({
  schema,
  onSubmit,
  submitLabel = "Submit",
}: {
  schema: z.ZodObject<any>;
  onSubmit: (values: Record<string, unknown>) => void;
  submitLabel?: string;
}) {
  const fields = useMemo(() => zodToFields(schema), [schema]);
  const [values, setValues] = useState<Record<string, unknown>>(() => initialValues(schema));
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const dirty = useMemo(
    () => fields.some((f) => values[f.name] !== initialValues(schema)[f.name]),
    [fields, schema, values],
  );

  function setValue(name: string, value: unknown) {
    setValues((prev) => ({ ...prev, [name]: value }));
    setTouched((prev) => ({ ...prev, [name]: true }));
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const result = validateValues(schema, values);
    setErrors(result.errors);
    if (result.valid) onSubmit(result.values as Record<string, unknown>);
  }

  return (
    <form onSubmit={submit} noValidate>
      {fields.map((field) => (
        <div key={field.name}>
          <label htmlFor={field.name}>
            {field.label}{field.required ? " *" : ""}
          </label>
          {field.kind === "select" ? (
            <select
              id={field.name}
              value={String(values[field.name] ?? "")}
              onChange={(e) => setValue(field.name, e.target.value)}
            >
              <option value="">Select...</option>
              {(field.options ?? []).map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          ) : field.kind === "checkbox" ? (
            <input
              id={field.name}
              type="checkbox"
              checked={Boolean(values[field.name])}
              onChange={(e) => setValue(field.name, e.target.checked)}
            />
          ) : (
            <input
              id={field.name}
              type={field.kind === "number" ? "number" : "text"}
              value={String(values[field.name] ?? "")}
              onChange={(e) => setValue(field.name, e.target.value)}
              aria-invalid={Boolean(touched[field.name] && errors[field.name])}
            />
          )}
          {touched[field.name] && errors[field.name] ? <span role="alert">{errors[field.name]}</span> : null}
        </div>
      ))}
      <button type="submit" disabled={!dirty}>{submitLabel}</button>
    </form>
  );
}
