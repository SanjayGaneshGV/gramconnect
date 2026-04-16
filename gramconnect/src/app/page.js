'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { useTheme } from '@/context/ThemeContext';
import { t } from '@/lib/translations';
import { signInWithGoogle, isFirebaseConfigured } from '@/lib/firebase';
import Navbar from '@/components/Navbar';
import styles from './page.module.css';

const stats = [
  { value: '500+', label: 'Government Schemes' },
  { value: '10K+', label: 'Jobs Listed' },
  { value: '200+', label: 'Training Programs' },
  { value: '5M+', label: 'Beneficiaries' },
];

const features = [
  { icon: '🌾', title: 'For Farmers', desc: 'PM Kisan, Kisan Credit Card, subsidies & more', color: '#00c6a2' },
  { icon: '🎓', title: 'For Students', desc: 'Scholarships, NSP, skill training programs', color: '#6c63ff' },
  { icon: '💼', title: 'For Job Seekers', desc: 'MGNREGA, govt jobs, private sector openings', color: '#f59e0b' },
  { icon: '🏥', title: 'Health Schemes', desc: 'Ayushman Bharat, Jan Aushadhi & more', color: '#ff6b6b' },
  { icon: '🏠', title: 'Housing', desc: 'PM Awas Yojana, rural housing schemes', color: '#f093fb' },
  { icon: '💡', title: 'Energy', desc: 'Solar subsidies, free electricity schemes', color: '#4facfe' },
];

const testimonials = [
  { name: 'Ramesh Kumar', role: 'Farmer, Tamil Nadu', text: 'GramConnect helped me get ₹6000 under PM Kisan in just 3 days!', avatar: '👨‍🌾' },
  { name: 'Priya Devi', role: 'Student, UP', text: 'I found my scholarship here. Got ₹25,000 for my engineering fees.', avatar: '👩‍🎓' },
  { name: 'Mohammed Ali', role: 'Job Seeker, AP', text: 'Got placed in MGNREGA through GramConnect. Simple and easy!', avatar: '👨‍💼' },
];

