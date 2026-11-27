# Frontend Layout Stability & Geometry Architecture Standard

This standard governs all React and Tailwind CSS UI implementation in this project. It is an enforceable rule set designed to prevent layout shifts, alignment bugs, text truncation failures, and container blowouts across desktop and mobile screens.

---

## 1. Fundamental Rule: Geometry vs. Visual Separation

Maintain a strict, non-negotiable separation between **element geometry** and **visual styling**:

### React Inline Styles MUST control Critical Geometry:
- **Dimensions**: `width`, `height`, `minWidth`, `maxWidth`, `minHeight`, `maxHeight`.
- **Layout Modes**: `display: 'flex'`, `display: 'grid'`, `display: 'inline-flex'`.
- **Flex & Grid Mechanics**: `gridTemplateColumns`, `flexDirection`, `justifyContent`, `alignItems`, `flexWrap`.
- **Spatial Distribution**: `gap`, `rowGap`, `columnGap`.
- **Proportional Padding**: `padding`, `paddingLeft`, `paddingRight`, `paddingTop`, `paddingBottom`.
- **Box Model Boundary**: Always enforce `boxSizing: 'border-box'` on containers, flexible wrappers, and structural cards.
- **Flex Child Isolation**: Always enforce `minWidth: 0` on flex/grid children containing text or dynamic content.

### Tailwind CSS MUST control Visual Styling:
- **Color & Backgrounds**: `bg-white`, `dark:bg-zinc-950`, `bg-zinc-50 dark:bg-white/5`.
- **Typography**: `font-sans`, `font-mono`, `text-xs`, `text-sm`, `font-semibold`, `tracking-tight`.
- **Borders & Radii**: `border border-zinc-200 dark:border-white/10`, `rounded-md`, `rounded-xl`.
- **Shadows & Elevation**: `shadow-xs`, `shadow-lg`, `backdrop-blur-md`.
- **Transitions & Interactive States**: `transition-colors`, `hover:bg-zinc-100 dark:hover:bg-white/10`, `cursor-pointer`.

---

## 2. Parent-Controlled Layouts & Spatial Distribution

1. **Explicit Parent Control**: Spatial distribution MUST be governed by parent containers via `display: 'grid'` or `display: 'flex'` paired with an explicit `gap`.
2. **Prohibited Sizing Practices**:
   - NEVER use `space-y-*` or `space-x-*` utilities on dynamically rendered or conditionally filtered lists (they break when elements unmount or hide).
   - NEVER use arbitrary negative margins (`-mt-*`) or haphazard individual sibling margins to achieve spacing.
3. **Responsive Grid Specification**:
   - Multi-card dashboards MUST use auto-fitting grids with explicit minimum cell dimensions:
     ```tsx
     // Correct
     style={{
       width: '100%',
       minWidth: 0,
       display: 'grid',
       gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
       gap: '12px',
       boxSizing: 'border-box',
     }}
     ```
4. **Split & Sidebar Canvas Breakpoints**:
   - Asymmetric split layouts (e.g. main content + 340px side ledger) MUST break down responsively on narrower screens to prevent horizontal overflow:
     ```tsx
     // Correct
     className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_340px]"
     style={{ width: '100%', minWidth: 0, gap: '20px', boxSizing: 'border-box' }}
     ```

---

## 3. Proportional Padding Rule ("Padding Based on Element Width")

Element padding MUST scale proportionally with the element's width to preserve balanced optical weight:

| Element Tier | Width Boundary | Recommended Geometry | Typical Components |
| :--- | :--- | :--- | :--- |
| **Micro** | `< 60px` | `padding: '2px 8px'`, `height: '22px' - '28px'` | Status badges, category pills, icon buttons |
| **Compact** | `60px - 180px` | `padding: '6px 12px'`, `height: '32px' - '36px'` | Dropdown selects, action buttons, filter chips |
| **Medium** | `180px - 380px` | `padding: '8px 14px'`, `height: '36px' - '42px'` | Search inputs, modal text fields, user avatar bars |
| **Large** | `380px - 700px` | `padding: '16px 20px'` | Sub-panels, dialog forms, table toolbars |
| **Canvas Container** | `> 700px` | `padding: '20px 24px'`, `maxWidth: '1600px'` | Primary cards, table surfaces, section wrappers |

---

## 4. Text Truncation & Flex Overflow Defenses

Dynamic text (emails, department names, titles, codes) frequently causes container blowout when length is unconstrained.

### The Mandatory 3-Point Truncation Pattern:
1. The **immediate parent** of the text MUST have `minWidth: 0` and `overflow: 'hidden'`.
2. The **text element** MUST have `className="truncate"` (or `overflow: 'hidden'`, `textOverflow: 'ellipsis'`, `whiteSpace: 'nowrap'`).
3. Sibling elements (avatars, icons, badges) MUST have `flexShrink: 0`.

```tsx
// Correct
<div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
  <Avatar style={{ width: '32px', height: '32px', flexShrink: 0 }} />
  <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, flex: 1 }}>
    <span className="font-semibold text-xs text-zinc-900 truncate">{name}</span>
    <span className="text-[11px] font-mono text-zinc-500 truncate">{email}</span>
  </div>
</div>
```

---

## 5. Table Geometry & Column Alignment Locking

Data tables must maintain identical vertical column axes between header and all body rows:

1. **Explicit Column Dimensions**: Every `TableHead` and `TableCell` MUST declare an explicit width, minWidth, or flex ratio inline.
2. **Fixed Action Columns**: Terminal actions (buttons, dropdown triggers) MUST have a fixed width (e.g. `width: '90px'`) and `align="right"`.
3. **Safe Object Defense**: NEVER render relation objects directly in JSX (`<span>{u.department}</span>`). Always resolve strings explicitly:
   ```ts
   const departmentName = typeof u.department === 'object' && u.department !== null
     ? u.department.name || 'Academic Division'
     : typeof u.department === 'string' && u.department
     ? u.department
     : 'Academic Division';
   ```
4. **Table Shell Structure**:
   ```tsx
   <TableContainer>
     <Table minWidth="750px">
       <TableHeader>
         <TableRow isHeader>
           <TableHead style={{ width: '260px', padding: '12px 16px' }}>Member Profile</TableHead>
           <TableHead style={{ width: '140px', padding: '12px 12px' }}>Role</TableHead>
           <TableHead style={{ minWidth: '200px', padding: '12px 12px' }}>Division</TableHead>
           <TableHead align="right" style={{ width: '90px', padding: '12px 16px' }}>Actions</TableHead>
         </TableRow>
       </TableHeader>
       <TableBody>
         {/* Rows with matching padding and alignments */}
       </TableBody>
     </Table>
   </TableContainer>
   ```

---

## 6. Verification Checklist Before Code Completion

- [ ] Does every container have explicit `width: '100%'`, `boxSizing: 'border-box'`, and `minWidth: 0` where needed?
- [ ] Are all dimensions, displays, flex/grid structures, and gaps written as **React inline styles**?
- [ ] Are colors, borders, typography, and states handled purely via **Tailwind CSS classes**?
- [ ] Are flex text containers protected with `minWidth: 0` and avatars/icons protected with `flexShrink: 0`?
- [ ] Has all dynamic data rendering been verified to avoid passing raw objects as React children?
- [ ] Does padding follow the Proportional Padding Rule according to element tier width?
