import { lazy, type ComponentType } from 'react';

export function lazyPage<P extends object>(loader: () => Promise<ComponentType<P>>) {
  let pending: Promise<{ default: ComponentType<P> }> | null = null;
  const load = () => (pending ??= loader().then((C) => ({ default: C })));
  const Component = lazy(load);
  return Object.assign(Component, {
    preload: () =>
      load().catch(() => {
        pending = null;
      }),
  });
}
