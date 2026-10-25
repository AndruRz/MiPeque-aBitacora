import { IonRouterOutlet } from '@ionic/react';
import { Navigate, Route } from 'react-router-dom';
import Admin from '../pages/Admin/Admin';

/** Rutas solo para rol admin (la guarda está en AppRoutes): /admin */
export default function AdminRoutes() {
  return (
    <IonRouterOutlet>
      <Route path="" element={<Admin />} />
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </IonRouterOutlet>
  );
}
