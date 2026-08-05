/* ═══════════════════════════════════════
   CONTACT.JS — Dual Submission Handler
   1. Silently POSTs to Google Form → you get Gmail notification + Sheet log
   2. Opens mailto: in user's email client → direct email fallback
═══════════════════════════════════════ */

function submitContactForm(e) {
  e.preventDefault();

  const name    = document.getElementById('fc-name')?.value.trim()    || '';
  const company = document.getElementById('fc-company')?.value.trim() || 'Not specified';
  const email   = document.getElementById('fc-email')?.value.trim()   || '';
  const phone   = document.getElementById('fc-phone')?.value.trim()   || 'Not provided';
  const subject = document.getElementById('fc-subject')?.value        || 'Portfolio Inquiry';
  const msg     = document.getElementById('fc-msg')?.value.trim()     || '';
  const status  = document.getElementById('form-status');
  const btn     = document.querySelector('.form-submit');

  // ── Validate ───────────────────────────────────────────────
  if (!name || !email || !msg) {
    showStatus('⚠ Please fill all required fields.', 'warn'); return;
  }
  if (!isValidEmail(email)) {
    showStatus('⚠ Please enter a valid email address.', 'warn'); return;
  }

  // ── 1. Silent Google Form POST ─────────────────────────────
  const FORM_ID = '1FAIpQLSeOBAVDiqs6gRE5DlZb1_oWRMCRKF-rnK0MwZzHV_yQNg-eDQ';

  const iframe = document.createElement('iframe');
  iframe.name = 'silent_gf';
  iframe.style.display = 'none';
  document.body.appendChild(iframe);

  const gForm = document.createElement('form');
  gForm.method = 'POST';
  gForm.action = `https://docs.google.com/forms/d/e/${FORM_ID}/formResponse`;
  gForm.target = 'silent_gf';

  const fields = {
    'entry.1604364286': name,
    'entry.928520884':  company,
    'entry.559643628':  email,
    'entry.217774835':  phone,
    'entry.1445303176': subject,
    'entry.51407277':   msg,
  };

  Object.entries(fields).forEach(([key, val]) => {
    const inp = document.createElement('input');
    inp.type = 'hidden';
    inp.name = key;
    inp.value = val;
    gForm.appendChild(inp);
  });

  document.body.appendChild(gForm);
  gForm.submit();

  // Cleanup iframe after submission completes
  setTimeout(() => {
    if (document.body.contains(iframe)) document.body.removeChild(iframe);
    if (document.body.contains(gForm))  document.body.removeChild(gForm);
  }, 5000);

  // ── 2. mailto: fallback (opens user's email client) ────────
  const bodyLines = [
    `Hello Ranjithkumar,`,
    ``,
    `You received a new message from your portfolio website.`,
    ``,
    `── SENDER DETAILS ──────────────────`,
    `Name    : ${name}`,
    `Company : ${company}`,
    `Email   : ${email}`,
    `Phone   : ${phone}`,
    `Subject : ${subject}`,
    ``,
    `── MESSAGE ─────────────────────────`,
    msg,
    ``,
    `── SENT VIA ─────────────────────────`,
    `Portfolio: ranjithkumar-portfolio.vercel.app`,
    `Time     : ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST`,
    `────────────────────────────────────`,
  ].join('\n');

  const mailTo = `mailto:ranjithrajendran2510@gmail.com`
    + `?subject=${encodeURIComponent(`[Portfolio] ${subject} — from ${name}`)}`
    + `&body=${encodeURIComponent(bodyLines)}`;

  // Small delay so Google POST fires first
  setTimeout(() => { window.location.href = mailTo; }, 300);

  // ── UI feedback ────────────────────────────────────────────
  if (btn) { btn.textContent = '✅ Sent!'; btn.disabled = true; }
  showStatus('✅ Logged to Google Form + email client opening...', 'ok');

  setTimeout(() => {
    document.getElementById('contactForm')?.reset();
    if (btn) { btn.textContent = '⚡ Send Message'; btn.disabled = false; }
    showStatus('', '');
  }, 5000);

  // ── Helpers ────────────────────────────────────────────────
  function showStatus(text, type) {
    if (!status) return;
    status.textContent = text;
    status.style.color = type === 'ok'   ? 'var(--accent-g)'
                       : type === 'warn' ? 'var(--accent-o)'
                       : 'var(--text-3)';
  }

  function isValidEmail(val) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
  }
}
