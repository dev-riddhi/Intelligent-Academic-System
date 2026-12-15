import * as React from "react"
import { Menu as MenuPrimitive } from "@base-ui/react/menu"

import { cn } from "@/lib/utils"
import { ChevronRightIcon, CheckIcon } from "lucide-react"

function DropdownMenu({ ...props }: MenuPrimitive.Root.Props) {
  return <MenuPrimitive.Root data-slot="dropdown-menu" {...props} />
}

function DropdownMenuPortal({ ...props }: MenuPrimitive.Portal.Props) {
  return <MenuPrimitive.Portal data-slot="dropdown-menu-portal" {...props} />
}

function DropdownMenuTrigger({ ...props }: MenuPrimitive.Trigger.Props) {
  return <MenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props} />
}

function DropdownMenuContent({
  align = "start",
  alignOffset = 0,
  side = "bottom",
  sideOffset = 4,
  className,
  style,
  ...props
}: MenuPrimitive.Popup.Props &
  Pick<
    MenuPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset"
  >) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner
        className="isolate outline-none"
        style={{ zIndex: 50 }}
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
      >
        <MenuPrimitive.Popup
          data-slot="dropdown-menu-content"
          style={{
            minWidth: '180px',
            maxHeight: 'var(--available-height)',
            width: 'var(--anchor-width)',
            display: 'flex',
            flexDirection: 'column',
            gap: '2px',
            padding: '4px',
            overflowX: 'hidden',
            overflowY: 'auto',
            boxSizing: 'border-box',
            zIndex: 50,
            ...style,
          }}
          className={cn(
            "academic-surface-elevated origin-(--transform-origin) rounded-md border border-zinc-200 dark:border-white/15 bg-white dark:bg-[#121212] font-sans text-zinc-900 dark:text-zinc-100 shadow-lg duration-100 outline-none data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
            className
          )}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

function DropdownMenuGroup({ ...props }: MenuPrimitive.Group.Props) {
  return <MenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />
}

function DropdownMenuLabel({
  className,
  style,
  inset,
  ...props
}: MenuPrimitive.GroupLabel.Props & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.GroupLabel
      data-slot="dropdown-menu-label"
      data-inset={inset}
      style={{
        padding: inset ? '4px 10px 4px 28px' : '4px 10px',
        minWidth: 0,
        boxSizing: 'border-box',
        ...style,
      }}
      className={cn(
        "text-[11px] font-semibold font-sans text-zinc-500 dark:text-zinc-400 select-none truncate",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuItem({
  className,
  style,
  inset,
  variant = "default",
  ...props
}: MenuPrimitive.Item.Props & {
  inset?: boolean
  variant?: "default" | "destructive"
}) {
  return (
    <MenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-inset={inset}
      data-variant={variant}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        width: '100%',
        minHeight: '32px',
        minWidth: 0,
        padding: inset ? '6px 10px 6px 28px' : '6px 10px',
        boxSizing: 'border-box',
        ...style,
      }}
      className={cn(
        "group/dropdown-menu-item relative cursor-pointer rounded text-xs font-medium font-sans text-zinc-800 dark:text-zinc-200 outline-hidden select-none transition-colors focus:bg-zinc-100 focus:text-zinc-950 dark:focus:bg-white/10 dark:focus:text-white data-[variant=destructive]:text-rose-600 dark:data-[variant=destructive]:text-rose-400 data-[variant=destructive]:focus:bg-rose-50 data-[variant=destructive]:focus:text-rose-700 dark:data-[variant=destructive]:focus:bg-rose-950/30 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5 data-[variant=destructive]:*:[svg]:text-rose-600 dark:data-[variant=destructive]:*:[svg]:text-rose-400",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuSub({ ...props }: MenuPrimitive.SubmenuRoot.Props) {
  return <MenuPrimitive.SubmenuRoot data-slot="dropdown-menu-sub" {...props} />
}

function DropdownMenuSubTrigger({
  className,
  style,
  inset,
  children,
  ...props
}: MenuPrimitive.SubmenuTrigger.Props & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.SubmenuTrigger
      data-slot="dropdown-menu-sub-trigger"
      data-inset={inset}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        width: '100%',
        minHeight: '32px',
        minWidth: 0,
        padding: inset ? '6px 10px 6px 28px' : '6px 10px',
        boxSizing: 'border-box',
        ...style,
      }}
      className={cn(
        "cursor-pointer rounded text-xs font-medium font-sans text-zinc-800 dark:text-zinc-200 outline-hidden select-none transition-colors focus:bg-zinc-100 focus:text-zinc-950 dark:focus:bg-white/10 dark:focus:text-white data-popup-open:bg-zinc-100 data-open:bg-zinc-100 dark:data-popup-open:bg-white/10 dark:data-open:bg-white/10 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
        className
      )}
      {...props}
    >
      {children}
      <ChevronRightIcon style={{ width: '13px', height: '13px', marginLeft: 'auto', flexShrink: 0 }} />
    </MenuPrimitive.SubmenuTrigger>
  )
}

function DropdownMenuSubContent({
  align = "start",
  alignOffset = -3,
  side = "right",
  sideOffset = 0,
  className,
  style,
  ...props
}: React.ComponentProps<typeof DropdownMenuContent>) {
  return (
    <DropdownMenuContent
      data-slot="dropdown-menu-sub-content"
      style={{
        width: 'auto',
        minWidth: '160px',
        display: 'flex',
        flexDirection: 'column',
        gap: '2px',
        padding: '4px',
        boxSizing: 'border-box',
        ...style,
      }}
      className={cn("academic-surface-elevated rounded-md border border-zinc-200 dark:border-white/15 bg-white dark:bg-[#121212] font-sans text-zinc-900 dark:text-zinc-100 shadow-lg duration-100 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95", className)}
      align={align}
      alignOffset={alignOffset}
      side={side}
      sideOffset={sideOffset}
      {...props}
    />
  )
}

function DropdownMenuCheckboxItem({
  className,
  style,
  children,
  checked,
  inset,
  ...props
}: MenuPrimitive.CheckboxItem.Props & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      data-inset={inset}
      style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        width: '100%',
        minHeight: '32px',
        minWidth: 0,
        padding: inset ? '6px 28px 6px 28px' : '6px 28px 6px 10px',
        boxSizing: 'border-box',
        ...style,
      }}
      className={cn(
        "cursor-pointer rounded text-xs font-medium font-sans text-zinc-800 dark:text-zinc-200 outline-hidden select-none transition-colors focus:bg-zinc-100 focus:text-zinc-950 dark:focus:bg-white/10 dark:focus:text-white data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
        className
      )}
      checked={checked}
      {...props}
    >
      <span
        style={{
          position: 'absolute',
          right: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
          flexShrink: 0,
        }}
        data-slot="dropdown-menu-checkbox-item-indicator"
      >
        <MenuPrimitive.CheckboxItemIndicator>
          <CheckIcon style={{ width: '13px', height: '13px', flexShrink: 0 }} />
        </MenuPrimitive.CheckboxItemIndicator>
      </span>
      {children}
    </MenuPrimitive.CheckboxItem>
  )
}