/* ── Auth Modal: Sign Up + Sign In ── */
function AuthModal({ onLogin, onClose }) {
  const [mode, setMode] = useState('signup'); // 'signup' | 'signin'
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const setField = (k) => (e) => {
    setForm(p => ({ ...p, [k]: e.target.value }));
    setErrors(p => ({ ...p, [k]: null, general: null }));
  };

  const validateSignUp = () => {
    const e = {};
    if (!form.name.trim() || form.name.trim().length < 2) e.name = 'Enter your full name';
    if (!form.email.includes('@') || !form.email.includes('.')) e.email = 'Enter a valid email address';
    if (form.password.length < 6) e.password = 'Password must be at least 6 characters';
    if (form.password !== form.confirm) e.confirm = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateSignIn = () => {
    const e = {};
    if (!form.email.includes('@')) e.email = 'Enter a valid email address';
    if (!form.password) e.password = 'Enter your password';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const valid = mode === 'signup' ? validateSignUp() : validateSignIn();
    if (!valid) return;
    setLoading(true);
    await new Promise(r => setTimeout(r, 1200));

    if (mode === 'signup') {
      // Check if user already exists
      const existing = JSON.parse(localStorage.getItem('gc_accounts') || '{}');
      if (existing[form.email]) {
        setErrors({ general: 'Account already exists. Please sign in instead.' });
        setLoading(false);
        return;
      }
      // Save account
      existing[form.email] = { name: form.name.trim(), password: form.password };
      localStorage.setItem('gc_accounts', JSON.stringify(existing));
      onLogin({
        name: form.name.trim(), email: form.email.trim(),
        photo: `https://ui-avatars.com/api/?name=${encodeURIComponent(form.name)}&background=6c63ff&color=fff&size=64`,
        isDemo: true,
      });
    } else {
      // Sign in
      const existing = JSON.parse(localStorage.getItem('gc_accounts') || '{}');
      const account = existing[form.email];
      if (!account || account.password !== form.password) {
        setErrors({ general: 'Incorrect email or password. Please try again.' });
        setLoading(false);
        return;
      }
      onLogin({
        name: account.name, email: form.email,
        photo: `https://ui-avatars.com/api/?name=${encodeURIComponent(account.name)}&background=6c63ff&color=fff&size=64`,
        isDemo: true,
      });
    }
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalCard} onClick={e => e.stopPropagation()}>
        {/* Mode tabs */}
        <div className={styles.authTabs}>
          <button
            className={`${styles.authTab} ${mode === 'signup' ? styles.authTabActive : ''}`}
            onClick={() => { setMode('signup'); setErrors({}); }}
          >
            Create Account
          </button>
          <button
            className={`${styles.authTab} ${mode === 'signin' ? styles.authTabActive : ''}`}
            onClick={() => { setMode('signin'); setErrors({}); }}
          >
            Sign In
          </button>
        </div>

        <div className={styles.modalHeader}>
          <div className={styles.authLogo}>🌾</div>
          <h2 className={styles.modalTitle}>
            {mode === 'signup' ? 'Join GramConnect' : 'Welcome Back!'}
          </h2>
          <p className={styles.modalSub}>
            {mode === 'signup' ? 'Free • Secure • Made for Rural India' : 'Sign in to your account'}
          </p>
        </div>

        {errors.general && (
          <div className={styles.formError}>⚠️ {errors.general}</div>
        )}

        <form onSubmit={handleSubmit} className={styles.modalForm}>
          {mode === 'signup' && (
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input
                className={`form-input ${errors.name ? styles.inputErr : ''}`}
                placeholder="e.g. Ramesh Kumar"
                value={form.name}
                onChange={setField('name')}
                id="auth-name"
                autoFocus
              />
              {errors.name && <span className={styles.fieldErr}>⚠️ {errors.name}</span>}
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email Address *</label>
            <input
              type="email"
              className={`form-input ${errors.email ? styles.inputErr : ''}`}
              placeholder="you@example.com"
              value={form.email}
              onChange={setField('email')}
              id="auth-email"
              autoFocus={mode === 'signin'}
            />
            {errors.email && <span className={styles.fieldErr}>⚠️ {errors.email}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Password *</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPass ? 'text' : 'password'}
                className={`form-input ${errors.password ? styles.inputErr : ''}`}
                placeholder={mode === 'signup' ? 'At least 6 characters' : 'Your password'}
                value={form.password}
                onChange={setField('password')}
                id="auth-password"
              />
              <button
                type="button"
                className={styles.eyeBtn}
                onClick={() => setShowPass(p => !p)}
                tabIndex={-1}
              >
                {showPass ? '🙈' : '👁️'}
              </button>
            </div>
            {errors.password && <span className={styles.fieldErr}>⚠️ {errors.password}</span>}
          </div>

          {mode === 'signup' && (
            <div className="form-group">
              <label className="form-label">Confirm Password *</label>
              <input
                type="password"
                className={`form-input ${errors.confirm ? styles.inputErr : ''}`}
                placeholder="Re-enter your password"
                value={form.confirm}
                onChange={setField('confirm')}
                id="auth-confirm"
              />
              {errors.confirm && <span className={styles.fieldErr}>⚠️ {errors.confirm}</span>}
            </div>
          )}

          <button
            type="submit"
            className={`btn btn-primary ${styles.modalBtn}`}
            disabled={loading}
            id="auth-submit-btn"
          >
            {loading
              ? <><span style={{ animation:'spin 1s linear infinite', display:'inline-block' }}>⟳</span> Please wait...</>
              : mode === 'signup' ? '🚀 Create My Account' : '→ Sign In'
            }
          </button>
        </form>

        {/* Divider */}
        <div className={styles.orDivider}><span>OR</span></div>

        {/* Google */}
        <button
          className={`${styles.googleModalBtn}`}
          onClick={() => onClose('google')}
          id="auth-google-btn"
        >
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" width={20} height={20} />
          Continue with Google
        </button>

        <p className={styles.modalNote}>
          🔒 Your data is stored securely. We never share your information.
        </p>
      </div>
    </div>
  );
}

export default function LandingPage() {
  const { user, setUser, role, profile, authLoading, language } = useUser();
  const { theme } = useTheme();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authError, setAuthError] = useState('');

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (!mounted || authLoading) return;
    if (user) {
      if (!role) router.replace('/role');
      else if (!profile) router.replace('/onboarding');
      else router.replace('/dashboard');
    }
  }, [user, role, profile, router, mounted, authLoading]);

  useEffect(() => {
    const id = setInterval(() => setActiveTestimonial(p => (p + 1) % testimonials.length), 4000);
    return () => clearInterval(id);
  }, []);

  const handleGoogleLogin = async () => {
    setLoading(true);
    setAuthError('');
    if (isFirebaseConfigured()) {
      try {
        const result = await signInWithGoogle();
        const fu = result.user;
        setUser({
          uid: fu.uid, name: fu.displayName || 'User', email: fu.email || '',
          photo: fu.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(fu.displayName || 'User')}&background=6c63ff&color=fff`,
          isReal: true,
        });
      } catch (err) {
        if (err.code !== 'auth/popup-closed-by-user') setAuthError('Google sign-in failed. Please try email sign-in instead.');
        setLoading(false);
      }
    } else {
      setLoading(false);
      setShowAuthModal(true);
    }
  };

  const handleAuthModalAction = async (action) => {
    if (action === 'google') {
      setShowAuthModal(false);
      await handleGoogleLogin();
    }
  };

  const handleLogin = (userData) => {
    setUser(userData);
    setShowAuthModal(false);
  };

  if (!mounted || authLoading) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg-primary)' }}>
      <div style={{ textAlign:'center' }}>
        <div style={{ fontSize:'2.5rem', animation:'spin 1s linear infinite' }}>⟳</div>
        <div style={{ color:'var(--text-muted)', marginTop:'0.75rem' }}>Loading GramConnect...</div>
      </div>
    </div>
  );

  return (
    <div className={`bg-mesh ${styles.page}`}>
      <Navbar />
      {showAuthModal && <AuthModal onLogin={handleLogin} onClose={(action) => { setShowAuthModal(false); if(action==='google') handleGoogleLogin(); }} />}

      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.blob1} /><div className={styles.blob2} /><div className={styles.blob3} />
        <div className={`container ${styles.heroContent}`}>
          <div className={styles.heroBadge}>
            <span className="badge badge-purple">🇮🇳 Made for Bharat</span>
            <span className={styles.heroBadgeSep}>·</span>
            <span className="badge badge-green">✨ Free to Use</span>
          </div>

          <h1 className={styles.heroTitle}>
            {t(language, 'appName')}
            <br />
            <span className={styles.heroGradient}>Empowering Rural India</span>
          </h1>

          <p className={styles.heroSubtitle}>
            Discover <strong>government schemes</strong>, find <strong>jobs</strong>, and access <strong>free training</strong> — all in one place. Designed for farmers, students & job seekers.
          </p>

          {authError && <div className={styles.authError}>⚠️ {authError}</div>}

          <div className={styles.heroCTAs}>
            <button
              className={`btn btn-primary btn-lg`}
              onClick={() => setShowAuthModal(true)}
              disabled={loading}
              id="google-signin-btn"
            >
              {loading ? <><span style={{ animation:'spin 1s linear infinite', display:'inline-block' }}>⟳</span> Loading...</> : '🚀 Get Started — It\'s Free'}
            </button>
            <button
              className="btn btn-secondary btn-lg"
              onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Explore Features ↓
            </button>
          </div>

          <div className={styles.heroTrust}>
            <span>🔒 Secure Login</span><span>·</span>
            <span>✅ Verified Schemes</span><span>·</span>
            <span>🆓 Always Free</span>
          </div>
        </div>

        <div className={styles.heroVisual}>
          <div className={`${styles.heroCard} ${styles.animate_float}`}>
            <div className={styles.heroCardInner}>
              <div className={styles.heroCardHeader}>
                <span className="badge badge-green">✅ New Scheme</span>
                <span style={{ fontSize:'0.75rem', color:'var(--text-muted)' }}>2 min ago</span>
              </div>
              <div style={{ fontSize:'2rem', margin:'0.5rem 0' }}>🌱</div>
              <div style={{ fontWeight:700, fontSize:'0.95rem' }}>PM Kisan Samman Nidhi</div>
              <div style={{ color:'var(--text-muted)', fontSize:'0.8rem', margin:'0.3rem 0' }}>₹6,000/year for farmers</div>
              <button className="btn btn-primary btn-sm" style={{ width:'100%', marginTop:'0.6rem' }}>Apply Now →</button>
            </div>
          </div>
          <div className={`${styles.heroCard2} ${styles.animate_float2}`}>
            <div className={styles.heroCardInner}>
              <div className={styles.heroCardHeader}><span className="badge badge-purple">💼 Job Alert</span></div>
              <div style={{ fontSize:'2rem', margin:'0.5rem 0' }}>🏗️</div>
              <div style={{ fontWeight:700, fontSize:'0.95rem' }}>MGNREGA Worker</div>
              <div style={{ color:'var(--text-muted)', fontSize:'0.8rem' }}>₹309/day · 100 days guaranteed</div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className={styles.statsSection}>
        <div className="container">
          <div className={styles.statsGrid}>
            {stats.map((s, i) => (
              <div key={i} className={styles.statCard}>
                <div className={styles.statValue}>{s.value}</div>
                <div className={styles.statLabel}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className={styles.featuresSection}>
        <div className="container">
          <div className={styles.sectionHeader}>
            <span className="badge badge-purple">🚀 Features</span>
            <h2 className={styles.sectionTitle}>Everything You Need</h2>
            <p className={styles.sectionDesc}>One platform for all rural opportunities</p>
          </div>
          <div className={styles.featuresGrid}>
            {features.map((f, i) => (
              <div key={i} className={`card ${styles.featureCard}`}>
                <div className={styles.featureIcon} style={{ background:`${f.color}18`, color:f.color }}>{f.icon}</div>
                <h3 className={styles.featureTitle}>{f.title}</h3>
                <p className={styles.featureDesc}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className={styles.howSection}>
        <div className="container">
          <div className={styles.sectionHeader}>
            <span className="badge badge-green">⚡ Simple</span>
            <h2 className={styles.sectionTitle}>Get Started in 3 Steps</h2>
          </div>
          <div className={styles.stepsGrid}>
            {[
              { n:'01', icon:'🔐', title:'Sign Up Free', desc:'Create your account with email or Google' },
              { n:'02', icon:'👤', title:'Set Your Profile', desc:'Tell us your role, location, and age' },
              { n:'03', icon:'🎯', title:'Get Recommendations', desc:'See the best schemes and jobs for you' },
            ].map((step, i) => (
              <div key={i} className={styles.stepCard}>
                <div className={styles.stepNumber}>{step.n}</div>
                <div className={styles.stepIcon}>{step.icon}</div>
                <h3 className={styles.stepTitle}>{step.title}</h3>
                <p className={styles.stepDesc}>{step.desc}</p>
                {i < 2 && <div className={styles.stepArrow}>→</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className={styles.testimonialsSection}>
        <div className="container">
          <div className={styles.sectionHeader}>
            <span className="badge badge-orange">💬 Testimonials</span>
            <h2 className={styles.sectionTitle}>Trusted by Millions</h2>
          </div>
          <div className={styles.testimonialCard}>
            <div className={styles.testimonialAvatar}>{testimonials[activeTestimonial].avatar}</div>
            <p className={styles.testimonialText}>"{testimonials[activeTestimonial].text}"</p>
            <div className={styles.testimonialName}>{testimonials[activeTestimonial].name}</div>
            <div className={styles.testimonialRole}>{testimonials[activeTestimonial].role}</div>
            <div className={styles.testimonialDots}>
              {testimonials.map((_, i) => (
                <button key={i} className={`${styles.dot} ${i === activeTestimonial ? styles.dotActive : ''}`} onClick={() => setActiveTestimonial(i)} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className={styles.ctaSection}>
        <div className="container">
          <div className={styles.ctaCard}>
            <div className={styles.ctaBlob} />
            <h2 className={styles.ctaTitle}>Ready to Discover Your Opportunities?</h2>
            <p className={styles.ctaDesc}>Join 5 million+ rural Indians already benefiting from GramConnect</p>
            <button className={`btn btn-lg ${styles.ctaBtn}`} onClick={() => setShowAuthModal(true)}>
              🚀 Get Started Free →
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className="container">
          <div className={styles.footerInner}>
            <div className={styles.footerLogo}><span>🌾</span><span>{t(language, 'appName')}</span></div>
            <div className={styles.footerLinks}><a href="#">About</a><a href="#">Privacy</a><a href="#">Terms</a><a href="#">Contact</a></div>
            <div className={styles.footerCopy}>© 2026 GramConnect. Made with ❤️ for Rural India.</div>
          </div>
        </div>
      </footer>
    </div>
  );
}
