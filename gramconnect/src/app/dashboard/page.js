'use client';
import { useState, useEffect, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { useTheme } from '@/context/ThemeContext';
import { t } from '@/lib/translations';
import Navbar from '@/components/Navbar';
import WelcomeModal from '@/components/WelcomeModal';
import VoiceAssistant from '@/components/VoiceAssistant';
import { jobs, schemes, trainingPrograms } from '@/lib/data';
import { startNotificationScheduler, requestNotificationPermission } from '@/lib/notifications';
import styles from './page.module.css';

// ── Dynamic greeting based on time ──
function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

// ── Role-based tag priorities ──
const ROLE_TAGS = {
  Farmer: ['Farmers', 'Agriculture', 'Crop', 'Rural', 'Kisan', 'Subsid'],
  Student: ['Students', 'Education', 'Scholarship', 'Training', 'Learn'],
  'Job Seeker': ['Government', 'Daily Wage', 'Vocational', 'Job-ready', 'Employment'],
};

// ── Score an item's relevance to the user's role + state ──
function scoreItem(item, role, state) {
  let score = 0;
  const roleTags = ROLE_TAGS[role] || [];
  (item.tags || []).forEach(tag => {
    if (roleTags.some(rt => tag.toLowerCase().includes(rt.toLowerCase()))) score += 3;
  });
  if (state && (item.location?.includes(state) || item.ministry?.includes(state))) score += 2;
  if (item.badge === 'hot') score += 1;
  if (item.badge === 'new') score += 0.5;
  return score;
}

// ── Card Component ──
function ItemCard({ item, type, lang }) {
  const { isSaved, toggleSave } = useUser();
  const saved = isSaved(item.id, type);
  const [saving, setSaving] = useState(false);
  const [applyClicked, setApplyClicked] = useState(false);

  const colors = { schemes: '#6c63ff', jobs: '#00c6a2', training: '#f59e0b' };
  const color = colors[type] || '#6c63ff';

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => { toggleSave(item.id, type); setSaving(false); }, 300);
  };

  // ── Open official government registration page ──
  const handleApply = (e) => {
    e.preventDefault();
    if (item.applyUrl) {
      window.open(item.applyUrl, '_blank', 'noopener,noreferrer');
    } else {
      setApplyClicked(true);
      setTimeout(() => setApplyClicked(false), 2000);
    }
  };

  return (
    <div className={styles.itemCard}>
      <div className={styles.cardTop}>
        <div className={styles.cardLogo} style={{ background: `${color}18`, color }}>
          {item.logo}
        </div>
        <div className={styles.cardTopRight}>
          {item.badge === 'hot' && <span className="badge badge-red">🔥 Hot</span>}
          {item.badge === 'new' && <span className="badge badge-green">✨ New</span>}
          <button
            className={`${styles.saveBtn} ${saved ? styles.saveBtnActive : ''}`}
            onClick={handleSave}
            title={saved ? 'Remove from saved' : 'Save this'}
            aria-label={saved ? 'Unsave' : 'Save'}
          >
            {saving ? <span style={{ animation:'spin 0.5s linear infinite', display:'inline-block' }}>⟳</span> : saved ? '❤️' : '🤍'}
          </button>
        </div>
      </div>

      <div className={styles.cardBody}>
        <div className={styles.cardCategory} style={{ color }}>
          {item.category || item.org}
        </div>
        <h3 className={styles.cardTitle}>{item.title}</h3>
        <p className={styles.cardDesc}>{item.description}</p>
      </div>

      <div className={styles.cardMeta}>
        {item.amount  && <span className={styles.metaChip}>💰 {item.amount}</span>}
        {item.salary  && <span className={styles.metaChip}>💰 {item.salary}</span>}
        {item.duration && <span className={styles.metaChip}>⏱️ {item.duration}</span>}
        {item.deadline && <span className={styles.metaChip}>📅 {item.deadline}</span>}
        {item.location && <span className={styles.metaChip}>📍 {item.location}</span>}
        {item.mode     && <span className={styles.metaChip}>📍 {item.mode}</span>}
        {item.fee !== undefined && <span className={styles.metaChip} style={{ color:'#00c6a2', fontWeight:700 }}>{item.fee === 'Free' ? '🆓 Free' : `💳 ${item.fee}`}</span>}
      </div>

      <div className={styles.cardTags}>
        {item.tags?.map(tag => <span key={tag} className={styles.cardTag}>{tag}</span>)}
      </div>

      <div className={styles.cardFooter}>
        {item.beneficiaries && <span className={styles.beneficiaries}>👥 {item.beneficiaries}</span>}
        {item.eligibility && <span className={styles.eligibility} title={item.eligibility}>✅ {item.eligibility.length > 28 ? item.eligibility.slice(0,28)+'…' : item.eligibility}</span>}
        <a
          href="#"
          className={`btn btn-primary btn-sm ${styles.applyBtn} ${applyClicked ? styles.applyClicked : ''}`}
          onClick={handleApply}
          id={`apply-${type}-${item.id}`}
        >
          {applyClicked ? '✅ Applied!' : `${t(lang, 'applyNow')} →`}
        </a>
      </div>
    </div>
  );
}

