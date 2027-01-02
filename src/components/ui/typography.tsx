import {
  createElement,
  type ComponentProps,
  type HTMLAttributes,
  type Ref,
} from 'react';
import { cn } from '@/lib/utils';

const headingStyles = { paper: 'paper-heading', kicker: 'paper-kicker' };

export function Heading({
  as: Element = 'h2',
  variant,
  className,
  ...props
}: ComponentProps<'h2'> & {
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  variant?: keyof typeof headingStyles;
}) {
  return createElement(Element, {
    ...props,
    className: variant ? cn(headingStyles[variant], className) : className,
  });
}

type TextTag = 'span' | 'p' | 'small' | 'strong' | 'em' | 'dt' | 'dd' | 'time';

export function Text<Tag extends TextTag = 'span'>({
  as,
  ...props
}: { as?: Tag } & ComponentProps<NoInfer<Tag>>) {
  return createElement<
    HTMLAttributes<HTMLElement> & { ref?: Ref<HTMLElement>; dateTime?: string }
  >(as ?? 'span', props);
}
