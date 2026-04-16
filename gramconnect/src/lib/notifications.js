/**
 * Live notification system:
 * - Browser (Web Notifications API)
 * - In-app toast (via custom event)
 * - Email simulation (shows confirmation with sent email)
 */

const NOTIF_POOL = {
  Farmer: [
    { title: '🌾 New Farming Scheme Alert!', body: 'PM Kisan new ₹2000 installment released. Check your eligibility!', tab: 'schemes' },
    { title: '💧 Irrigation Subsidy Available', body: 'Apply for PM Krishi Sinchayee Yojana - 90% subsidy on irrigation equipment.', tab: 'schemes' },
    { title: '🌦️ Crop Insurance Deadline', body: 'PM Fasal Bima Yojana deadline is 30 Apr. Enroll now to protect your crops!', tab: 'schemes' },
    { title: '🚜 Free Tractor Scheme Open', body: 'Agriculture Mechanization scheme: Apply for 50% subsidy on farm equipment.', tab: 'schemes' },
  ],
  Student: [
    { title: '🎓 Scholarship Deadline Reminder', body: 'NSP Scholarship closes 31 Oct 2026. ₹50,000/year — apply today!', tab: 'schemes' },
    { title: '📚 New Free Course Available', body: 'PMGDISHA Digital Literacy course opened. Enroll free!', tab: 'training' },
    { title: '💰 Education Loan at 0% Interest', body: 'Vidya Lakshmi Portal: Apply for interest-free education loan up to ₹7.5L', tab: 'schemes' },
  ],
  'Job Seeker': [
    { title: '💼 5 New Jobs Near You!', body: 'MGNREGA, Anganwadi, and bank jobs available in your district.', tab: 'jobs' },
    { title: '🏗️ MGNREGA Registration Open', body: '100 days guaranteed work at ₹309/day — register at your Gram Panchayat!', tab: 'jobs' },
    { title: '🔧 Free Skill Training Starts Monday', body: 'Skill India Plumbing course: 3 months, free, with job placement.', tab: 'training' },
  ],
  default: [
    { title: '⭐ New Opportunity Available', body: 'A scheme matching your profile was just added. Check it now!', tab: 'all' },
    { title: '🔔 Important Government Update', body: 'New scheme for rural families. Click to see if you qualify.', tab: 'schemes' },
  ],
};

let notifInterval = null;

/**
 * Request browser notification permission
 */
export async function requestNotificationPermission() {
  if (!('Notification' in window)) return 'unsupported';
  if (Notification.permission === 'granted') return 'granted';
  if (Notification.permission !== 'denied') {
    const result = await Notification.requestPermission();
    return result;
  }
  return Notification.permission;
}

/**
 * Send a browser notification
 */
function sendBrowserNotification(title, body, onClick) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  const notif = new Notification(title, {
    body,
    icon: '/favicon.ico',
    badge: '/favicon.ico',
    tag: 'gramconnect',
    requireInteraction: false,
  });
  if (onClick) notif.onclick = () => { window.focus(); onClick(); notif.close(); };
  setTimeout(() => notif.close(), 8000);
}

/**
 * Dispatch an in-app notification event
 */
function dispatchInAppNotif(notif) {
  window.dispatchEvent(new CustomEvent('gramconnect-notif', { detail: notif }));
}

/**
 * Simulate sending an email notification (shows confirmation toast)
 */
export function simulateEmailNotification(email, title, body) {
  if (!email) return;
  // In production: integrate EmailJS or Nodemailer
  console.log(`📧 Email sent to ${email}: ${title}`);
  // Dispatch email confirmation event
  window.dispatchEvent(new CustomEvent('gramconnect-email', {
    detail: { email, title, body }
  }));
}

/**
 * Start the live notification scheduler
 */
export function startNotificationScheduler(role, email, intervalMs = 45000) {
  if (notifInterval) clearInterval(notifInterval);

  const pool = [...(NOTIF_POOL[role] || []), ...NOTIF_POOL.default];
  let usedIndices = new Set();

  const fire = () => {
    if (usedIndices.size >= pool.length) usedIndices.clear();
    const available = pool.map((_, i) => i).filter(i => !usedIndices.has(i));
    const idx = available[Math.floor(Math.random() * available.length)];
    usedIndices.add(idx);
    const notif = pool[idx];

    // Browser notification
    sendBrowserNotification(notif.title, notif.body, () => dispatchInAppNotif(notif));
    // In-app toast
    dispatchInAppNotif(notif);
    // Fake email
    simulateEmailNotification(email, notif.title, notif.body);
  };

  // Fire first notification after 10s (so user sees it quickly)
  setTimeout(fire, 10000);
  notifInterval = setInterval(fire, intervalMs);
  return () => clearInterval(notifInterval);
}

export function stopNotificationScheduler() {
  if (notifInterval) clearInterval(notifInterval);
}
