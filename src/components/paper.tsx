import type { ReactNode } from 'react';
import { MotionLink } from '@/components/motion-elements';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Item } from '@/components/ui/item';
import { Layout } from '@/components/ui/layout';
import { Heading, Text } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

const heroTones = {
  dark: 'paper-hero-dark',
  light: 'paper-hero-light',
  lime: 'paper-hero-lime',
  lilac: 'paper-hero-lilac',
  blue: undefined,
  mint: 'paper-hero-mint',
  orange: 'paper-hero-orange',
};
export type PaperTone =
  'mint' | 'apricot' | 'lilac' | 'blue' | 'lime' | 'orange';
export type PaperTagTone = 'studied' | 'due' | 'new' | 'incorrect' | 'marked';

type StyledContent = { className?: string; children: ReactNode };

export function PaperHero({
  labelledBy,
  tone = 'blue',
  className,
  children,
}: StyledContent & {
  labelledBy: string;
  tone?: keyof typeof heroTones;
}) {
  return (
    <Layout
      as="section"
      className={cn('paper-hero', heroTones[tone], className)}
      aria-labelledby={labelledBy}
    >
      {children}
    </Layout>
  );
}

export function PaperHeading({
  as,
  id,
  lang,
  className,
  children,
}: StyledContent & {
  as?: 'h1' | 'h2' | 'h3';
  id?: string;
  lang?: string;
}) {
  return (
    <Heading as={as} variant="paper" id={id} lang={lang} className={className}>
      {children}
    </Heading>
  );
}

export function PaperPanel({
  as,
  labelledBy,
  tone,
  className,
  children,
}: StyledContent & {
  as?: 'div' | 'section' | 'aside';
  labelledBy?: string;
  tone?: PaperTone;
}) {
  const surface = { 'data-paper-tone': tone, 'aria-labelledby': labelledBy };

  if (as === 'section' || as === 'aside') {
    return (
      <Layout as={as} className={cn('paper-panel', className)} {...surface}>
        {children}
      </Layout>
    );
  }

  return (
    <Card
      className={cn('paper-panel block overflow-visible ring-0', className)}
      {...surface}
    >
      {children}
    </Card>
  );
}

export function PaperLink({
  href,
  tone,
  className,
  children,
}: StyledContent & { href: string; tone?: PaperTone }) {
  return (
    <Item
      asChild
      className={cn('paper-panel flex-nowrap', className)}
      data-paper-tone={tone}
    >
      <MotionLink href={href}>{children}</MotionLink>
    </Item>
  );
}

export function PaperTag({
  lang,
  className,
  children,
  tone,
}: StyledContent & { lang?: string; tone?: PaperTagTone }) {
  return (
    <Badge
      variant="secondary"
      className={cn('paper-tag', className)}
      lang={lang}
      data-paper-tag-tone={tone}
    >
      {children}
    </Badge>
  );
}

export function PaperIcon({ className, children }: StyledContent) {
  return (
    <Text className={cn('paper-icon', className)} aria-hidden="true">
      {children}
    </Text>
  );
}
