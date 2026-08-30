/**
 * Internal links must carry the deployment base path (the site is served from
 * a project subdirectory on GitHub Pages), so never hardcode a leading "/".
 */
const BASE = import.meta.env.BASE_URL;

export function url(path: string): string {
  const base = BASE.endsWith('/') ? BASE.slice(0, -1) : BASE;
  const rest = path.startsWith('/') ? path : `/${path}`;
  return `${base}${rest}`;
}
