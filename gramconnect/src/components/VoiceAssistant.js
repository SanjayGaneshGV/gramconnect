'use client';
import { useState, useRef, useEffect } from 'react';
import { useUser } from '@/context/UserContext';
import { t } from '@/lib/translations';
import styles from './VoiceAssistant.module.css';

// ── Role-aware, varied, non-repeating AI responses ──
const getRoleTag = (role) => {
  if (!role) return '';
  if (role === 'Farmer') return 'As a farmer, ';
  if (role === 'Student') return 'As a student, ';
  if (role === 'Job Seeker') return 'As a job seeker, ';
  return '';
};

const responseBank = {
  farming: [
    (r,s) => `🌾 **${r}top 3 farming schemes for you:**\n\n1. **PM Kisan Samman Nidhi** – ₹6,000/year direct to your bank\n2. **Kisan Credit Card** – loans at just 4% interest\n3. **PM Fasal Bima Yojana** – crop insurance\n\nWant details on any of these?`,
    (r,s) => `🌱 For farmers${s?' in '+s:''}, I found **6 agricultural schemes**!\n\nTop pick: **PM Kisan** (₹6000/year) — apply at pmkisan.gov.in\n\nAlso check: Soil Health Card, PM Kusum Solar Pump. Shall I filter by your crop type?`,
    (r,s) => `🚜 Great question! **Kisan Credit Card** is ideal — borrow up to ₹3 Lakh at 4%/year.\n\nAlso: **PM Kisan** just released the next ₹2000 installment. Check if you received it!`,
  ],
  job: [
    (r,s) => `💼 **Jobs matched for you${s?' in '+s:''}:**\n\n1. **MGNREGA** – ₹309/day, 100 days guaranteed\n2. **Agriculture Assistant** – ₹18,000/month\n3. **Anganwadi Worker** – ₹8,000/month\n\nShall I show only government jobs?`,
    (r,s) => `🏗️ Found **6 jobs** right now! Top pick: **MGNREGA** — just visit your local Gram Panchayat to register.\n\nAlso: **Bank Sakhi** earns ₹4,000 + commission. Interested?`,
    (r,s) => `🔍 For job seekers, **Skill India** training + job placement is the best combo.\n\n- Complete a free course (3 months)\n- Get industry certificate\n- Job placement assistance\n\nWant me to show available courses?`,
  ],
  scholarship: [
    (r,s) => `🎓 **Scholarships available now:**\n\n1. **NSP Scholarship** – up to ₹50,000/year (deadline: Oct 31)\n2. **Post-Matric SC/ST** – full tuition + maintenance\n3. **Merit-cum-Means** – for minority students\n\nVisit scholarships.gov.in to apply!`,
    (r,s) => `📚 As a student, you can get up to **₹50,000/year** from the National Scholarship Portal!\n\nRequirements: Family income < ₹2.5 Lakh, enrolled in recognized institution.\n\nShall I check your eligibility based on your profile?`,
    (r,s) => `🏆 Found 8 scholarships! **PM Scholarship Scheme** (up to ₹36,000/year) matches your profile.\n\nAlso: State-level scholarships in your area. Want the complete list?`,
  ],
  training: [
    (r,s) => `💻 **Free training programs for you:**\n\n1. **PMGDISHA** – Digital Literacy (20 hrs, completely free)\n2. **Skill India PMKVY** – Industry certificate (3 months, free)\n3. **Agri Business** – For farmers (₹500 only)\n\nAll include certificate and job support!`,
    (r,s) => `🛠️ **Skill India** has 40+ free courses — tailoring, plumbing, solar installation, beauty & wellness.\n\nAfter completion: Industry certificate + job placement assistance.\n\nNearest training center in ${s||'your area'}?`,
    (r,s) => `☀️ **Solar Panel Installation training** is trending right now! 2-week free course by MNRE.\n\nGreen jobs are growing fast — solar technicians earn ₹18,000–₹25,000/month after training.`,
  ],
  health: [
    (r,s) => `🏥 **Ayushman Bharat** covers ₹5 Lakh/year for hospital treatment — completely free!\n\nCheck eligibility: Visit your nearest CSC or call 14555.\n\nAlso: **Jan Aushadhi** stores give medicines at 50-90% discount!`,
    (r,s) => `💊 Health schemes for you:\n\n1. **Ayushman Bharat PMJAY** – ₹5 Lakh free treatment\n2. **Janani Suraksha** – cash for safe delivery at hospital\n3. **PM Jan Aushadhi** – cheap quality medicines\n\nWant me to find the nearest Ayushman hospital?`,
  ],
  housing: [
    (r,s) => `🏠 **PM Awas Yojana Gramin** provides up to **₹1.5 Lakh** to build a pucca house!\n\nEligibility: BPL family, no existing pucca house, Aadhaar linked.\n\nApply at pmaymis.gov.in or through your Gram Panchayat!`,
  ],
  loan: [
    (r,s) => `💰 **Best loan schemes for you:**\n\n1. **PM Mudra** – up to ₹10 Lakh, no collateral\n2. **Kisan Credit Card** – ₹3 Lakh at 4% for farmers\n3. **SHG Bank Linkage** – ₹50K–₹5L for women's groups\n\nWhich type of loan do you need?`,
  ],
  default: [
    (r,s) => `👋 Hi! I can help you find **schemes, jobs, and training programs**!\n\nTry asking:\n- "Show farming schemes"\n- "Find jobs near me"\n- "Free training courses"\n- "Scholarship for students"\n- "Health insurance schemes"`,
    (r,s) => `🎯 I know about **500+ government schemes, 6+ jobs, and 6 training programs** for ${r||'you'}!\n\nJust ask in simple language — like "I need money for farming" or "I want a job"!`,
    (r,s) => `💡 You can ask me anything about:\n\n🌾 Farming schemes & subsidies\n💼 Government & private jobs\n🎓 Free training & certificates\n🏥 Health insurance schemes\n🏠 Housing schemes\n💰 Loan & credit schemes`,
  ],
};

