import { useEffect, useState } from 'react';

const TEXT_INPUT_TYPES = new Set(['text', 'search', 'email', 'password', 'number', 'tel', 'url', 'date', 'time']);

// El teclado le quita bastante pantalla a la app: si el alto visible baja menos que esto, no cuenta como teclado
const KEYBOARD_MIN_SHRINK = 0.15;
const SETTLE_MS = 150; // espera a que termine de cambiar el tamaño de la ventana
const RECHECK_MS = 800; // al enfocar un campo, confirma que el teclado de verdad apareció

const isTextEntry = (element) =>
  element instanceof HTMLTextAreaElement ||
  (element instanceof HTMLInputElement && TEXT_INPUT_TYPES.has(element.type)) ||
  (element instanceof HTMLElement && element.isContentEditable);

const viewportHeight = () => window.visualViewport?.height ?? window.innerHeight;

/**
 * true mientras el teclado del celular está abierto.
 * Antes bastaba con "hay un campo con foco", pero en Android al cerrar el teclado con el gesto de atrás
 * el campo CONSERVA el foco: la barra se quedaba oculta hasta cerrar la app por completo.
 */
export function useKeyboardOpen() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let focusTimer;
    let recheckTimer;
    let settleTimer;
    let baseline = viewportHeight(); // alto visible con el teclado cerrado

    const typing = () => isTextEntry(document.activeElement);

    // El teclado "sigue abierto" solo si hay un campo con foco Y la pantalla visible se achicó
    const syncWithViewport = () => {
      if (!typing()) {
        baseline = viewportHeight();
        setOpen(false);
        return;
      }
      setOpen(viewportHeight() < baseline * (1 - KEYBOARD_MIN_SHRINK));
    };

    const syncWithFocus = () => {
      clearTimeout(recheckTimer);
      if (!typing()) {
        baseline = Math.max(baseline, viewportHeight()); // el teclado puede estar cerrándose todavía
        setOpen(false);
        return;
      }
      setOpen(true);
      recheckTimer = setTimeout(syncWithViewport, RECHECK_MS);
    };

    const onFocusIn = () => {
      clearTimeout(focusTimer);
      syncWithFocus();
    };
    // Pequeña espera: al pasar de un campo a otro el foco sale y entra casi a la vez (evita parpadeo)
    const onFocusOut = () => {
      clearTimeout(focusTimer);
      focusTimer = setTimeout(syncWithFocus, 100);
    };
    const onViewportChange = () => {
      clearTimeout(settleTimer);
      settleTimer = setTimeout(syncWithViewport, SETTLE_MS);
    };
    const onKeyboardShow = () => setOpen(true);
    const onKeyboardHide = () => setOpen(false);

    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('focusout', onFocusOut);
    window.addEventListener('resize', onViewportChange);
    window.visualViewport?.addEventListener('resize', onViewportChange);
    window.addEventListener('keyboardWillShow', onKeyboardShow);
    window.addEventListener('keyboardWillHide', onKeyboardHide);

    return () => {
      clearTimeout(focusTimer);
      clearTimeout(recheckTimer);
      clearTimeout(settleTimer);
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
      window.removeEventListener('resize', onViewportChange);
      window.visualViewport?.removeEventListener('resize', onViewportChange);
      window.removeEventListener('keyboardWillShow', onKeyboardShow);
      window.removeEventListener('keyboardWillHide', onKeyboardHide);
    };
  }, []);

  return open;
}