'use client';
import { useEffect } from 'react';
import { useUser } from '@/context/UserContext';
import { useTheme } from '@/context/ThemeContext';
import { t } from '@/lib/translations';
import styles from './WelcomeModal.module.css';

export default function WelcomeModal({ onClose }) {
  const { user, role, language } = useUser();

  useEffect(() => {
    const timer = setTimeout(onClose, 8000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const roleEmoji = { student: '🎓', farmer: '🌾', jobseeker: '💼' };
  const emoji = roleEmoji[role?.toLowerCase().replace(' ', '')] || '🙏';

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        {/* Particles */}
        <div className={styles.particles}>
          {[...Array(12)].map((_, i) => (
            <div key={i} className={styles.particle} style={{
              '--tx': `${(Math.random() - 0.5) * 200}px`,
              '--ty': `${-(Math.random() * 200 + 50)}px`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 0.5}s`,
              animationDuration: `${1.5 + Math.random()}s`,
              width: `${6 + Math.random() * 6}px`,
              height: `${6 + Math.random() * 6}px`,
              background: ['#6c63ff','#00c6a2','#f59e0b','#ff6b6b','#f093fb'][i % 5],
            }} />
          ))}
        </div>

        {/* Content */}
        <div className={styles.emojiWrap}>
          <div className={styles.emojiRing}></div>
          <div className={styles.emoji}>{emoji}</div>
        </div>

        <div className={styles.confetti}>🎉</div>

        <h2 className={styles.title}>{t(language, 'congratulations')}</h2>
        <p className={styles.subtitle}>
          <strong>{user?.name || 'Friend'}</strong>, {t(language, 'welcomeMsg')}
        </p>

        <div className={styles.roleBadge}>
          <span>{emoji}</span>
          <span>{role}</span>
        </div>

        <div className={styles.features}>
          {['🔍 Personalized recommendations', '📋 Govt. schemes matched to you', '💼 Jobs in your area', '🎓 Free training programs'].map((f, i) => (
            <div key={i} className={styles.feature} style={{ animationDelay: `${0.3 + i * 0.1}s` }}>
              {f}
            </div>
          ))}
        </div>

        <button className={`btn btn-primary btn-lg ${styles.cta}`} onClick={onClose}>
          {t(language, 'exploreNow')} →
        </button>

        <div className={styles.timer}>
          <div className={styles.timerBar}></div>
        </div>
      </div>
    </div>
  );
}