const usedResponses = {};

function getSmartResponse(input, role, state) {
  const q = input.toLowerCase().trim();
  const r = getRoleTag(role);
  const s = state;

  let bank = null;
  let key = null;

  if (q.includes('farm') || q.includes('kisan') || q.includes('crop') || q.includes('agri') || q.includes('kheti'))
    { bank = responseBank.farming; key = 'farming'; }
  else if (q.includes('job') || q.includes('work') || q.includes('employ') || q.includes('nrega') || q.includes('vacancy'))
    { bank = responseBank.job; key = 'job'; }
  else if (q.includes('scholar') || q.includes('study') || q.includes('tuition') || q.includes('education') || q.includes('college'))
    { bank = responseBank.scholarship; key = 'scholarship'; }
  else if (q.includes('train') || q.includes('skill') || q.includes('learn') || q.includes('course') || q.includes('certificate'))
    { bank = responseBank.training; key = 'training'; }
  else if (q.includes('health') || q.includes('hospital') || q.includes('medical') || q.includes('ayushman') || q.includes('medicine'))
    { bank = responseBank.health; key = 'health'; }
  else if (q.includes('house') || q.includes('home') || q.includes('awas') || q.includes('ghar'))
    { bank = responseBank.housing; key = 'housing'; }
  else if (q.includes('loan') || q.includes('credit') || q.includes('mudra') || q.includes('money') || q.includes('fund'))
    { bank = responseBank.loan; key = 'loan'; }
  else
    { bank = responseBank.default; key = 'default'; }

  // Avoid repeating the same response
  if (!usedResponses[key]) usedResponses[key] = new Set();
  const available = bank.map((fn, i) => i).filter(i => !usedResponses[key].has(i));
  const idx = available.length > 0
    ? available[Math.floor(Math.random() * available.length)]
    : (usedResponses[key].clear(), 0);
  usedResponses[key].add(idx);

  return bank[idx](r, s);
}

