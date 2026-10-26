import { Navigate, useParams } from 'react-router-dom';
import BackButton from '../../components/Shared/BackButton';
import Screen from '../../components/Shared/Screen';
import { INFO_PAGES } from '../../helpers/infoPages';
import styles from './SettingsInfo.module.scss';

const initials = (name) =>
  name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

/** Página de texto de Configuración → Información (ruta ajustes/info/:topic). El contenido vive en helpers/infoPages.js. */
export default function SettingsInfo() {
  const { topic } = useParams();
  const page = INFO_PAGES[topic];
  if (!page) return <Navigate to="/app/perfil/ajustes" replace />;

  return (
    <Screen tabbed>
      <div className={styles.top}>
        <BackButton fallback="/app/perfil/ajustes" />
      </div>
      <h1 className={styles.title}>{page.title}</h1>

      <div className={styles.content}>
        {page.blocks.map((block, index) => {
          if (block.type === 'highlight') {
            return (
              <p key={index} className={styles.highlight}>
                {block.text}
              </p>
            );
          }
          if (block.type === 'people') {
            return (
              <ul key={index} className={styles.people}>
                {block.people.map((person) => (
                  <li key={person.name} className={styles.person}>
                    <span className={styles.avatar} aria-hidden="true">
                      {initials(person.name)}
                    </span>
                    <span className={styles.personName}>{person.name}</span>
                  </li>
                ))}
              </ul>
            );
          }
          return (
            <section key={index} className={styles.section}>
              <h2 className={styles.heading}>{block.heading}</h2>
              {block.paragraphs?.map((text) => (
                <p key={text} className={styles.text}>
                  {text}
                </p>
              ))}
              {block.bullets && (
                <ul className={styles.bullets}>
                  {block.bullets.map((text) => (
                    <li key={text}>{text}</li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </Screen>
  );
}
