import { IonApp, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import AuthProvider from './context/AuthProvider';
import AppRoutes from './routes/AppRoutes';

// 'md' fija el mismo aspecto en Android, iOS y navegador
setupIonicReact({ mode: 'md' });

export default function App() {
  return (
    <IonApp>
      <AuthProvider>
        <IonReactRouter>
          <AppRoutes />
        </IonReactRouter>
      </AuthProvider>
    </IonApp>
  );
}
