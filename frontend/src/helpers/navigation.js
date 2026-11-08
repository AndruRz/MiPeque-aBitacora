export const ROOT_TABS = ['/app/home', '/app/bitacora', '/app/mapa', '/app/especies', '/app/perfil'];

const ONBOARDING_BACK = {
  '/app/companero': '/app/tutorial',
  '/app/perfil-inicial': '/app/companero',
};

const PARENTS = [
  ['/app/notificaciones', '/app/home'],
  ['/app/perfil/ajustes/', '/app/perfil/ajustes'],
  ['/app/perfil/ajustes', '/app/perfil'],
  ['/app/bitacora/', '/app/bitacora'],
  ['/app/especies/', '/app/especies'],
  ['/admin', '/app/home'],
];

const normalize = (path = '') => (path.length > 1 ? path.replace(/\/+$/, '') : path);

export function backAction(rawPath, canGoBack) {
  const path = normalize(rawPath);

  if (ONBOARDING_BACK[path]) return { type: 'go', to: ONBOARDING_BACK[path] };

  if (ROOT_TABS.includes(path)) {
    return path === '/app/home' ? { type: 'exit' } : { type: 'go', to: '/app/home' };
  }

  if (canGoBack) return { type: 'default' };

  const parent = PARENTS.find(([prefix]) => path.startsWith(prefix));
  if (parent) return { type: 'go', to: parent[1] };

  return { type: 'exit' };
}
