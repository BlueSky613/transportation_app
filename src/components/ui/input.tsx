import * as React from "react"

import { cn } from "@/lib/utils"

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-10 w-full rounded-md bg-background/50 backdrop-blur-sm px-4 py-2 text-base",
          "border border-primary/20 futuristic-border",
          "transition-all duration-300",
          "placeholder:text-muted-foreground/50",
          "focus:outline-none focus:ring-1 focus:ring-primary/50 focus:border-primary/50",
          "hover:border-primary/30 hover:bg-background/70",
          "disabled:cursor-not-allowed disabled:opacity-50",
          "md:text-sm",
          "file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
