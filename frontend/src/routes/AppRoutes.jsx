import { IonRouterOutlet } from '@ionic/react';
import { Navigate, Route } from 'react-router-dom';
import Splash from '../pages/Splash/Splash';
import Index from '../pages/Index/Index';
import Login from '../pages/Login/Login';
import Register from '../pages/Register/Register';
import UserRoutes from './UserRoutes';
import AdminRoutes from './AdminRoutes';
import { Protected, PublicOnly } from './guards';

/**
 * Rutas de entrada. Cada grupo vive en su archivo:
 *   públicas → aquí | /app/* → UserRoutes | /admin/* → AdminRoutes
 * (Ionic exige que los hijos de IonRouterOutlet sean <Route> directos.)
 */
export default function AppRoutes() {
  return (
    <IonRouterOutlet>
      <Route path="/" element={<Splash />} />
      <Route path="/bienvenida" element={<PublicOnly><Index /></PublicOnly>} />
      <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
      <Route path="/registro" element={<PublicOnly><Register /></PublicOnly>} />
      <Route path="/app/*" element={<Protected><UserRoutes /></Protected>} />
      <Route path="/admin/*" element={<Protected role="admin"><AdminRoutes /></Protected>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </IonRouterOutlet>
  );
}
