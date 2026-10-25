import styles from './VideoList.module.scss';

export default function VideoList({ videos, speciesName }) {
  return (
    <ul className={styles.list} aria-label={`Videos de ${speciesName}`}>
      {videos.map((video) => (
        <li key={video.id} className={styles.item}>
          <video
            className={styles.player}
            controls
            playsInline
            preload="none"
            poster={video.poster ?? undefined}
            aria-label={video.title || `Video de ${speciesName}`}
          >
            {video.sources.map((source) => (
              <source key={source.url} src={source.url} type={source.type} />
            ))}
            Tu navegador no puede reproducir video.
          </video>
          <p className={styles.credit}>
            {video.author}
            {video.license && (
              <>
                {video.author && ' · '}
                {video.license.url ? (
                  <a href={video.license.url} target="_blank" rel="noopener noreferrer">
                    {video.license.label}
                  </a>
                ) : (
                  video.license.label
                )}
              </>
            )}
            {video.pageUrl && (
              <>
                {(video.author || video.license) && ' · '}
                <a href={video.pageUrl} target="_blank" rel="noopener noreferrer">
                  {video.source}
                </a>
              </>
            )}
          </p>
        </li>
      ))}
    </ul>
  );
}
