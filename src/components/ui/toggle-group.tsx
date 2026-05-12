import * as React from "react"
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button-variants"

function ToggleGroup({
  className,
  variant = "outline",
  size = "sm",
  children,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Root> & {
  variant?: React.ComponentProps<typeof ToggleGroupItem>["variant"]
  size?: React.ComponentProps<typeof ToggleGroupItem>["size"]
}) {
  return (
    <ToggleGroupPrimitive.Root
      className={cn("flex flex-wrap items-center gap-2", className)}
      data-slot="toggle-group"
      {...props}
    >
      <ToggleGroupContext.Provider value={{ variant, size }}>
        {children}
      </ToggleGroupContext.Provider>
    </ToggleGroupPrimitive.Root>
  )
}

type ToggleGroupContextProps = {
  variant?: React.ComponentProps<typeof ToggleGroupItem>["variant"]
  size?: React.ComponentProps<typeof ToggleGroupItem>["size"]
}

const ToggleGroupContext = React.createContext<ToggleGroupContextProps>({
  variant: "outline",
  size: "sm",
})

function ToggleGroupItem({
  className,
  children,
  variant,
  size,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Item> & {
  variant?: "default" | "outline" | "secondary" | "ghost" | "destructive" | "link"
  size?: "default" | "xs" | "sm" | "lg" | "icon" | "icon-xs" | "icon-sm" | "icon-lg"
}) {
  const context = React.useContext(ToggleGroupContext)

  return (
    <ToggleGroupPrimitive.Item
      className={cn(
        buttonVariants({
          variant: variant ?? context.variant ?? "outline",
          size: size ?? context.size ?? "sm",
          className:
            "data-[state=on]:bg-primary data-[state=on]:text-primary-foreground data-[state=on]:border-primary"
        }),
        className
      )}
      data-slot="toggle-group-item"
      {...props}
    >
      {children}
    </ToggleGroupPrimitive.Item>
  )
}

export { ToggleGroup, ToggleGroupItem }
