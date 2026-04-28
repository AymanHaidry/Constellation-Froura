// ─────────────────────────────────────────────────────────────────────────────
// frourá · Constellation — Shared Configuration
// Set FROURA_SUPABASE_URL and FROURA_SUPABASE_KEY in your .env
// For Vercel: add them as Environment Variables
// For local: create a .env file and use a build step, or replace directly here
// ─────────────────────────────────────────────────────────────────────────────

const FROURA_CONFIG = {
  // ── Supabase ──────────────────────────────────────────────────────────────
  // Replace these with your actual Supabase project URL and anon key.
  // Never commit real keys — use environment variables in production.
  SUPABASE_URL: window.__FROURA_ENV?.SUPABASE_URL || 'https://axaxmqykscmmcielmbkd.supabase.co',
  SUPABASE_KEY: window.__FROURA_ENV?.SUPABASE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF4YXhtcXlrc2NtbWNpZWxtYmtkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE3NTA0MjYsImV4cCI6MjA4NzMyNjQyNn0.lOWcvFwDofAKndxInnVJrTqjJkOQprun9162chh6EZU',

  // ── App ───────────────────────────────────────────────────────────────────
  APP_NAME: 'frourá',
  APP_SUB:  'φρουρά · Sodium Inc',
  LOGIN_PAGE: 'index.html',

  // ── Navigation ────────────────────────────────────────────────────────────
  NAV: [
    { icon: '◈', label: 'Dashboard',     href: 'froura-dashboard.html',    badge: null },
    { icon: '⊕', label: 'OPD Queue',     href: 'froura-opd.html',          badge: 'waiting' },
    { icon: '◉', label: 'Patients',      href: 'froura-patients.html',     badge: null },
    { icon: '⌘', label: 'Prescriptions', href: 'froura-prescriptions.html',badge: 'rx' },
    { icon: '◫', label: 'Inventory',     href: 'froura-inventory.html',    badge: 'critical' },
    { icon: '⛨', label: 'Compliance',    href: 'froura-compliance.html',   badge: 'score' },
    { icon: '◬', label: 'Analytics',     href: 'froura-analytics.html',    badge: null },
    { icon: '₹', label: 'Billing',       href: 'froura-billing.html',      badge: null },
  ],
};

// ── Auth guard ───────────────────────────────────────────────────────────────
function requireAuth() {
  const user = localStorage.getItem('froura_clinic');
  if (!user) { location.href = FROURA_CONFIG.LOGIN_PAGE; return null; }
  return JSON.parse(user);
}

// ── Supabase client ───────────────────────────────────────────────────────────
function getSupabase() {
  return supabase.createClient(FROURA_CONFIG.SUPABASE_URL, FROURA_CONFIG.SUPABASE_KEY);
}

// ── Toast utility ─────────────────────────────────────────────────────────────
function showToast(msg, type = 'info') {
  const existing = document.getElementById('froura-toast');
  if (existing) existing.remove();
  const t = document.createElement('div');
  t.id = 'froura-toast';
  const colors = { info: '#00d4ff', success: '#00ff88', error: '#ff6060', warn: '#ffbe00' };
  t.style.cssText = `position:fixed;bottom:24px;right:24px;z-index:9999;background:rgba(5,5,15,0.97);border:1px solid ${colors[type]||colors.info}44;border-left:3px solid ${colors[type]||colors.info};border-radius:16px;padding:14px 22px;font-family:'Outfit',sans-serif;font-size:12px;color:#fff;transform:translateY(60px);opacity:0;transition:all 0.4s cubic-bezier(0.2,1,0.3,1);pointer-events:none;max-width:300px;`;
  t.textContent = msg;
  document.body.appendChild(t);
  requestAnimationFrame(() => { t.style.transform = 'translateY(0)'; t.style.opacity = '1'; });
  setTimeout(() => { t.style.transform = 'translateY(60px)'; t.style.opacity = '0'; setTimeout(() => t.remove(), 400); }, 3000);
}

