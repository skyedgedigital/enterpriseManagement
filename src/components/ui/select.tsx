"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { CheckIcon, ChevronDownIcon } from "lucide-react"
import { Popover as PopoverPrimitive } from "radix-ui"

import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandList,
  CommandItem,
} from "@/components/ui/command"
import { cn } from "@/lib/utils"

/** Lists longer than this get a search box. Shorter ones are quicker to scan. */
const SEARCH_THRESHOLD = 5

interface SelectContextValue {
  value: string
  open: boolean
  disabled: boolean
  setOpen: (open: boolean) => void
  select: (value: string) => void
  valueNode: HTMLElement | null
  setValueNode: (node: HTMLElement | null) => void
}

const SelectContext = React.createContext<SelectContextValue | null>(null)

/** True while the items are only being read for the label shown in the trigger. */
const LabelOnlyContext = React.createContext(false)

function useSelect(part: string): SelectContextValue {
  const context = React.useContext(SelectContext)
  if (!context) throw new Error(`${part} must be used inside <Select>`)
  return context
}

function textOf(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return node.map(textOf).join("")
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return textOf(node.props.children)
  }
  return ""
}

function countItems(children: React.ReactNode): number {
  let count = 0
  React.Children.forEach(children, (child) => {
    if (!React.isValidElement<{ children?: React.ReactNode }>(child)) return
    count += child.type === SelectItem ? 1 : countItems(child.props.children)
  })
  return count
}

/** Matches when every typed word appears somewhere in the option's text. */
function matchesSearch(
  _value: string,
  search: string,
  keywords: string[] = []
): number {
  const text = keywords.join(" ").toLowerCase()
  const words = search.toLowerCase().split(/\s+/).filter(Boolean)
  return words.every((word) => text.includes(word)) ? 1 : 0
}

interface SelectProps {
  value?: string
  onValueChange?: (value: string) => void
  disabled?: boolean
  children?: React.ReactNode
}

function Select({
  value = "",
  onValueChange,
  disabled = false,
  children,
}: SelectProps) {
  const [open, setOpen] = React.useState(false)
  const [valueNode, setValueNode] = React.useState<HTMLElement | null>(null)

  const context: SelectContextValue = {
    value,
    open,
    disabled,
    setOpen,
    select: (next) => {
      setOpen(false)
      if (next !== value) onValueChange?.(next)
    },
    valueNode,
    setValueNode,
  }

  return (
    <SelectContext.Provider value={context}>
      {/* modal lets the list scroll when the dropdown is inside a dialog or sheet */}
      <PopoverPrimitive.Root open={open} onOpenChange={setOpen} modal>
        {children}
      </PopoverPrimitive.Root>
    </SelectContext.Provider>
  )
}

function SelectValue({
  placeholder,
  className,
  children,
}: {
  placeholder?: React.ReactNode
  className?: string
  /** Shown instead of the selected option's own label. */
  children?: React.ReactNode
}) {
  const { value, setValueNode } = useSelect("SelectValue")
  if (!value || children) {
    return (
      <span data-slot="select-value" className={className}>
        {value ? children : placeholder}
      </span>
    )
  }
  // The selected SelectItem renders its label into this element.
  return (
    <span
      key="value"
      ref={setValueNode}
      data-slot="select-value"
      className={className}
    />
  )
}

function SelectTrigger({
  className,
  size = "default",
  children,
  disabled,
  onKeyDown,
  ...props
}: React.ComponentProps<"button"> & {
  size?: "sm" | "default"
}) {
  const select = useSelect("SelectTrigger")
  return (
    <PopoverPrimitive.Trigger
      type="button"
      role="combobox"
      aria-haspopup="listbox"
      data-slot="select-trigger"
      data-size={size}
      data-placeholder={select.value ? undefined : ""}
      disabled={disabled || select.disabled}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault()
          select.setOpen(true)
        }
      }}
      className={cn(
        "border-input data-[placeholder]:text-muted-foreground [&_svg:not([class*='text-'])]:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:bg-input/30 dark:hover:bg-input/50 flex w-fit items-center justify-between gap-2 rounded-md border bg-transparent px-3 py-2 text-sm whitespace-nowrap shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 data-[size=default]:h-9 data-[size=sm]:h-8 *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-2 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children}
      <ChevronDownIcon className="size-4 opacity-50" />
    </PopoverPrimitive.Trigger>
  )
}

function SelectContent({
  className,
  children,
}: {
  className?: string
  children?: React.ReactNode
}) {
  const { value } = useSelect("SelectContent")
  const [offscreen] = React.useState(() => document.createDocumentFragment())
  const contentRef = React.useRef<HTMLDivElement>(null)
  const searchable = countItems(children) > SEARCH_THRESHOLD

  return (
    <>
      {createPortal(
        <LabelOnlyContext.Provider value={true}>
          {children}
        </LabelOnlyContext.Provider>,
        offscreen
      )}
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          ref={contentRef}
          data-slot="select-content"
          align="start"
          sideOffset={4}
          collisionPadding={8}
          onOpenAutoFocus={(event) => {
            const content = contentRef.current
            const list = content?.querySelector<HTMLElement>(
              '[data-slot="command-list"]'
            )
            const item = list?.querySelector<HTMLElement>(
              '[data-state="checked"]'
            )
            if (list && item) {
              const offset =
                item.getBoundingClientRect().top -
                list.getBoundingClientRect().top
              list.scrollTop += offset - list.clientHeight / 2
            }
            // On touch screens, focusing the search box would open the keyboard
            // over the list. Tapping the box still does.
            if (searchable && !window.matchMedia("(pointer: coarse)").matches) {
              return
            }
            event.preventDefault()
            content
              ?.querySelector<HTMLElement>('[data-slot="command"]')
              ?.focus({ preventScroll: true })
          }}
          className={cn(
            "bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 z-50 w-auto max-w-[min(32rem,calc(100vw-1rem))] min-w-[max(8rem,var(--radix-popover-trigger-width))] origin-(--radix-popover-content-transform-origin) overflow-hidden rounded-md border shadow-md outline-hidden motion-reduce:animate-none",
            className
          )}
        >
          <Command
            filter={matchesSearch}
            defaultValue={value}
            className="max-h-[min(20rem,var(--radix-popover-content-available-height,20rem))] outline-hidden"
          >
            {searchable && (
              <CommandInput placeholder="Search…" aria-label="Search options" />
            )}
            <CommandList className="max-h-none min-h-0 flex-1 p-1">
              <CommandEmpty className="text-muted-foreground px-3">
                {searchable ? "No matches found." : "No options available."}
              </CommandEmpty>
              {children}
            </CommandList>
          </Command>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </>
  )
}

function SelectItem({
  value,
  disabled,
  className,
  children,
}: {
  value: string
  disabled?: boolean
  className?: string
  children?: React.ReactNode
}) {
  const select = useSelect("SelectItem")
  const labelOnly = React.useContext(LabelOnlyContext)
  const selected = select.value === value

  if (labelOnly) {
    return selected && select.valueNode
      ? createPortal(children, select.valueNode)
      : null
  }

  return (
    <CommandItem
      value={value}
      keywords={[textOf(children)]}
      disabled={disabled}
      data-state={selected ? "checked" : "unchecked"}
      onSelect={() => select.select(value)}
      className={cn("pr-8", className)}
    >
      <span className="min-w-0 break-words">{children}</span>
      {selected && (
        <CheckIcon aria-hidden className="absolute right-2 size-4" />
      )}
    </CommandItem>
  )
}

export { Select, SelectContent, SelectItem, SelectTrigger, SelectValue }
