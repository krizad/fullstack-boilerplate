---
name: shadcn-add
description: Add or edit shadcn/ui components in apps/web — use when the user wants a new UI component (button, card, dialog...) or asks to change the web UI. Triggers: shadcn, component, ui, button, card, dialog, tailwind, style.
---

# shadcn-add

## Steps

1. From `apps/web`: `pnpm dlx shadcn@latest add <component>` (e.g. `button card dialog`).
2. Import from `@/components/ui/<name>`.
3. Gate: `pnpm --filter web typecheck` green.

## Rules

- Preset is **Base UI** (`base-nova`, neutral). Don't switch to radix/aria without asking.
- Components live in `src/components/ui/`; `components.json` owns aliases — don't hand-edit.
- Buttons rendered as links: use `buttonVariants` on an `<a>` (`buttonVariants({ variant, size })`), not `asChild` — not supported here.
- Tailwind v4: no `tailwind.config` — theme tokens live in `src/app/globals.css`.
