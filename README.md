# ts-json-schema-form

Auto-generated accessible forms from Zod schemas with inline errors and dirty-state tracking.

Built in TypeScript for React and local-first web applications—lightweight, strictly typed, and verified with Vitest.

## Problem

Hand-writing forms duplicates schema knowledge and produces inconsistent validation. This package derives fields from a Zod object, coerces text inputs by field kind, and submits only validated values.

## Quickstart

1. Install:

```bash
npm install
```

2. Render a form:

```tsx
import { z } from 'zod';
import { JsonSchemaForm } from 'ts-json-schema-form';

const schema = z.object({ name: z.string().min(2), age: z.number().int() });
<JsonSchemaForm schema={schema} onSubmit={(values) => console.log(values)} />
```

3. Run checks:

```bash
npm run lint && npm test && npm run build
```

## Architecture

`zodToFields` unwraps optional/default wrappers and maps string, number, boolean, enum, and array schemas to controls. `coerceValues` converts numeric text and comma-separated tags before `schema.safeParse`. The component tracks touched fields, maps Zod issue paths to inline `role="alert"` messages, and disables submit until dirty.

## Usage

```tsx
<JsonSchemaForm schema={schema} onSubmit={(values) => save(values)} submitLabel="Save" />
```

Exports are `JsonSchemaForm`, `zodToFields`, `coerceValues`, `validateValues`, and `initialValues`.

## License

Apache-2.0. See [LICENSE](LICENSE).
