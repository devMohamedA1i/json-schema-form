import { z } from "zod";

export type FieldKind = "text" | "number" | "textarea" | "checkbox" | "select" | "tags";

export interface FieldDescriptor {
  name: string;
  label: string;
  kind: FieldKind;
  required: boolean;
  options?: string[];
  placeholder?: string;
}

type AnyZod = z.ZodTypeAny;

function unwrap(schema: AnyZod): { schema: AnyZod; required: boolean } {
  let current = schema as AnyZod & { _def: any; unwrap?: () => AnyZod };
  let required = true;
  for (let depth = 0; depth < 8; depth += 1) {
    const def = current._def ?? {};
    if (def.typeName === "ZodOptional" || def.typeName === "ZodNullable") {
      required = false;
      current = current.unwrap ? current.unwrap() : def.innerType;
      continue;
    }
    if (def.typeName === "ZodDefault") {
      required = false;
      current = def.innerType;
      continue;
    }
    break;
  }
  return { schema: current, required };
}

function kindFor(schema: AnyZod): { kind: FieldKind; options?: string[] } {
  const def = schema._def ?? {};
  switch (def.typeName) {
    case "ZodString": return { kind: "text" };
    case "ZodNumber": return { kind: "number" };
    case "ZodBoolean": return { kind: "checkbox" };
    case "ZodEnum": return { kind: "select", options: [...def.values] };
    case "ZodNativeEnum": return { kind: "select", options: Object.values(def.values).filter((v) => typeof v === "string") as string[] };
    case "ZodArray": return { kind: "tags" };
    default: return { kind: "textarea" };
  }
}

export function zodToFields(schema: z.ZodObject<any>): FieldDescriptor[] {
  const shape = schema.shape as Record<string, AnyZod>;
  return Object.entries(shape).map(([name, fieldSchema]) => {
    const { schema: inner, required } = unwrap(fieldSchema);
    const { kind, options } = kindFor(inner);
    return {
      name,
      label: name.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/_/g, " "),
      kind,
      required,
      ...(options ? { options } : {}),
    };
  });
}

export function coerceValues(schema: z.ZodObject<any>, raw: Record<string, unknown>) {
  const fields = zodToFields(schema);
  const values: Record<string, unknown> = { ...raw };
  for (const field of fields) {
    const value = raw[field.name];
    if (field.kind === "number" && typeof value === "string") {
      values[field.name] = value === "" ? undefined : Number(value);
    } else if (field.kind === "tags" && typeof value === "string") {
      values[field.name] = value.split(",").map((x) => x.trim()).filter(Boolean);
    } else if (field.kind === "checkbox") {
      values[field.name] = Boolean(value);
    }
  }
  return values;
}

export function validateValues(schema: z.ZodObject<any>, raw: Record<string, unknown>) {
  const parsed = schema.safeParse(coerceValues(schema, raw));
  if (parsed.success) return { valid: true as const, values: parsed.data, errors: {} as Record<string, string> };
  const errors: Record<string, string> = {};
  for (const issue of parsed.error.issues) {
    const key = issue.path.join(".") || "_root";
    errors[key] = issue.message;
  }
  return { valid: false as const, values: raw, errors };
}

export function initialValues(schema: z.ZodObject<any>): Record<string, unknown> {
  const values: Record<string, unknown> = {};
  for (const field of zodToFields(schema)) {
    values[field.name] = field.kind === "checkbox" ? false : field.kind === "number" ? "" : "";
  }
  return values;
}
