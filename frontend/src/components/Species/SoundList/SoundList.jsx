import SoundItem from '../SoundItem/SoundItem';
import styles from './SoundList.module.scss';

export default function SoundList({ sounds }) {
  return (
    <ul className={styles.list}>
      {sounds.map((sound) => (
        <SoundItem key={sound.id} sound={sound} />
      ))}
    </ul>
  );
}
