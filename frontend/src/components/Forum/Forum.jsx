import { useState } from 'react';
import { COMMENT_MAX_LENGTH } from '../../helpers/forum';
import { friendlyError } from '../../helpers/general';
import { useAuth } from '../../hooks/useAuth';
import { emit } from '../../services/appEvents';
import { useForum } from '../../hooks/useForum';
import Button from '../Shared/Button';
import Skeleton from '../Shared/Skeleton/Skeleton';
import TextField from '../Shared/TextField';
import ForumComment from '../Species/ForumComment/ForumComment';
import styles from './Forum.module.scss';

/**
 * Mini foro de un hilo (especie o avistamiento): cualquiera puede comentar;
 * cada quien borra los suyos (y el admin, todos).
 *  api: { listComments, createComment, deleteComment } · threadId: id de la especie o del avistamiento
 */
export default function Forum({ api, threadId, placeholder, listLabel }) {
  const { user, isAdmin } = useAuth();
  const forum = useForum(api, threadId);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    const clean = text.trim();
    if (!clean || sending) return;

    setSending(true);
    setSendError('');
    try {
      await forum.send(clean);
      emit('comment:posted');
      setText('');
    } catch (error) {
      setSendError(friendlyError(error));
    } finally {
      setSending(false);
    }
  };

  if (forum.loading) {
    return (
      <div className={styles.stack} aria-busy="true" aria-label="Cargando el foro">
        <Skeleton height={140} radius={12} />
        <Skeleton height={80} radius={12} />
      </div>
    );
  }

  if (forum.error) {
    return (
      <div className={styles.failed}>
        <p className={styles.muted}>{forum.error.code === 'NETWORK' ? 'Sin conexión.' : 'No pudimos cargar el foro.'}</p>
        <Button variant="ghost" block={false} onClick={forum.retry}>
          Reintentar
        </Button>
      </div>
    );
  }

  return (
    <div className={styles.stack}>
      <form className={styles.form} onSubmit={submit}>
        <TextField
          label="Tu comentario"
          multiline
          maxLength={COMMENT_MAX_LENGTH}
          value={text}
          onChange={setText}
          error={sendError}
          placeholder={placeholder}
        />
        <Button type="submit" loading={sending} disabled={text.trim().length === 0}>
          Comentar
        </Button>
      </form>

      {forum.notice && <p className={styles.notice}>{forum.notice}</p>}

      {forum.items.length === 0 ? (
        <p className={styles.muted}>Aún no hay comentarios. ¡Sé la primera persona en escribir!</p>
      ) : (
        <ul className={styles.list} aria-label={listLabel}>
          {forum.items.map((comment) => (
            <ForumComment
              key={comment.id}
              comment={comment}
              canDelete={isAdmin || comment.uid === user?.uid}
              onDelete={forum.remove}
            />
          ))}
        </ul>
      )}

      {forum.hasMore && (
        <Button variant="secondary" loading={forum.loadingMore} onClick={forum.loadMore}>
          Ver comentarios anteriores
        </Button>
      )}
    </div>
  );
}
