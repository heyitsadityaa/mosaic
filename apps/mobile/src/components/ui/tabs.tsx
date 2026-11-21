import { TextClassContext } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import * as TabsPrimitive from '@rn-primitives/tabs';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { Platform, type LayoutChangeEvent, type PressableStateCallbackType } from 'react-native';

type TabsLayoutContextValue = {
  compactWidth?: number;
  registerCompactWidth: (width: number) => void;
};

const TabsLayoutContext = React.createContext<TabsLayoutContextValue>({
  registerCompactWidth: () => undefined,
});

const tabsListVariants = cva(
  'bg-card border-foreground flex flex-row items-stretch justify-center rounded-sharp border-hairline p-0',
  {
    variants: {
      variant: {
        expanded: 'h-9 w-full',
        compact: 'h-8 w-fit',
      },
    },
    defaultVariants: {
      variant: 'compact',
    },
  }
);

type TabsListVariantProps = VariantProps<typeof tabsListVariants>;

const tabsTriggerVariants = cva(
  'border-foreground flex flex-row items-center justify-center gap-1 rounded-sharp border-r-hairline px-2 py-1 last:border-r-0',
  {
    variants: {
      variant: {
        expanded: 'flex-1',
        compact: 'flex-none',
      },
    },
    defaultVariants: {
      variant: 'expanded',
    },
  }
);

type TabsTriggerVariantProps = VariantProps<typeof tabsTriggerVariants>;

function Tabs({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  const [compactWidth, setCompactWidth] = React.useState<number>();

  const layoutContext = React.useMemo(
    () => ({
      compactWidth,
      registerCompactWidth: (width: number) => {
        setCompactWidth((currentWidth) => (currentWidth === undefined || width > currentWidth ? width : currentWidth));
      },
    }),
    [compactWidth]
  );

  return (
    <TabsLayoutContext.Provider value={layoutContext}>
      <TabsPrimitive.Root className={cn('flex flex-col gap-2', className)} {...props} />
    </TabsLayoutContext.Provider>
  );
}

function TabsList({
  className,
  variant,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> & TabsListVariantProps) {
  return (
    <TabsPrimitive.List
      className={cn(
        tabsListVariants({ variant }),
        variant === 'expanded'
          ? 'w-full'
          : Platform.select({ web: 'inline-flex', native: 'mr-auto' }),
        className
      )}
      {...props}
    />
  );
}

function TabsTrigger({
  className,
  variant,
  onLayout,
  style,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger> & TabsTriggerVariantProps) {
  const { value } = TabsPrimitive.useRootContext();
  const { compactWidth, registerCompactWidth } = React.useContext(TabsLayoutContext);

  function handleLayout(event: LayoutChangeEvent) {
    if (variant === 'compact') {
      registerCompactWidth(event.nativeEvent.layout.width);
    }
    onLayout?.(event);
  }

  return (
    <TextClassContext.Provider
      value={cn(
        'text-foreground text-center text-sm font-inter font-bold',
        variant === 'expanded' && 'flex-1 w-full',
        value === props.value && 'text-primary-foreground'
      )}>
      <TabsPrimitive.Trigger
        className={cn(
          tabsTriggerVariants({ variant }),
          Platform.select({
            web: 'focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:outline-ring inline-flex cursor-default whitespace-nowrap transition-[color,box-shadow] focus-visible:outline-1 focus-visible:ring-[3px] disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0',
          }),
          props.disabled && 'opacity-50',
          props.value === value && 'bg-primary',
          className
        )}
        onLayout={handleLayout}
        style={(state: PressableStateCallbackType) => {
          const resolvedStyle = typeof style === 'function' ? style(state) : style;
          return [resolvedStyle, variant === 'compact' && compactWidth ? { width: compactWidth } : undefined];
        }}
        {...props}
      />
    </TextClassContext.Provider>
  );
}

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      className={cn(Platform.select({ web: 'flex-1 outline-none' }), className)}
      {...props}
    />
  );
}

export { Tabs, TabsContent, TabsList, TabsTrigger };
