import { useSpeakingPose } from '../../../hooks/useSpeakingPose';
import CompanionFace from '../../Companion/CompanionFace';
import styles from './AiCompanionNote.module.scss';

export default function AiCompanionNote({ companionId, pose, text, children }) {
  const shownPose = useSpeakingPose(text, pose);

  return (
    <div className={styles.note} role="status">
      <div className={styles.row}>
        <CompanionFace companionId={companionId} pose={shownPose} size={56} />
        <p className={styles.text}>{text}</p>
      </div>
      {children && <div className={styles.actions}>{children}</div>}
    </div>
  );
}
