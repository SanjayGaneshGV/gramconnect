'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { useTheme } from '@/context/ThemeContext';
import { t } from '@/lib/translations';
import NotificationPanel from './NotificationPanel';
import styles from './Navbar.module.css';

export default function Navbar({ showFull = false }) {
  const { user, logout, unreadCount, language, setLanguage } = useUser();
  const { theme, toggleTheme } = useTheme();
  const [showNotif, setShowNotif] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const router = useRouter();

  const handleLogout = async () => {
    setShowMenu(false);
    await logout();
    router.push('/');
  };

  return (
    <>
      <nav className={styles.nav}>
        <div className={`container ${styles.inner}`}>
          {/* Logo */}
          <Link href={user ? '/dashboard' : '/'} className={styles.logo}>
            <div className={styles.logoIcon}>🌾</div>
            <span className={styles.logoText}>{t(language, 'appName')}</span>
          </Link>

          {/* Right Controls */}
          <div className={styles.controls}>
            {/* Language */}
            <div className={styles.langSelectWrap}>
              <select
                className={styles.langSelect}
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                <option value="en">🇬🇧 English</option>
                <option value="hi">🇮🇳 हिंदी (Hindi)</option>
                <option value="ta">🇮🇳 தமிழ் (Tamil)</option>
                <option value="te">🇮🇳 తెలుగు (Telugu)</option>
                <option value="kn">🇮🇳 ಕನ್ನಡ (Kannada)</option>
                <option value="ml">🇮🇳 മലയാളം (Malayalam)</option>
                <option value="bn">🇮🇳 বাংলা (Bengali)</option>
                <option value="mr">🇮🇳 मराठी (Marathi)</option>
                <option value="gu">🇮🇳 ગુજરાતી (Gujarati)</option>
              </select>
              <span className={styles.langSelectArrow}>▼</span>
            </div>

            {/* Theme Toggle */}
            <button className={styles.iconBtn} onClick={toggleTheme} title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}>
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>

            {/* Notifications (only when logged in) */}
            {showFull && user && (
              <button
                className={`${styles.iconBtn} ${styles.notifBtn}`}
                onClick={() => setShowNotif(!showNotif)}
              >
                🔔
                {unreadCount > 0 && (
                  <span className={styles.badge}>{unreadCount}</span>
                )}
              </button>
            )}

            {/* User Menu */}
            {showFull && user && (
              <div className={styles.userMenu}>
                <button
                  className={styles.avatar}
                  onClick={() => setShowMenu(!showMenu)}
                >
                  <img src={user.photo} alt={user.name} referrerPolicy="no-referrer" />
                </button>
                {showMenu && (
                  <div className={styles.dropdown}>
                    <div className={styles.dropUser}>
                      <img src={user.photo} alt="" />
                      <div>
                        <div className={styles.dropName}>{user.name}</div>
                        <div className={styles.dropEmail}>{user.email}</div>
                      </div>
                    </div>
                    <hr className={styles.dropDivider} />
                    <button className={styles.dropItem} onClick={() => { setShowMenu(false); router.push('/dashboard'); }}>
                      🏠 {t(language, 'dashboard')}
                    </button>
                    <button className={styles.dropItem} onClick={() => { setShowMenu(false); }}>
                      👤 {t(language, 'profile')}
                    </button>
                    <hr className={styles.dropDivider} />
                    <button className={`${styles.dropItem} ${styles.dropLogout}`} onClick={handleLogout}>
                      🚪 {t(language, 'logout')}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Notification Panel */}
      {showNotif && <NotificationPanel onClose={() => setShowNotif(false)} />}

      {/* Overlay for dropdown */}
      {showMenu && <div className={styles.menuOverlay} onClick={() => setShowMenu(false)} />}
    </>
  );
}
