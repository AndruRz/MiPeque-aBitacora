import { useEffect, useState } from 'react';

const TEXT_INPUT_TYPES = new Set(['text', 'search', 'email', 'password', 'number', 'tel', 'url', 'date', 'time']);

const isTextEntry = (element) =>
  element instanceof HTMLTextAreaElement ||
  (element instanceof HTMLInputElement && TEXT_INPUT_TYPES.has(element.type)) ||
  (element instanceof HTMLElement && element.isContentEditable);

/**
 * true mientras el teclado del celular está abierto.
 * Ionic solo avisa del teclado si está instalado @capacitor/keyboard; sin ese plugin la barra
 * de navegación se queda "montada" sobre el teclado. Aquí se detecta de dos formas:
 *  - eventos keyboardWillShow / keyboardWillHide (si el plugin está instalado)
 *  - foco en un campo de texto (funciona siempre: navegador, iOS, Android)
 */
export function useKeyboardOpen() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let timer;
    const syncWithFocus = () => setOpen(isTextEntry(document.activeElement));

    const onFocusIn = () => {
      clearTimeout(timer);
      syncWithFocus();
    };
    // Pequeña espera: al pasar de un campo a otro el foco sale y entra casi a la vez (evita parpadeo)
    const onFocusOut = () => {
      clearTimeout(timer);
      timer = setTimeout(syncWithFocus, 100);
    };
    const onKeyboardShow = () => setOpen(true);
    const onKeyboardHide = () => setOpen(false);

    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('focusout', onFocusOut);
    window.addEventListener('keyboardWillShow', onKeyboardShow);
    window.addEventListener('keyboardWillHide', onKeyboardHide);

    return () => {
      clearTimeout(timer);
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
      window.removeEventListener('keyboardWillShow', onKeyboardShow);
      window.removeEventListener('keyboardWillHide', onKeyboardHide);
    };
  }, []);

  return open;
}
