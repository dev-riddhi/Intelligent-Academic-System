# Frontend UI Standards & Rules

Whenever working on any frontend code in this directory:

1. **Activate the `layout-helper` skill** (`.agents/skills/layout-helper/SKILL.md` / `layout_helper.md`).
2. **Strict Geometry Separation**:
   - Write dimensions (`width`, `height`, `minWidth`, `maxWidth`), displays (`flex`, `grid`), direction, `gap`, and proportional `padding` using **React inline styles**.
   - Always enforce `boxSizing: 'border-box'` on containers, and `minWidth: 0` on flex/grid children containing dynamic text.
   - Use **Tailwind CSS classes** strictly for colors, background, typography, borders, radii, shadows, and interactive hover/focus states.
3. **Parent-Controlled Layout**:
   - Use parent `gap`. Do not use `space-y-*` or negative margins on dynamic elements.
4. **Proportional Padding**:
   - Micro (<60px): `padding: '2px 8px'`
   - Compact (60-180px): `padding: '6px 12px'`
   - Medium (180-380px): `padding: '8px 14px'`
   - Large (380-700px): `padding: '16px 20px'`
   - Canvas (>700px): `padding: '20px 24px'`
5. **Text Truncation**:
   - Parent has `minWidth: 0`, text element has `truncate`, sibling badges/avatars have `flexShrink: 0`.
6. **No Browser Dialogs**:
   - Always use `useDialog()` (`confirm`, `alert`, `prompt`). Never call `window.alert`, `window.confirm`, or `window.prompt`.
