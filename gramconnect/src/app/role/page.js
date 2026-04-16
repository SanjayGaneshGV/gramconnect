'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { t } from '@/lib/translations';
import Navbar from '@/components/Navbar';
import styles from './page.module.css';

const roles = [
  {
    id: 'Farmer',
    icon: '🌾',
    gradient: 'linear-gradient(135deg, #00c6a2, #4facfe)',
    titleTa: 'விவசாயி',
    desc: 'Agricultural schemes, subsidies, Kisan Credit Card, crop insurance & more',
    descTa: 'விவசாய திட்டங்கள், மானியங்கள், கிசான் கிரெடிட் கார்டு மற்றும் பயிர் காப்பீடு',
    tags: ['PM Kisan', 'Crop Insurance', 'Subsidies', 'Kisan Credit'],
    color: '#00c6a2',
    count: '200+ Schemes',
  },
  {
    id: 'Student',
    icon: '🎓',
    gradient: 'linear-gradient(135deg, #6c63ff, #f093fb)',
    titleTa: 'மாணவர்',
    desc: 'Scholarships, NSP, skill training, education loans & career guidance',
    descTa: 'உதவித்தொகை, NSP, திறன் பயிற்சி, கல்வி கடன் மற்றும் வழிகாட்டுதல்',
    tags: ['Scholarships', 'Free Courses', 'Education Loan', 'NSP'],
    color: '#6c63ff',
    count: '150+ Programs',
  },
  {
    id: 'Job Seeker',
    icon: '💼',
    gradient: 'linear-gradient(135deg, #f59e0b, #ff6b6b)',
    titleTa: 'வேலை தேடுபவர்',
    desc: 'MGNREGA, government jobs, private sector openings & skill development',
    descTa: 'MGNREGA, அரசு வேலைகள், தனியார் துறை வேலை வாய்ப்புகள்',
    tags: ['MGNREGA', 'Govt Jobs', 'Skill India', 'Private Sector'],
    color: '#f59e0b',
    count: '10K+ Jobs',
  },
];

export default function RolePage() {
  const { user, role, setRole, profile, authLoading, language } = useUser();
  const router = useRouter();
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);

  // Route guard
  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.replace('/'); return; }
    if (role && profile) { router.replace('/dashboard'); return; }
    if (role && !profile) { router.replace('/onboarding'); return; }
    // Pre-select if role already set
    if (role) setSelected(role);
  }, [user, role, profile, router, authLoading]);

  const handleContinue = () => {
    if (!selected) return;
    setLoading(true);
    setRole(selected);
    setTimeout(() => router.push('/onboarding'), 400);
  };

  if (authLoading) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center' }}>
      <div style={{ fontSize:'2rem', animation:'spin 1s linear infinite' }}>⟳</div>
    </div>
  );

  return (
    <div className={`bg-mesh ${styles.page}`}>
      <Navbar />

      <div className={`container ${styles.wrapper}`}>
        {/* Progress */}
        <div className={styles.header}>
          <div className={styles.stepIndicator}>
            <div className={`${styles.step} ${styles.stepDone}`}>✓</div>
            <div className={styles.stepLine}></div>
            <div className={`${styles.step} ${styles.stepActive}`}>2</div>
            <div className={styles.stepLine}></div>
            <div className={styles.step}>3</div>
          </div>
          <h1 className={styles.title}>{t(language, 'chooseRole')}</h1>
          <p className={styles.subtitle}>{t(language, 'roleDesc')}</p>
        </div>

        {/* Role Cards */}
        <div className={styles.rolesGrid}>
          {roles.map((role) => (
            <button
              key={role.id}
              className={`${styles.roleCard} ${selected === role.id ? styles.roleCardSelected : ''}`}
              onClick={() => setSelected(role.id)}
              id={`role-${role.id.toLowerCase().replace(' ', '-')}`}
            >
              <div className={`${styles.checkmark} ${selected === role.id ? styles.checkmarkActive : ''}`}>✓</div>

              <div className={styles.roleIconWrap} style={{ background: role.gradient }}>
                <span className={styles.roleIcon}>{role.icon}</span>
              </div>

              <h3 className={styles.roleTitle}>{language === 'ta' ? role.titleTa : role.id}</h3>
              <p className={styles.roleDesc}>{language === 'ta' ? role.descTa : role.desc}</p>

              <div className={styles.roleTags}>
                {role.tags.map(tag => (
                  <span key={tag} className={styles.roleTag}>{tag}</span>
                ))}
              </div>

              <div className={styles.roleCount} style={{ color: role.color }}>
                {role.count} available
              </div>
              <div className={styles.roleBar} style={{ background: role.gradient }} />
            </button>
          ))}
        </div>

        {/* CTA */}
        <div className={styles.cta}>
          <button
            className={`btn btn-primary btn-lg ${styles.continueBtn}`}
            onClick={handleContinue}
            disabled={!selected || loading}
            id="role-continue-btn"
          >
            {loading
              ? <><span style={{ animation:'spin 1s linear infinite', display:'inline-block' }}>⟳</span> Setting up...</>
              : <>{t(language, 'continue')} →</>
            }
          </button>
          {!selected && <p className={styles.hint}>👆 Select your role to continue</p>}
        </div>
      </div>
    </div>
  );
}
