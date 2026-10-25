import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

// Mientras se restaura la sesión (status 'loading') no se decide nada: se muestra vacío un instante.

/** Pantallas para quien NO tiene sesión (bienvenida, login, registro). */
export function PublicOnly({ children }) {
  const { status, entryPath } = useAuth();
  if (status === 'loading') return null;
  if (status === 'authenticated') return <Navigate to={entryPath} replace />;
  return children;
}

/** Requiere sesión; con `role` exige además ese rol. */
export function Protected({ children, role }) {
  const { status, user, entryPath } = useAuth();
  if (status === 'loading') return null;
  if (status !== 'authenticated') return <Navigate to={entryPath} replace />;
  if (role && user.role !== role) return <Navigate to={entryPath} replace />;
  return children;
}

/** Tutorial y configuración del perfil: solo mientras el perfil no esté terminado. */
export function OnboardingOnly({ children }) {
  const { user, entryPath } = useAuth();
  if (user?.onboardingCompleted === true) return <Navigate to={entryPath} replace />;
  return children;
}

/** Pantallas principales: solo con el perfil terminado. */
export function ReadyOnly({ children }) {
  const { user, entryPath } = useAuth();
  if (user?.onboardingCompleted !== true) return <Navigate to={entryPath} replace />;
  return children;
}
