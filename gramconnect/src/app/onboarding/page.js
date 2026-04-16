'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { t } from '@/lib/translations';
import Navbar from '@/components/Navbar';
import { allStates, getDistricts, getVillages } from '@/lib/locationData';
import styles from './page.module.css';

export default function OnboardingPage() {
  const { user, role, setProfile, profile, authLoading, language } = useUser();
  const router = useRouter();

  const [form, setForm] = useState({
    name: '',
    dob: '',
    age: '',
    state: '',
    district: '',
    village: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [districts, setDistricts] = useState([]);
  const [villages, setVillages] = useState([]);
  const [step, setStep] = useState(1);

  // Route guard + pre-fill name from Google
  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.replace('/'); return; }
    if (!role) { router.replace('/role'); return; }
    if (profile) { router.replace('/dashboard'); return; }
    // Pre-fill name from Google account
    if (user.name && !form.name) {
      setForm(f => ({ ...f, name: user.name }));
    }
  }, [user, role, profile, router, authLoading]);

  // Auto-calculate age from DOB but allow user to edit
  useEffect(() => {
    if (!form.dob) return;
    const dob = new Date(form.dob);
    const today = new Date();
    let calculatedAge = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) calculatedAge--;
    
    if (calculatedAge >= 0 && calculatedAge <= 120) {
      setForm(f => ({ ...f, age: String(calculatedAge) }));
    }
  }, [form.dob]);

  // Cascading dropdowns
  useEffect(() => {
    setDistricts(getDistricts(form.state));
    setForm(f => ({ ...f, district: '', village: '' }));
    setVillages([]);
  }, [form.state]);

  useEffect(() => {
    setVillages(getVillages(form.state, form.district));
    setForm(f => ({ ...f, village: '' }));
  }, [form.district]);

  const setField = (key) => (e) => {
    setForm(f => ({ ...f, [key]: e.target.value }));
    setErrors(err => ({ ...err, [key]: null }));
  };

  const validateStep1 = () => {
    const e = {};
    if (!form.name.trim() || form.name.trim().length < 2)
      e.name = 'Please enter your full name (at least 2 characters)';
    
    // We allow either DOB or AGE or both, but at least Age is required, or DOB is required to calculate Age.
    if (!form.dob && !form.age) {
       e.dob = 'Please enter your Date of Birth or Age';
       e.age = 'Please enter your Age or Date of Birth';
    }

    if (form.age) {
      const parsedAge = parseInt(form.age);
      if (isNaN(parsedAge) || parsedAge < 5 || parsedAge > 120) {
        e.age = 'Age must be a valid number between 5 and 120';
      }
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateStep2 = () => {
    const e = {};
    if (!form.state) e.state = 'Please select your state';
    if (!form.district) e.district = 'Please select your district';
    if (!form.village) e.village = 'Please select your village / town';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleNext = () => { if (validateStep1()) setStep(2); };

  const handleSubmit = async () => {
    if (!validateStep2()) return;
    setLoading(true);
    const profileData = { ...form, role, uid: user?.uid };
    setProfile(profileData);
    // Small delay for UX
    await new Promise(r => setTimeout(r, 600));
    router.push('/dashboard');
  };

  const roleEmoji = { Farmer: '🌾', Student: '🎓', 'Job Seeker': '💼' };
  const progressPct = step === 1 ? '50%' : '90%';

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
        <div className={styles.progressWrap}>
          <div className={styles.stepIndicator}>
            <div className={`${styles.step} ${styles.stepDone}`}>✓</div>
            <div className={styles.stepLine}></div>
            <div className={`${styles.step} ${styles.stepDone}`}>✓</div>
            <div className={styles.stepLine}></div>
            <div className={`${styles.step} ${styles.stepActive}`}>3</div>
          </div>
          <div className="progress-bar" style={{ width:'100%', maxWidth:320, margin:'1rem auto 0' }}>
            <div className="progress-fill" style={{ width: progressPct }}></div>
          </div>
          <p style={{ textAlign:'center', color:'var(--text-muted)', fontSize:'0.8rem', marginTop:'0.4rem' }}>
            {t(language, 'stepOf')} {step} {t(language, 'of')} 2 — {step === 1 ? t(language, 'personalInfo') : t(language, 'locationInfo')}
          </p>
        </div>

        {/* Card */}
        <div className={styles.card}>
          {/* Role badge */}
          <div className={styles.roleBadgeWrap}>
            <span className={styles.roleBadge}>
              {roleEmoji[role]} {t(language, role === 'Job Seeker' ? 'jobSeeker' : role === 'Farmer' ? 'farmer' : 'student')}
            </span>
          </div>

          <h1 className={styles.title}>{t(language, 'yourInfo')}</h1>
          <p className={styles.subtitle}>{t(language, 'formDesc')}</p>

          {/* Step tabs */}
          <div className={styles.tabs}>
            <button
              className={`${styles.tab} ${step === 1 ? styles.tabActive : ''}`}
              onClick={() => setStep(1)}
            >
              👤 {t(language, 'personalInfo')}
            </button>
            <button
              className={`${styles.tab} ${step === 2 ? styles.tabActive : ''}`}
              onClick={() => validateStep1() && setStep(2)}
              type="button"
            >
              📍 {t(language, 'locationInfo')}
            </button>
          </div>

          {/* ── Step 1: Personal Details ── */}
          {step === 1 && (
            <div className={styles.formGrid}>
              <div className="form-group" style={{ gridColumn:'1 / -1' }}>
                <label className="form-label">{t(language, 'name')} *</label>
                <input
                  className={`form-input ${errors.name ? styles.inputError : ''}`}
                  placeholder={t(language, 'namePlaceholder')}
                  value={form.name}
                  onChange={setField('name')}
                  id="input-name"
                />
                {errors.name && <span className={styles.error}>⚠️ {errors.name}</span>}
                {form.name && form.name === user?.name && (
                  <span className={styles.autoFilled}>{t(language, 'autoFilled')}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">{t(language, 'dob')}</label>
                <input
                  type="date"
                  className={`form-input ${errors.dob ? styles.inputError : ''}`}
                  value={form.dob}
                  onChange={setField('dob')}
                  max={new Date().toISOString().split('T')[0]}
                  id="input-dob"
                />
                {errors.dob && <span className={styles.error}>⚠️ {errors.dob}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">{t(language, 'age')} *</label>
                <div style={{ position:'relative' }}>
                  <input
                    type="number"
                    className={`form-input ${errors.age ? styles.inputError : ''}`}
                    value={form.age}
                    onChange={setField('age')}
                    placeholder="Enter age (e.g. 21)"
                    id="input-age"
                    min="5" max="150"
                  />
                </div>
                {errors.age && <span className={styles.error}>⚠️ {errors.age}</span>}
              </div>

              <div className={styles.nextBtnWrap}>
                <button
                  className="btn btn-primary btn-lg"
                  onClick={handleNext}
                  style={{ width:'100%' }}
                  id="form-next-btn"
                >
                  {t(language, 'continue')} →
                </button>
              </div>
            </div>
          )}

          {/* ── Step 2: Location ── */}
          {step === 2 && (
            <div className={styles.formGrid}>
              <div className="form-group" style={{ gridColumn:'1 / -1' }}>
                <label className="form-label">{t(language, 'state')} *</label>
                <div className={styles.selectWrap}>
                  <select
                    className={`form-select ${errors.state ? styles.inputError : ''}`}
                    value={form.state}
                    onChange={setField('state')}
                    id="select-state"
                  >
                    <option value="">{t(language, 'selectState')}</option>
                    {allStates.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <span className={styles.selectArrow}>▼</span>
                </div>
                {errors.state && <span className={styles.error}>⚠️ {errors.state}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">{t(language, 'district')} *</label>
                <div className={styles.selectWrap}>
                  <select
                    className={`form-select ${errors.district ? styles.inputError : ''}`}
                    value={form.district}
                    onChange={setField('district')}
                    disabled={!form.state}
                    id="select-district"
                  >
                    <option value="">{form.state ? t(language, 'selectDistrict') : t(language, 'selectState')}</option>
                    {districts.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                  <span className={styles.selectArrow}>▼</span>
                </div>
                {errors.district && <span className={styles.error}>⚠️ {errors.district}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">{t(language, 'village')} *</label>
                <div className={styles.selectWrap}>
                  <select
                    className={`form-select ${errors.village ? styles.inputError : ''}`}
                    value={form.village}
                    onChange={setField('village')}
                    disabled={!form.district}
                    id="select-village"
                  >
                    <option value="">{form.district ? t(language, 'selectVillage') : t(language, 'selectDistrict')}</option>
                    {villages.map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
                  <span className={styles.selectArrow}>▼</span>
                </div>
                {errors.village && <span className={styles.error}>⚠️ {errors.village}</span>}
              </div>

              <div className={styles.formActions}>
                <button className="btn btn-secondary" onClick={() => setStep(1)}>
                  ← {t(language, 'back')}
                </button>
                <button
                  className="btn btn-primary btn-lg"
                  onClick={handleSubmit}
                  disabled={loading}
                  id="form-submit-btn"
                  style={{ flex: 1 }}
                >
                  {loading
                    ? <><span style={{ animation:'spin 1s linear infinite', display:'inline-block' }}>⟳</span> Saving...</>
                    : `✅ ${t(language, 'complete')}`
                  }
                </button>
              </div>
            </div>
          )}

          {/* Profile Preview */}
          {(form.name || form.state) && (
            <div className={styles.preview}>
              <div className={styles.previewLabel}>{t(language, 'profile')} Preview</div>
              <div className={styles.previewChips}>
                {form.name && <span className={styles.chip}>👤 {form.name}</span>}
                {form.age && <span className={styles.chip}>🎂 {form.age} yrs</span>}
                {form.state && <span className={styles.chip}>📍 {form.state}</span>}
                {form.district && <span className={styles.chip}>🏘️ {form.district}</span>}
                {form.village && <span className={styles.chip}>🏡 {form.village}</span>}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
