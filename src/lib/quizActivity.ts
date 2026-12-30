type Listener = (active: boolean) => void;

let active = false;
const listeners = new Set<Listener>();

export function isQuizActive(): boolean {
  return active;
}

export function setQuizActive(next: boolean): void {
  if (active === next) return;
  active = next;
  listeners.forEach((fn) => fn(active));
}

export function subscribeQuizActive(fn: Listener): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
