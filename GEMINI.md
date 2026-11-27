# Workspace Instructions & Rules

## Frontend UI Development Mandate

Whenever creating, modifying, refactoring, or reviewing any user interface (UI) code, React components, pages, forms, modals, tables, dialogs, cards, or styling in this repository, you **MUST ALWAYS** activate and strictly adhere to the `layout-helper` skill (`.agents/skills/layout-helper/SKILL.md` / `layout_helper.md`).

### Key Mandates:
1. **Geometry vs. Visual Separation**:
   - **React inline styles** MUST govern all geometry: dimensions (`width`, `height`, `minWidth`, `maxWidth`), displays (`flex`, `grid`), direction, alignment, `gap`, and proportional `padding`.
   - Always enforce `boxSizing: 'border-box'` on containers, and `minWidth: 0` on flex/grid children containing text.
   - **Tailwind CSS classes** MUST govern visual appearance: colors, typography, borders, radii, shadows, and interactive states.
2. **Parent-Controlled Layouts**:
   - Never use `space-y-*` / `space-x-*` on dynamic lists.
   - Never use negative margins (`-mt-*`) or arbitrary sibling margins. Use parent `gap`.
3. **Proportional Padding**:
   - Padding must strictly scale with element width (Micro: `2px 8px`, Compact: `6px 12px`, Medium: `8px 14px`, Large: `16px 20px`, Canvas: `20px 24px`).
4. **Text Truncation Defense**:
   - Immediate parent: `minWidth: 0`, text element: `truncate`, icons/avatars: `flexShrink: 0`.
5. **Data Table Locking**:
   - Exact explicit column widths/minWidths on both `TableHead` and `TableCell`.
   - Never render raw relations/objects in JSX.
6. **No Native Dialogs**:
   - Never use browser-default `alert()`, `confirm()`, or `prompt()`. Always use the institutional dialog system via `useDialog()`.
