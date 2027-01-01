import type { ComponentProps } from 'react';

// Start with a minimal backing store for renderers that size it on first draw.
export function Canvas({
  width = 1,
  height = 1,
  ...props
}: ComponentProps<'canvas'>) {
  return <canvas data-slot="canvas" width={width} height={height} {...props} />;
}
