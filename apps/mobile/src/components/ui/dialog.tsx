import { Icon } from '@/components/ui/icon';
import { NativeOnlyAnimatedView } from '@/components/ui/native-only-animated-view';
import { TextClassContext } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import * as DialogPrimitive from '@rn-primitives/dialog';
import { X } from 'lucide-react-native';
import * as React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
  type ViewProps,
} from 'react-native';
import { Easing, FadeIn, FadeOut, ReduceMotion, ZoomIn } from 'react-native-reanimated';
import { FullWindowOverlay as RNFullWindowOverlay } from 'react-native-screens';

const Dialog = DialogPrimitive.Root;

const DialogTrigger = DialogPrimitive.Trigger;

const DialogPortal = DialogPrimitive.Portal;

const DialogClose = DialogPrimitive.Close;

const FullWindowOverlay = Platform.OS === 'ios' ? RNFullWindowOverlay : React.Fragment;

const scrimEntering = FadeIn.duration(200).reduceMotion(ReduceMotion.System);
const scrimExiting = FadeOut.duration(150).reduceMotion(ReduceMotion.System);

// DESIGN.md §2.15: scale(0.96) → 1 + opacity 0 → 1, 180ms
// cubic-bezier(0.23, 1, 0.32, 1); reduced motion swaps instantly.
const dialogFadeEntering = FadeIn.duration(180)
  .easing(Easing.bezier(0.23, 1, 0.32, 1))
  .reduceMotion(ReduceMotion.System);
const dialogScaleEntering = ZoomIn.duration(180)
  .easing(Easing.bezier(0.23, 1, 0.32, 1))
  .withInitialValues({ scale: 0.96 })
  .reduceMotion(ReduceMotion.System);
const dialogExiting = FadeOut.duration(150).reduceMotion(ReduceMotion.System);

function DialogOverlay({
  className,
  children,
  onPress,
  ...props
}: Omit<React.ComponentProps<typeof DialogPrimitive.Overlay>, 'asChild'> & {
  children?: React.ReactNode;
}) {
  const { onOpenChange } = DialogPrimitive.useRootContext();

  function onScrimPress(event: GestureResponderEvent) {
    onPress?.(event);
    if (!event.isDefaultPrevented()) onOpenChange(false);
  }

  return (
    <FullWindowOverlay>
      <DialogPrimitive.Overlay
        className={cn(
          'bg-scrim/60 absolute bottom-0 left-0 right-0 top-0 flex items-center justify-center px-6 py-6',
          Platform.select({
            web: 'animate-in fade-in-0 fixed cursor-default',
          }),
          className
        )}
        closeOnPress={false}
        {...props}>
        {/* The scrim is a sibling behind the dialog, not its parent. A parent
            Pressable also fires when the touch lands on non-pressable dialog
            content (e.g. the scroll body), which dismissed this dialog. */}
        <NativeOnlyAnimatedView
          entering={scrimEntering}
          exiting={scrimExiting}
          style={StyleSheet.absoluteFill}>
          <Pressable
            accessible={false}
            onPress={onScrimPress}
            className='absolute bottom-0 left-0 right-0 top-0 cursor-default'
          />
        </NativeOnlyAnimatedView>
        {/* Expo apps are edge-to-edge on Android, so the window does not
            resize for the keyboard. KAV shrinks the centering area so the
            whole card, including the action button, stays above it. */}
        <KeyboardAvoidingView
          behavior='padding'
          pointerEvents='box-none'
          style={{ flex: 1, width: '100%', alignItems: 'center', justifyContent: 'center' }}>
          <NativeOnlyAnimatedView
            entering={dialogFadeEntering}
            exiting={dialogExiting}
            pointerEvents='box-none'
            style={{ width: '100%', alignItems: 'center' }}>
            <NativeOnlyAnimatedView
              entering={dialogScaleEntering}
              pointerEvents='box-none'
              style={{ width: '100%', alignItems: 'center' }}>
              {children}
            </NativeOnlyAnimatedView>
          </NativeOnlyAnimatedView>
        </KeyboardAvoidingView>
      </DialogPrimitive.Overlay>
    </FullWindowOverlay>
  );
}

function DialogContent({
  className,
  portalHost,
  children,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  portalHost?: string;
}) {
  return (
    <DialogPortal hostName={portalHost}>
      <DialogOverlay>
        <DialogPrimitive.Content
          className={cn(
            'bg-popover z-50 flex max-h-[540px] w-full max-w-[342px] flex-col overflow-hidden rounded-none border-0 p-0 shadow-none',
            Platform.select({
              web: 'animate-in fade-in-0 zoom-in-95 duration-200',
            }),
            className
          )}
          {...props}>
          <TextClassContext.Provider value='text-popover-foreground'>
            {children}
            <DialogPrimitive.Close
              className={cn(
                'absolute right-5 top-[14px] z-10 h-5 w-5 items-center justify-center',
                Platform.select({
                  web: 'ring-offset-background focus:ring-ring focus:outline-none focus:ring-2 focus:ring-offset-2',
                })
              )}
              hitSlop={12}
              accessibilityLabel='Close dialog'>
              <Icon
                as={X}
                size={20}
                strokeWidth={2}
                className={cn('text-foreground web:pointer-events-none shrink-0')}
              />
              <Text className='sr-only'>Close</Text>
            </DialogPrimitive.Close>
          </TextClassContext.Provider>
        </DialogPrimitive.Content>
      </DialogOverlay>
    </DialogPortal>
  );
}

/**
 * Fixed header row per DESIGN.md §2.15: 48px tall, 20px insets, 1px hairline.
 * The close control lives in `DialogContent`, so leave room on the right.
 */
function DialogHeader({ className, ...props }: ViewProps) {
  return (
    <View
      className={cn('border-border flex h-12 flex-row items-center border-b px-5 pr-14', className)}
      {...props}
    />
  );
}

/**
 * Scrollable body per DESIGN.md §2.15: padding 20px horizontal, 14px top,
 * 24px bottom. The dialog shell caps at 540px so long bodies scroll here.
 */
function DialogBody({
  className,
  contentContainerClassName,
  ...props
}: React.ComponentProps<typeof ScrollView> & {
  contentContainerClassName?: string;
}) {
  return (
    <ScrollView
      className={cn('max-h-[492px] shrink grow-0', className)}
      contentContainerClassName={cn('px-5 pb-6 pt-3.5', contentContainerClassName)}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps='handled'
      {...props}
    />
  );
}

/** Sharp, stacked action buttons at the bottom of the dialog. */
function DialogFooter({ className, ...props }: ViewProps) {
  return (
    <View className={cn('flex flex-col gap-2 px-5 pb-6', className)} {...props} />
  );
}

function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      className={cn(
        'text-foreground font-inter-bold text-[11px] uppercase leading-[13px] tracking-[1.32px]',
        className
      )}
      {...props}
    />
  );
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      className={cn('text-muted-foreground font-sans text-[15px] leading-[22px]', className)}
      {...props}
    />
  );
}

export {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
};
