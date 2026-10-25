import styles from './SoundItem.module.scss';

export default function SoundItem({ sound }) {
  return (
    <li className={styles.item}>
      <audio className={styles.player} controls preload="none" src={sound.url}>
        Tu navegador no puede reproducir audio.
      </audio>
      <p className={styles.credit}>
        {[sound.author, sound.place].filter(Boolean).join(' · ')}
        {sound.license && (
          <>
            {' · '}
            <a href={sound.license.url} target="_blank" rel="noopener noreferrer">
              {sound.license.label}
            </a>
          </>
        )}
        {' · '}
        <a href={sound.pageUrl} target="_blank" rel="noopener noreferrer">
          {sound.source}
        </a>
      </p>
    </li>
  );
}