function DropdownMenuRadioGroup({ ...props }: MenuPrimitive.RadioGroup.Props) {
  return (
    <MenuPrimitive.RadioGroup
      data-slot="dropdown-menu-radio-group"
      {...props}
    />
  )
}

function DropdownMenuRadioItem({
  className,
  style,
  children,
  inset,
  ...props
}: MenuPrimitive.RadioItem.Props & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      data-inset={inset}
      style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        width: '100%',
        minHeight: '32px',
        minWidth: 0,
        padding: inset ? '6px 28px 6px 28px' : '6px 28px 6px 10px',
        boxSizing: 'border-box',
        ...style,
      }}
      className={cn(
        "cursor-pointer rounded text-xs font-medium font-sans text-zinc-800 dark:text-zinc-200 outline-hidden select-none transition-colors focus:bg-zinc-100 focus:text-zinc-950 dark:focus:bg-white/10 dark:focus:text-white data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
        className
      )}
      {...props}
    >
      <span
        style={{
          position: 'absolute',
          right: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
          flexShrink: 0,
        }}
        data-slot="dropdown-menu-radio-item-indicator"
      >
        <MenuPrimitive.RadioItemIndicator>
          <CheckIcon style={{ width: '13px', height: '13px', flexShrink: 0 }} />
        </MenuPrimitive.RadioItemIndicator>
      </span>
      {children}
    </MenuPrimitive.RadioItem>
  )
}

function DropdownMenuSeparator({
  className,
  style,
  ...props
}: MenuPrimitive.Separator.Props) {
  return (
    <MenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      style={{
        width: '100%',
        height: '1px',
        margin: '2px 0',
        boxSizing: 'border-box',
        ...style,
      }}
      className={cn("bg-zinc-200 dark:bg-white/10", className)}
      {...props}
    />
  )
}

function DropdownMenuShortcut({
  className,
  style,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      style={{
        marginLeft: 'auto',
        flexShrink: 0,
        ...style,
      }}
      className={cn(
        "font-mono text-[10px] tracking-widest text-zinc-400 dark:text-zinc-500",
        className
      )}
      {...props}
    />
  )
}

export {
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
}
