import Button from '../Button';
import LinMascot from '../LinMascot';
import styles from './EmptyState.module.scss';

export default function EmptyState({ pose = 'observa', title, text, actionLabel, onAction }) {
  return (
    <div className={styles.box} role="status">
      <LinMascot pose={pose} size={120} />
      <h2 className={styles.title}>{title}</h2>
      {text && <p className={styles.text}>{text}</p>}
      {actionLabel && (
        <Button variant="secondary" block={false} onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
