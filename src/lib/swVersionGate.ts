export interface ParsedSwVersion {
  semver: [number, number, number];
  hash: string;
  run: number | null;
}

export function parseSwVersion(v: string): ParsedSwVersion | null {
  const m = v.trim().match(/^(\d+)\.(\d+)\.(\d+)-([0-9a-z]+)(?:-r(\d+))?/i);
  if (!m) return null;
  return {
    semver: [Number(m[1]), Number(m[2]), Number(m[3])],
    hash: m[4].toLowerCase(),
    run: m[5] !== undefined ? Number(m[5]) : null,
  };
}

export function isNewerSwVersion(candidateVer: string, currentVer: string): boolean {
  if (!candidateVer || !currentVer) return true;
  if (candidateVer === currentVer) return false;
  const cand = parseSwVersion(candidateVer);
  const curr = parseSwVersion(currentVer);
  if (!cand || !curr) return true;

  for (let i = 0; i < 3; i++) {
    if (cand.semver[i] > curr.semver[i]) return true;
    if (cand.semver[i] < curr.semver[i]) return false;
  }
  return cand.hash !== curr.hash;
}

export function createTakeoverGate(hasController: boolean): () => boolean {
  let controlled = hasController;
  return () => {
    const isUpdate = controlled;
    controlled = true;
    return isUpdate;
  };
}
