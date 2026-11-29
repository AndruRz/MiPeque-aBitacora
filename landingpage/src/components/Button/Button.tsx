import type { ReactNode } from 'react';
import styles from './Button.module.scss';
import { cx } from '../../utils/cx';

type Props = {
  children: ReactNode;
  href?: string;
  variant?: 'primary' | 'outline' | 'light';
  className?: string;
  onClick?: () => void;
};

export default function Button({ children, href, variant = 'primary', className, onClick }: Props) {
  const classes = cx(styles.btn, styles[variant], className);
  if (href) {
    return (
      <a className={classes} href={href} onClick={onClick}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" className={classes} onClick={onClick}>
      {children}
    </button>
  );
}
