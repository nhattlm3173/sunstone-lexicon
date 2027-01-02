import {
  createElement,
  type ComponentProps,
  type HTMLAttributes,
  type Ref,
} from 'react';

type LayoutTag =
  | 'div'
  | 'section'
  | 'header'
  | 'footer'
  | 'nav'
  | 'aside'
  | 'article'
  | 'main'
  | 'dl';

export function Layout<Tag extends LayoutTag = 'div'>({
  as,
  ...props
}: { as?: Tag } & ComponentProps<NoInfer<Tag>>) {
  return createElement<
    HTMLAttributes<HTMLElement> & { ref?: Ref<HTMLElement> }
  >(as ?? 'div', props);
}

type ListProps =
  | ({ as?: 'ul' } & ComponentProps<'ul'>)
  | ({ as: 'ol' } & ComponentProps<'ol'>);

export function List({ as: Element = 'ul', ...props }: ListProps) {
  return createElement(Element, props);
}

export function ListItem(props: ComponentProps<'li'>) {
  return <li {...props} />;
}
