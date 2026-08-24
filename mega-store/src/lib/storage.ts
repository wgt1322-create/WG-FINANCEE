/**
 * Persistência local com namespace e tolerância a falhas
 * (aba anônima, storage cheio ou bloqueado não podem quebrar a loja).
 */
const NS = 'mega:';

export function readLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(NS + key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function writeLS<T>(key: string, value: T): void {
  try {
    localStorage.setItem(NS + key, JSON.stringify(value));
  } catch {
    /* silencioso por design */
  }
}

export function removeLS(key: string): void {
  try {
    localStorage.removeItem(NS + key);
  } catch {
    /* silencioso por design */
  }
}
