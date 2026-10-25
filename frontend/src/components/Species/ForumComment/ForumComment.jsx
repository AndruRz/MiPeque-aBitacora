import { useState } from 'react';
import { getCompanion } from '../../../helpers/companions';
import { timeAgo } from '../../../helpers/forum';
import styles from './ForumComment.module.scss';

export default function ForumComment({ comment, canDelete, onDelete }) {
  const [confirming, setConfirming] = useState(false);
  const companion = getCompanion(comment.companion);

  return (
    <li className={styles.item}>
      <div
        className={styles.avatar}
        style={companion ? { backgroundColor: companion.background, borderColor: companion.accent } : undefined}
        aria-hidden="true"
      >
        {companion ? (
          <img src={companion.image} alt="" width="40" height="40" />
        ) : (
          <span>{comment.authorName?.charAt(0).toUpperCase()}</span>
        )}
      </div>

      <div className={styles.body}>
        <p className={styles.meta}>
          <strong className={styles.author}>{comment.authorName}</strong>
          <span>{timeAgo(comment.createdAt)}</span>
        </p>
        <p className={styles.text}>{comment.text}</p>

        {canDelete &&
          (confirming ? (
            <p className={styles.actions}>
              <span>¿Borrar este comentario?</span>
              <button type="button" className={styles.danger} onClick={() => onDelete(comment.id)}>
                Sí, borrar
              </button>
              <button type="button" className={styles.link} onClick={() => setConfirming(false)}>
                Cancelar
              </button>
            </p>
          ) : (
            <p className={styles.actions}>
              <button type="button" className={styles.link} onClick={() => setConfirming(true)}>
                Borrar
              </button>
            </p>
          ))}
      </div>
    </li>
  );
}