// ── Filter Chips ──
function FilterChip({ label, active, onClick, color }) {
  return (
    <button
      className={`${styles.filterChip} ${active ? styles.filterChipActive : ''}`}
      onClick={onClick}
      style={active && color ? { background:`${color}18`, borderColor:color, color } : {}}
    >
      {label}
    </button>
  );
}

// ── Empty State ──
function EmptyState({ icon, title, hint, cta, onCta }) {
  return (
    <div className={styles.emptyState}>
      <div className={styles.emptyIcon}>{icon}</div>
      <h3 className={styles.emptyTitle}>{title}</h3>
      <p className={styles.emptyHint}>{hint}</p>
      {cta && <button className="btn btn-primary" style={{ marginTop:'1rem' }} onClick={onCta}>{cta}</button>}
    </div>
  );
}

// ── Section Header ──
function SectionHeader({ title, count, onViewAll, viewAllLabel }) {
  return (
    <div className={styles.sectionHeader}>
      <div>
        <h3 className={styles.sectionTitle}>{title}</h3>
        {count !== undefined && <span className={styles.resultCount}>{count} available</span>}
      </div>
      {onViewAll && (
        <button className={styles.viewAllBtn} onClick={onViewAll}>{viewAllLabel || 'View All →'}</button>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const { user, role, profile, language, savedItems, savedCount, authLoading, logout } = useUser();
  const { theme } = useTheme();
  const router = useRouter();

  const [showWelcome, setShowWelcome] = useState(false);
  const [showVoice, setShowVoice] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeFilters, setActiveFilters] = useState({ category: 'All', badge: 'All', free: false });
  const [liveToast, setLiveToast] = useState(null);
  const [emailToast, setEmailToast] = useState(null);
  const searchRef = useRef(null);

  // ── Auth Guard ──
  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.replace('/'); return; }
    if (!role) { router.replace('/role'); return; }
    if (!profile) { router.replace('/onboarding'); return; }
    const key = `welcome_${user?.uid || user?.email}`;
    if (!sessionStorage.getItem(key)) {
      setShowWelcome(true);
      sessionStorage.setItem(key, '1');
    }
  }, [user, role, profile, router, authLoading]);

  // ── Live Notification System ──
  useEffect(() => {
    if (!user || !role || authLoading) return;
    let cleanup = null;
    const initNotifications = async () => {
      await requestNotificationPermission();
      cleanup = startNotificationScheduler(role, user?.email, 40000);
    };
    initNotifications();

    // Listen for in-app notification events
    const handleInApp = (e) => {
      const notif = e.detail;
      setLiveToast(notif);
      setTimeout(() => setLiveToast(null), 7000);
    };
    const handleEmail = (e) => {
      const { email, title } = e.detail;
      setEmailToast({ email, title });
      setTimeout(() => setEmailToast(null), 5000);
    };
    window.addEventListener('gramconnect-notif', handleInApp);
    window.addEventListener('gramconnect-email', handleEmail);
    return () => {
      if (cleanup) cleanup();
      window.removeEventListener('gramconnect-notif', handleInApp);
      window.removeEventListener('gramconnect-email', handleEmail);
    };
  }, [user, role, authLoading]);

  // ── Dynamic scoring: sort by relevance ──
  const sortedSchemes = useMemo(() =>
    [...schemes].sort((a, b) => scoreItem(b, role, profile?.state) - scoreItem(a, role, profile?.state)),
    [role, profile?.state]
  );
  const sortedJobs = useMemo(() =>
    [...jobs].sort((a, b) => scoreItem(b, role, profile?.state) - scoreItem(a, role, profile?.state)),
    [role, profile?.state]
  );
  const sortedTraining = useMemo(() =>
    [...trainingPrograms].sort((a, b) => scoreItem(b, role, profile?.state) - scoreItem(a, role, profile?.state)),
    [role, profile?.state]
  );

  // ── Recommended: top scorers across all types ──
  const recommended = useMemo(() => {
    const all = [
      ...schemes.map(s => ({ ...s, _type: 'schemes', _score: scoreItem(s, role, profile?.state) })),
      ...jobs.map(j => ({ ...j, _type: 'jobs', _score: scoreItem(j, role, profile?.state) })),
      ...trainingPrograms.map(tp => ({ ...tp, _type: 'training', _score: scoreItem(tp, role, profile?.state) })),
    ];
    return all.sort((a, b) => b._score - a._score).slice(0, 6);
  }, [role, profile?.state]);

  // ── Filter by badge ──
  const applyFilters = (items) => {
    let res = [...items];
    if (activeFilters.badge !== 'All') res = res.filter(i => i.badge === activeFilters.badge.toLowerCase());
    if (activeFilters.free) res = res.filter(i => i.fee === 'Free');
    return res;
  };

  // ── Search across all data ──
  const searchAll = (query) => {
    const q = query.toLowerCase();
    const match = (item) =>
      item.title?.toLowerCase().includes(q) ||
      item.description?.toLowerCase().includes(q) ||
      item.category?.toLowerCase().includes(q) ||
      item.org?.toLowerCase().includes(q) ||
      item.ministry?.toLowerCase().includes(q) ||
      item.tags?.some(tag => tag.toLowerCase().includes(q));
    return {
      schemes: schemes.filter(match),
      jobs: jobs.filter(match),
      training: trainingPrograms.filter(match),
    };
  };

  const searchResults = search.length >= 2 ? searchAll(search) : null;
  const totalSearch = searchResults ? searchResults.schemes.length + searchResults.jobs.length + searchResults.training.length : 0;

  // ── Saved items ──
  const savedSchemes = schemes.filter(s => savedItems[`schemes-${s.id}`]);
  const savedJobs = jobs.filter(j => savedItems[`jobs-${j.id}`]);
  const savedTraining = trainingPrograms.filter(t => savedItems[`training-${t.id}`]);
  const totalSaved = savedSchemes.length + savedJobs.length + savedTraining.length;

  const TABS = [
    { id: 'all', icon: '🏠', label: t(language, 'dashboard'), count: null },
    { id: 'schemes', icon: '📋', label: t(language, 'schemes'), count: schemes.length },
    { id: 'jobs', icon: '💼', label: t(language, 'jobs'), count: jobs.length },
    { id: 'training', icon: '🎓', label: t(language, 'training'), count: trainingPrograms.length },
    { id: 'saved', icon: '❤️', label: t(language, 'saved'), count: totalSaved },
  ];

  const roleInfo = {
    Farmer:     { emoji: '🌾', color: '#00c6a2', tip: 'Tip: Check PM Kisan installment dates in your notifications!' },
    Student:    { emoji: '🎓', color: '#6c63ff', tip: 'Tip: NSP Scholarship deadline is 31 Oct 2026 — apply early!' },
    'Job Seeker':{ emoji: '💼', color: '#f59e0b', tip: 'Tip: MGNREGA registration is open — ₹309/day guaranteed work.' },
  };
  const ri = roleInfo[role] || roleInfo.Farmer;

  if (authLoading || !user) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg-primary)' }}>
      <div style={{ textAlign:'center' }}>
        <div style={{ fontSize:'2.5rem', animation:'spin 1s linear infinite' }}>⟳</div>
        <div style={{ color:'var(--text-muted)', marginTop:'1rem' }}>Loading...</div>
      </div>
    </div>
  );

  return (
    <>
      {showWelcome && <WelcomeModal onClose={() => setShowWelcome(false)} />}
      {showVoice && <VoiceAssistant onClose={() => setShowVoice(false)} />}

      {/* Live In-App Notification Toast */}
      {liveToast && (
        <div className={styles.liveToast} onClick={() => { setLiveToast(null); setActiveTab(liveToast.tab||'all'); }}>
          <div className={styles.toastIcon}>🔔</div>
          <div className={styles.toastContent}>
            <div className={styles.toastTitle}>{liveToast.title}</div>
            <div className={styles.toastBody}>{liveToast.body}</div>
          </div>
          <button className={styles.toastClose} onClick={e => { e.stopPropagation(); setLiveToast(null); }}>✕</button>
        </div>
      )}

      {/* Email Sent Confirmation Toast */}
      {emailToast && (
        <div className={`${styles.liveToast} ${styles.emailToast}`}>
          <div className={styles.toastIcon}>📧</div>
          <div className={styles.toastContent}>
            <div className={styles.toastTitle}>Email notification sent!</div>
            <div className={styles.toastBody}>To: {emailToast.email}</div>
          </div>
          <button className={styles.toastClose} onClick={() => setEmailToast(null)}>✕</button>
        </div>
      )}

      <div className={`bg-mesh ${styles.page}`}>
        <Navbar showFull={true} />

        <div className={styles.layout}>
          {/* ────── Sidebar ────── */}
          <aside className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : ''}`}>
            {/* User card */}
            <div className={styles.userCard}>
              <div className={styles.userAvatarWrap}>
                <img
                  src={user?.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}&background=6c63ff&color=fff`}
                  alt={user?.name}
                  className={styles.userAvatar}
                  referrerPolicy="no-referrer"
                />
                <div className={styles.userOnline} />
              </div>
              <div className={styles.userName}>{user?.name}</div>
              <div className={styles.userRole} style={{ color: ri.color }}>
                {ri.emoji} {role}
              </div>
              {profile && (
                <div className={styles.userLocation}>📍 {profile.village ? `${profile.village}, ` : ''}{profile.district}, {profile.state}</div>
              )}
              {profile?.age && (
                <div className={styles.userAge}>🎂 {profile.age} years old</div>
              )}
            </div>

            {/* Navigation */}
            <nav className={styles.sideNav}>
              {TABS.map(tab => (
                <button
                  key={tab.id}
                  className={`${styles.navItem} ${activeTab === tab.id && !search ? styles.navItemActive : ''}`}
                  onClick={() => { setActiveTab(tab.id); setSearch(''); setSidebarOpen(false); }}
                  id={`nav-${tab.id}`}
                >
                  <span className={styles.navIcon}>{tab.icon}</span>
                  <span className={styles.navLabel}>{tab.label}</span>
                  {tab.id === 'saved' && totalSaved > 0
                    ? <span className={`${styles.navBadge} ${styles.navBadgeRed}`}>{totalSaved}</span>
                    : tab.count !== null
                      ? <span className={styles.navBadge}>{tab.count}</span>
                      : null
                  }
                </button>
              ))}

              <div className={styles.navDivider} />

              <button
                className={styles.navItem}
                onClick={() => { setShowVoice(true); setSidebarOpen(false); }}
                id="nav-ai"
              >
                <span className={styles.navIcon}>🤖</span>
                <span className={styles.navLabel}>AI Assistant</span>
                <span className={styles.navBadgeNew}>AI</span>
              </button>
            </nav>

            {/* Role tip */}
            <div className={styles.roleTip} style={{ borderColor: `${ri.color}40` }}>
              <div className={styles.tipEmoji}>{ri.emoji}</div>
              <div className={styles.tipText}>{ri.tip}</div>
            </div>

            {/* Edit profile shortcut */}
            <button
              className={styles.editProfile}
              onClick={() => router.push('/onboarding')}
            >
              ✏️ Edit Profile
            </button>
          </aside>

          {sidebarOpen && (
            <div className={styles.sidebarOverlay} onClick={() => setSidebarOpen(false)} />
          )}

          {/* ────── Main ────── */}
          <main className={styles.main}>
            {/* Top bar */}
            <div className={styles.topBar}>
              <button className={styles.menuToggle} onClick={() => setSidebarOpen(s => !s)}>☰</button>
              <div className={styles.searchWrap}>
                <span className={styles.searchIcon}>🔍</span>
                <input
                  ref={searchRef}
                  className={styles.searchInput}
                  placeholder={t(language, 'search')}
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  id="main-search"
                />
                {search && (
                  <button className={styles.searchClear} onClick={() => setSearch('')}>✕</button>
                )}
              </div>
              <button
                className={styles.aiBubble}
                onClick={() => setShowVoice(true)}
                id="open-voice-btn"
                title="Ask AI Assistant"
              >
                🤖
              </button>
            </div>

            {/* ── SEARCH RESULTS ── */}
            {search.length >= 2 && (
              <div className={styles.section}>
                <SectionHeader
                  title={`Search: "${search}"`}
                  count={totalSearch}
                  onViewAll={totalSearch > 0 ? () => setSearch('') : undefined}
                  viewAllLabel="Clear"
                />
                {totalSearch === 0 && (
                  <EmptyState icon="🔍" title="No results found" hint={`Try "farming", "scholarship", "job", or "training"`} />
                )}
                {searchResults.schemes.length > 0 && <>
                  <div className={styles.groupLabel}>📋 Schemes ({searchResults.schemes.length})</div>
                  <div className={styles.cardsGrid}>
                    {searchResults.schemes.map(item => <ItemCard key={item.id} item={item} type="schemes" lang={language} />)}
                  </div>
                </>}
                {searchResults.jobs.length > 0 && <>
                  <div className={styles.groupLabel}>💼 Jobs ({searchResults.jobs.length})</div>
                  <div className={styles.cardsGrid}>
                    {searchResults.jobs.map(item => <ItemCard key={item.id} item={item} type="jobs" lang={language} />)}
                  </div>
                </>}
                {searchResults.training.length > 0 && <>
                  <div className={styles.groupLabel}>🎓 Training ({searchResults.training.length})</div>
                  <div className={styles.cardsGrid}>
                    {searchResults.training.map(item => <ItemCard key={item.id} item={item} type="training" lang={language} />)}
                  </div>
                </>}
              </div>
            )}

            {/* ── HOME / ALL tab ── */}
            {!search && activeTab === 'all' && (
              <div className={styles.allContent}>
                {/* Welcome banner */}
                <div className={styles.welcomeBanner} style={{ '--role-color': ri.color }}>
                  <div className={styles.welcomeLeft}>
                    <div className={styles.welcomeGreeting}>
                      {getGreeting()}, <strong>{user?.name?.split(' ')[0]}</strong>! {ri.emoji}
                    </div>
                    <div className={styles.welcomeSub}>
                      {profile
                        ? `Showing ${role.toLowerCase()} opportunities in ${profile.district}, ${profile.state} · ${profile.age} yrs`
                        : `Personalized opportunities for ${role}s`}
                    </div>
                  </div>
                  <div className={styles.welcomeStats}>
                    <div className={styles.wStat}><span className={styles.wStatVal}>{recommended.length}</span><span className={styles.wStatLabel}>For You</span></div>
                    <div className={styles.wStat}><span className={styles.wStatVal}>{totalSaved}</span><span className={styles.wStatLabel}>Saved</span></div>
                  </div>
                </div>

                {/* Quick stat cards */}
                <div className={styles.quickStats}>
                  {[
                    { icon:'📋', label:t(language,'schemes'), val:schemes.length, color:'#6c63ff', tab:'schemes' },
                    { icon:'💼', label:t(language,'jobs'), val:jobs.length, color:'#00c6a2', tab:'jobs' },
                    { icon:'🎓', label:t(language,'training'), val:trainingPrograms.length, color:'#f59e0b', tab:'training' },
                    { icon:'❤️', label:t(language,'saved'), val:totalSaved, color:'#ff6b6b', tab:'saved' },
                  ].map(s => (
                    <button key={s.tab} className={styles.qStatCard} onClick={() => setActiveTab(s.tab)} style={{ '--c': s.color }}>
                      <span className={styles.qStatIcon}>{s.icon}</span>
                      <span className={styles.qStatVal}>{s.val}</span>
                      <span className={styles.qStatLabel}>{s.label}</span>
                    </button>
                  ))}
                </div>

                {/* Recommended */}
                <div className={styles.section}>
                  <SectionHeader
                    title={`⭐ ${t(language, 'recommended')}`}
                    onViewAll={() => setActiveTab('schemes')}
                    viewAllLabel={t(language, 'viewAll') + ' →'}
                  />
                  <p className={styles.dynamicNote}>
                    🎯 Ranked by relevance for <strong>{role}s</strong>
                    {profile?.state ? ` in <strong>${profile.state}</strong>` : ''}
                  </p>
                  <div className={styles.cardsGrid}>
                    {recommended.map((item, i) => (
                      <ItemCard key={`${item._type}-${item.id}`} item={item} type={item._type} lang={language} />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── SCHEMES tab ── */}
            {!search && activeTab === 'schemes' && (
              <div className={styles.section}>
                <SectionHeader title={`📋 ${t(language, 'schemes')}`} count={schemes.length} />
                <div className={styles.filterRow}>
                  {['All','hot','new'].map(f => (
                    <FilterChip key={f} label={f==='All'?'All':f==='hot'?'🔥 Hot':'✨ New'}
                      active={activeFilters.badge===f}
                      onClick={() => setActiveFilters(p=>({...p,badge:f}))}
                      color="#6c63ff"
                    />
                  ))}
                </div>
                <div className={styles.cardsGrid}>
                  {applyFilters(sortedSchemes).map(item => <ItemCard key={item.id} item={item} type="schemes" lang={language} />)}
                </div>
                {applyFilters(sortedSchemes).length === 0 && (
                  <EmptyState icon="📋" title="No schemes match this filter" hint="Try clearing the filters" cta="Clear Filters" onCta={() => setActiveFilters(p=>({...p,badge:'All'}))} />
                )}
              </div>
            )}

            {/* ── JOBS tab ── */}
            {!search && activeTab === 'jobs' && (
              <div className={styles.section}>
                <SectionHeader title={`💼 ${t(language, 'jobs')}`} count={jobs.length} />
                <div className={styles.filterRow}>
                  {['All','hot','new'].map(f => (
                    <FilterChip key={f} label={f==='All'?'All':f==='hot'?'🔥 Hot':'✨ New'}
                      active={activeFilters.badge===f}
                      onClick={() => setActiveFilters(p=>({...p,badge:f}))}
                      color="#00c6a2"
                    />
                  ))}
                </div>
                {profile?.state && (
                  <div className={styles.locationNote}>
                    📍 Showing jobs relevant to <strong>{profile.state}</strong> first
                  </div>
                )}
                <div className={styles.cardsGrid}>
                  {applyFilters(sortedJobs).map(item => <ItemCard key={item.id} item={item} type="jobs" lang={language} />)}
                </div>
              </div>
            )}

            {/* ── TRAINING tab ── */}
            {!search && activeTab === 'training' && (
              <div className={styles.section}>
                <SectionHeader title={`🎓 ${t(language, 'training')}`} count={trainingPrograms.length} />
                <div className={styles.filterRow}>
                  {['All','hot','new'].map(f => (
                    <FilterChip key={f} label={f==='All'?'All':f==='hot'?'🔥 Hot':'✨ New'}
                      active={activeFilters.badge===f}
                      onClick={() => setActiveFilters(p=>({...p,badge:f}))}
                      color="#f59e0b"
                    />
                  ))}
                  <FilterChip
                    label="🆓 Free Only"
                    active={activeFilters.free}
                    onClick={() => setActiveFilters(p=>({...p,free:!p.free}))}
                    color="#f59e0b"
                  />
                </div>
                <div className={styles.cardsGrid}>
                  {applyFilters(sortedTraining).map(item => <ItemCard key={item.id} item={item} type="training" lang={language} />)}
                </div>
              </div>
            )}

            {/* ── SAVED tab ── */}
            {!search && activeTab === 'saved' && (
              <div className={styles.section}>
                <SectionHeader title={`❤️ ${t(language, 'saved')}`} count={totalSaved} />
                {totalSaved === 0 ? (
                  <EmptyState
                    icon="🤍"
                    title="Nothing saved yet"
                    hint="Tap the heart 🤍 on any card to save it for later"
                    cta="Browse All →"
                    onCta={() => setActiveTab('all')}
                  />
                ) : (
                  <>
                    {savedSchemes.length > 0 && <>
                      <div className={styles.groupLabel}>📋 Schemes ({savedSchemes.length})</div>
                      <div className={styles.cardsGrid}>
                        {savedSchemes.map(item => <ItemCard key={item.id} item={item} type="schemes" lang={language} />)}
                      </div>
                    </>}
                    {savedJobs.length > 0 && <>
                      <div className={styles.groupLabel}>💼 Jobs ({savedJobs.length})</div>
                      <div className={styles.cardsGrid}>
                        {savedJobs.map(item => <ItemCard key={item.id} item={item} type="jobs" lang={language} />)}
                      </div>
                    </>}
                    {savedTraining.length > 0 && <>
                      <div className={styles.groupLabel}>🎓 Training ({savedTraining.length})</div>
                      <div className={styles.cardsGrid}>
                        {savedTraining.map(item => <ItemCard key={item.id} item={item} type="training" lang={language} />)}
                      </div>
                    </>}
                  </>
                )}
              </div>
            )}
          </main>
        </div>
      </div>
    </>
  );
}
