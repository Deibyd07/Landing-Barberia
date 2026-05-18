import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-pill font-semibold text-sm tracking-wide transition-all duration-500 cursor-pointer border-none disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary:
          'bg-gradient-to-r from-nc-accent via-nc-accent-lt to-nc-accent text-nc-bg bg-[length:200%_auto] hover:bg-right hover:-translate-y-1 shadow-glow',
        outline:
          'border border-nc-accent/40 text-nc-accent bg-nc-accent/[0.03] backdrop-blur-sm hover:bg-nc-accent/10 hover:border-nc-accent hover:-translate-y-0.5',
        ghost:
          'text-nc-text-sec hover:text-nc-text hover:bg-white/5',
      },
      size: {
        default: 'px-8 py-3.5',
        sm:      'px-5 py-2.5 text-xs',
        lg:      'px-10 py-4 text-base',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'default',
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = 'Button'

export { Button, buttonVariants }
