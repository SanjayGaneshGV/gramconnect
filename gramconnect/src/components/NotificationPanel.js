'use client';
import { useState } from 'react';
import { useUser } from '@/context/UserContext';
import { useTheme } from '@/context/ThemeContext';
import { t } from '@/lib/translations';
import styles from './NotificationPanel.module.css';

const typeIcon = { scheme: '📋', job: '💼', training: '🎓' };
const typeColor = { scheme: 'badge-purple', job: 'badge-green', training: 'badge-orange' };

export default function NotificationPanel({ onClose }) {
  const { notifications, markAllRead, unreadCount, language } = useUser();

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.panel} onClick={e => e.stopPropagation()}>
        <div className={styles.header}>
          <div className={styles.headerTitle}>
            <span>🔔</span>
            <span>{t(language, 'notifications')}</span>
            {unreadCount > 0 && <span className={styles.countBadge}>{unreadCount}</span>}
          </div>
          {unreadCount > 0 && (
            <button className={styles.markRead} onClick={markAllRead}>
              {t(language, 'markAllRead')}
            </button>
          )}
        </div>

        <div className={styles.list}>
          {notifications.map(n => (
            <div key={n.id} className={`${styles.item} ${!n.read ? styles.unread : ''}`}>
              <div className={styles.icon}>{typeIcon[n.type]}</div>
              <div className={styles.content}>
                <div className={styles.title}>{n.title}</div>
                <div className={styles.desc}>{n.desc}</div>
                <div className={styles.meta}>
                  <span className={`badge ${typeColor[n.type]}`}>{n.type}</span>
                  <span className={styles.time}>{n.time}</span>
                </div>
              </div>
              {!n.read && <div className={styles.dot}></div>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