// ── Shared CSS (injected into every page) ────────────────────────────────────
function injectSharedStyles() {
  const style = document.createElement('style');
  style.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@100;300;400;500;700&display=swap');
    *{box-sizing:border-box;margin:0;padding:0;}
    body{background:#000;color:#fff;font-family:'Outfit',sans-serif;overflow-x:hidden;}
    .froura-bg{position:fixed;inset:0;background:radial-gradient(circle at 15% 25%,rgba(0,212,255,0.09),transparent 45%),radial-gradient(circle at 80% 70%,rgba(0,100,255,0.07),transparent 55%),radial-gradient(circle at 50% 90%,rgba(0,212,100,0.03),transparent 40%);animation:bgdrift 12s ease-in-out infinite alternate;z-index:-3;}
    @keyframes bgdrift{from{transform:translate(0,0) scale(1);}to{transform:translate(-60px,30px) scale(1.12);}}
    canvas.particles{position:fixed;inset:0;z-index:-2;pointer-events:none;}
    .glass{background:rgba(255,255,255,0.018);backdrop-filter:blur(50px);border:1px solid rgba(0,212,255,0.1);}
    .glass-hover{transition:all 0.4s cubic-bezier(0.2,1,0.3,1);}
    .glass-hover:hover{border-color:rgba(0,212,255,0.3);background:rgba(255,255,255,0.028);transform:translateY(-3px);box-shadow:0 20px 50px rgba(0,0,0,0.5);}
    .glow{text-shadow:0 0 20px rgba(0,212,255,0.5);}
    .glow-g{text-shadow:0 0 20px rgba(0,255,100,0.4);}
    .glow-r{text-shadow:0 0 20px rgba(255,80,80,0.4);}
    .badge{font-size:7px;letter-spacing:2px;text-transform:uppercase;padding:3px 10px;border-radius:100px;}
    .b-cyan{background:rgba(0,212,255,0.1);color:#00d4ff;border:1px solid rgba(0,212,255,0.2);}
    .b-green{background:rgba(0,255,100,0.1);color:#00ff88;border:1px solid rgba(0,255,100,0.2);}
    .b-red{background:rgba(255,80,80,0.1);color:#ff6060;border:1px solid rgba(255,80,80,0.2);}
    .b-amber{background:rgba(255,190,0,0.1);color:#ffbe00;border:1px solid rgba(255,190,0,0.2);}
    .btn{border:none;border-radius:14px;padding:11px 22px;font-family:'Outfit',sans-serif;font-size:9px;font-weight:700;letter-spacing:3px;text-transform:uppercase;cursor:pointer;transition:0.3s;}
    .btn-w{background:#fff;color:#000;}.btn-w:hover{background:#00d4ff;color:#fff;box-shadow:0 0 28px rgba(0,212,255,0.4);transform:translateY(-1px);}
    .btn-ghost{background:transparent;border:1px solid rgba(255,255,255,0.1);color:rgba(255,255,255,0.4);}.btn-ghost:hover{border-color:rgba(255,255,255,0.3);color:rgba(255,255,255,0.8);}
    .btn-red{background:rgba(255,80,80,0.1);color:#ff6060;border:1px solid rgba(255,80,80,0.2);}.btn-red:hover{background:rgba(255,80,80,0.2);}
    label.lbl{display:block;font-size:8px;text-transform:uppercase;letter-spacing:2px;opacity:0.35;margin-bottom:6px;}
    input,select,textarea{background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);color:#fff;border-radius:12px;padding:11px 14px;font-family:'Outfit',sans-serif;font-size:13px;outline:none;transition:0.3s;width:100%;}
    input:focus,select:focus,textarea:focus{border-color:rgba(0,212,255,0.5);background:rgba(255,255,255,0.05);}
    select option{background:#0a0a0f;}
    .progress-bar{height:3px;background:rgba(255,255,255,0.05);border-radius:100px;overflow:hidden;}
    .progress-fill{height:100%;border-radius:100px;transition:width 1s ease;}
    .pulse-dot{width:6px;height:6px;border-radius:50%;background:#00ff88;animation:pglow 2s infinite;}
    @keyframes pglow{0%,100%{box-shadow:0 0 0 0 rgba(0,255,136,0.4);}50%{box-shadow:0 0 0 6px rgba(0,255,136,0);}}
    ::-webkit-scrollbar{width:4px;height:4px;}
    ::-webkit-scrollbar-thumb{background:rgba(0,212,255,0.2);border-radius:10px;}
    .modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.88);backdrop-filter:blur(20px);z-index:200;display:flex;align-items:center;justify-content:center;padding:20px;overflow-y:auto;}
    .modal-box{background:rgba(5,5,15,0.97);border:1px solid rgba(0,212,255,0.25);border-radius:36px;padding:36px;max-width:520px;width:100%;margin:auto;}
    /* SIDEBAR */
    .sidebar{position:fixed;left:0;top:0;bottom:0;width:256px;display:flex;flex-direction:column;z-index:50;border-right:1px solid rgba(255,255,255,0.04);}
    .nav-item{padding:10px 18px;border-radius:14px;cursor:pointer;transition:0.3s;font-size:12px;display:flex;align-items:center;gap:10px;color:rgba(255,255,255,0.45);text-decoration:none;}
    .nav-item:hover{background:rgba(0,212,255,0.07);color:rgba(255,255,255,0.9);}
    .nav-item.active{background:rgba(0,212,255,0.12);color:#00d4ff;border:1px solid rgba(0,212,255,0.18);}
    .main-content{margin-left:256px;min-height:100vh;padding:32px;}
    .topbar{position:sticky;top:0;z-index:30;border-bottom:1px solid rgba(255,255,255,0.04);padding:16px 32px;display:flex;align-items:center;justify-content:space-between;backdrop-filter:blur(60px);background:rgba(0,0,0,0.5);}
    .stat-card{background:rgba(255,255,255,0.016);backdrop-filter:blur(50px);border:1px solid rgba(0,212,255,0.08);border-radius:24px;padding:24px;transition:all 0.4s;}
    .stat-card:hover{border-color:rgba(0,212,255,0.25);transform:translateY(-3px);}
    .section-head{font-size:10px;text-transform:uppercase;letter-spacing:3px;opacity:0.3;margin-bottom:4px;}
    .section-title{font-size:28px;font-weight:100;font-style:italic;margin-bottom:24px;}
    .p-row{background:rgba(255,255,255,0.013);border:1px solid rgba(255,255,255,0.04);border-radius:14px;padding:14px 18px;display:flex;align-items:center;gap:14px;transition:0.3s;cursor:pointer;margin-bottom:8px;}
    .p-row:hover{background:rgba(0,212,255,0.05);border-color:rgba(0,212,255,0.18);}
    @media(max-width:1024px){.sidebar{display:none;}.main-content{margin-left:0;padding:20px;}}
  `;
  document.head.appendChild(style);
}

function initParticles() {
  const canvas = document.getElementById('particles');
  const ctx = canvas.getContext('2d');

  const resize = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
  resize();
  window.addEventListener('resize', resize);

  const dots = Array.from({ length: 450 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 2.5 + 0.5,
    vx: (Math.random() - 0.5) * 2.5,
    vy: (Math.random() - 0.5) * 2.5,
    opacity: Math.random() * 0.5 + 0.2
  }));

  const loop = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    dots.forEach(d => {
      d.x += d.vx; d.y += d.vy;
      if (d.x < 0) d.x = canvas.width;
      if (d.x > canvas.width) d.x = 0;
      if (d.y < 0) d.y = canvas.height;
      if (d.y > canvas.height) d.y = 0;

      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0, 212, 255, ${d.opacity})`;
      ctx.shadowBlur = d.r > 2 ? 10 : 0;
      ctx.shadowColor = 'rgba(0, 212, 255, 0.8)';
      ctx.fill();
    });
    requestAnimationFrame(loop);
  };
  loop();
}

// ── Build sidebar HTML ────────────────────────────────────────────────────────
async function buildSidebar(activePage, supa) {
  const clinic = JSON.parse(localStorage.getItem('froura_clinic') || '{}');
  const sidebar = document.getElementById('sidebar');
  if (!sidebar) return;

  // Fetch live badge counts
  let waiting = 0, rxCount = 0, criticalInv = 0, complianceScore = '—';
  try {
    const today = new Date().toISOString().split('T')[0];
    const { count: w } = await supa.from('opd_queue').select('*', { count: 'exact', head: true })
      .eq('clinic_id', clinic.id).eq('date', today).eq('status', 'waiting');
    waiting = w || 0;
    const { count: rx } = await supa.from('prescriptions').select('*', { count: 'exact', head: true })
      .eq('clinic_id', clinic.id);
    rxCount = rx || 0;
    const { count: ci } = await supa.from('inventory').select('*', { count: 'exact', head: true })
      .eq('clinic_id', clinic.id).lt('stock_pct', 20);
    criticalInv = ci || 0;
  } catch(e) {}

  const badges = { waiting, rx: rxCount, critical: criticalInv, score: null };

  sidebar.innerHTML = `
    <div class="glass" style="height:100%;display:flex;flex-direction:column;border-radius:0;border-top:0;border-bottom:0;border-left:0;">
      <div style="padding:28px 28px 20px;border-bottom:1px solid rgba(255,255,255,0.04);">
        <div style="font-size:22px;font-weight:100;font-style:italic;letter-spacing:8px;color:#00d4ff;text-shadow:0 0 20px rgba(0,212,255,0.4);">frourá</div>
        <div style="font-size:7px;letter-spacing:4px;opacity:0.2;text-transform:uppercase;margin-top:2px;">φρουρά · Constellation</div>
      </div>
      <div style="padding:14px 20px 12px;border-bottom:1px solid rgba(255,255,255,0.04);">
        <div style="display:flex;align-items:center;gap:10px;">
          <div class="pulse-dot"></div>
          <div>
            <div style="font-size:11px;font-weight:500;">${clinic.clinic_name || 'Clinic'}</div>
            <div style="font-size:8px;opacity:0.3;text-transform:uppercase;letter-spacing:2px;">${clinic.specialty || 'General Practice'}</div>
          </div>
        </div>
      </div>
      <nav style="flex:1;padding:12px;overflow-y:auto;display:flex;flex-direction:column;gap:2px;">
        ${FROURA_CONFIG.NAV.map(n => {
          const isActive = window.location.pathname.endsWith(n.href) || window.location.href.includes(n.href);
          const badgeVal = badges[n.badge];
          return `
            <a href="${n.href}" class="nav-item${isActive ? ' active' : ''}">
              <span style="font-size:14px;">${n.icon}</span>
              <span>${n.label}</span>
              ${badgeVal ? `<span class="badge b-${n.badge === 'critical' ? 'red' : 'cyan'}" style="margin-left:auto;">${badgeVal}</span>` : ''}
            </a>
          `;
        }).join('')}
      </nav>
      <div style="padding:12px;border-top:1px solid rgba(255,255,255,0.04);">
        <div class="glass" style="border-radius:16px;padding:14px;display:flex;align-items:center;gap:10px;">
          <img src="${clinic.avatar_url || `https://api.dicebear.com/7.x/shapes/svg?seed=${clinic.clinic_name}`}" style="width:36px;height:36px;border-radius:50%;border:1px solid rgba(0,212,255,0.2);">
          <div style="flex:1;min-width:0;">
            <div style="font-size:11px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${clinic.doctor_name || 'Doctor'}</div>
            <div style="font-size:8px;opacity:0.3;text-transform:uppercase;letter-spacing:1px;">${clinic.reg_no || ''}</div>
          </div>
          <button onclick="frouraLogout()" style="background:none;border:none;color:rgba(255,255,255,0.2);cursor:pointer;font-size:14px;transition:0.2s;" onmouseover="this.style.color='#ff6060'" onmouseout="this.style.color='rgba(255,255,255,0.2)'">⏻</button>
        </div>
      </div>
    </div>
  `;
}

function frouraLogout() {
  localStorage.removeItem('froura_clinic');
  location.href = FROURA_CONFIG.LOGIN_PAGE;
}
