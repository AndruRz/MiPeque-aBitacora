import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// Ionic: solo los estilos base (no cargamos el modo oscuro: la app es clara, como Duolingo)
import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';

// Tipografía Nunito empaquetada (funciona sin internet). Sustituye a Feather de Duolingo.
import '@fontsource/nunito/latin-500.css';
import '@fontsource/nunito/latin-700.css';
import '@fontsource/nunito/latin-900.css';

import './theme/global.scss';
import App from './App.jsx';
import ErrorBoundary from './components/Shared/ErrorBoundary.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
);
