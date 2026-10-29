import { lazy } from 'react';
import { IonRouterOutlet } from '@ionic/react';
import { Navigate, Route } from 'react-router-dom';
import LazyPage from '../components/Shared/LazyPage';

const Admin = lazy(() => import('../pages/Admin/Admin'));

/** Rutas solo para rol admin (la guarda está en AppRoutes): /admin */
export default function AdminRoutes() {
  return (
    <IonRouterOutlet>
      <Route path="" element={<LazyPage><Admin /></LazyPage>} />
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </IonRouterOutlet>
  );
}
