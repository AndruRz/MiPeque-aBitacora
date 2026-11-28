import { Component } from 'react';
import styles from './ErrorBoundary.module.scss';

/**
 * Si una pantalla falla al dibujarse, en vez de dejar la app en blanco se muestra un mensaje
 * y un botón para reintentar. Va una sola vez, alrededor de toda la app.
 */
export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error, info) {
    console.error('[app] Error al dibujar la pantalla:', error, info?.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className={styles.box} role="alert">
        <h1>Algo salió mal</h1>
        <p>La pantalla no pudo cargarse. Tus avistamientos guardados en el celular no se pierden.</p>
        <button type="button" className={styles.button} onClick={() => window.location.reload()}>
          Reintentar
        </button>
      </div>
    );
  }
}