export default function VoiceAssistant({ onClose }) {
  const { user, role, profile, language } = useUser();
  const [messages, setMessages] = useState([
    {
      role: 'ai',
      text: `Hello **${user?.name?.split(' ')[0] || 'there'}**! 👋\n\nI'm your AI assistant. Ask me in simple language about:\n\n🌾 Farming schemes · 💼 Jobs · 🎓 Scholarships · 🏥 Health · 🏠 Housing · 💰 Loans`,
    }
  ]);
  const [input, setInput] = useState('');
  const [listening, setListening] = useState(false);
  const [thinking, setThinking] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    // Focus input when opened
    setTimeout(() => inputRef.current?.focus(), 300);
  }, []);

  const sendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setMessages(prev => [...prev, { role: 'user', text: trimmed }]);
    setInput('');
    setThinking(true);
    // Realistic delay
    await new Promise(r => setTimeout(r, 900 + Math.random() * 600));
    const reply = getSmartResponse(trimmed, role, profile?.state);
    setMessages(prev => [...prev, { role: 'ai', text: reply }]);
    setThinking(false);
  };

  const startListening = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      alert('Voice input not supported in your browser. Please type your question.');
      return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SR();
    recognition.lang = language === 'ta' ? 'ta-IN' : 'hi-IN,en-IN';
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onstart = () => setListening(true);
    recognition.onresult = (e) => {
      const spoken = e.results[0][0].transcript;
      setInput(spoken);
      sendMessage(spoken);
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognition.start();
    recognitionRef.current = recognition;
  };

  // Format markdown-like text
  const formatText = (text) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n\n/g, '<br/><br/>')
      .replace(/\n/g, '<br/>')
      .replace(/\d+\. /g, (m) => `<span style="color:var(--accent);font-weight:700">${m}</span>`);
  };

  const suggestions = role === 'Farmer'
    ? ['🌾 PM Kisan scheme', '💧 Irrigation subsidy', '🚜 Free tractor scheme', '🌦️ Crop insurance']
    : role === 'Student'
    ? ['🎓 Scholarships for me', '📚 Free courses', '💰 Education loan', '🏆 Merit scholarship']
    : ['💼 Jobs near me', '🏗️ MGNREGA register', '🔧 Skill training', '📋 Govt job openings'];

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.panel} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <div className={styles.aiAvatar}>
              <span>🤖</span>
              <span className={styles.aiDot}></span>
            </div>
            <div>
              <div className={styles.aiName}>GramConnect AI</div>
              <div className={styles.aiStatus}>
                {role ? `Helping ${role}s · ${profile?.state || 'India'}` : 'Ask me anything'}
              </div>
            </div>
          </div>
          <div className={styles.headerRight}>
            <button
              className={styles.clearBtn}
              onClick={() => setMessages([{ role:'ai', text:`Hello again! How can I help you today? 😊` }])}
              title="Clear chat"
            >🗑️</button>
            <button className={styles.closeBtn} onClick={onClose}>✕</button>
          </div>
        </div>

        {/* Messages */}
        <div className={styles.messages}>
          {messages.map((msg, i) => (
            <div key={i} className={`${styles.msg} ${msg.role === 'user' ? styles.userMsg : styles.aiMsg}`}>
              {msg.role === 'ai' && <div className={styles.msgAvatar}>🤖</div>}
              <div
                className={styles.msgBubble}
                dangerouslySetInnerHTML={{ __html: formatText(msg.text) }}
              />
              {msg.role === 'user' && (
                <div className={styles.userAvatar}>
                  {user?.photo
                    ? <img src={user.photo} alt="" referrerPolicy="no-referrer" />
                    : <span>{user?.name?.[0] || '?'}</span>
                  }
                </div>
              )}
            </div>
          ))}

          {thinking && (
            <div className={`${styles.msg} ${styles.aiMsg}`}>
              <div className={styles.msgAvatar}>🤖</div>
              <div className={styles.thinking}>
                <span></span><span></span><span></span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Quick suggestions */}
        <div className={styles.suggestions}>
          {suggestions.map((q, i) => (
            <button
              key={i}
              className={styles.suggBtn}
              onClick={() => sendMessage(q.replace(/^[^\s]+\s/, ''))}
            >
              {q}
            </button>
          ))}
        </div>

        {/* Input */}
        <div className={styles.inputRow}>
          <button
            className={`${styles.voiceBtn} ${listening ? styles.voiceBtnActive : ''}`}
            onClick={startListening}
            title={listening ? 'Listening...' : 'Tap to speak'}
          >
            {listening ? '🔴' : '🎤'}
          </button>
          <input
            ref={inputRef}
            className={styles.chatInput}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage(input)}
            placeholder="Type or speak your question..."
          />
          <button
            className={`${styles.sendBtn} ${input.trim() ? styles.sendActive : ''}`}
            onClick={() => sendMessage(input)}
            disabled={!input.trim() && !thinking}
          >
            ➤
          </button>
        </div>
      </div>
    </div>
  );
}
