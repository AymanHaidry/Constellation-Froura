// froura-shell.js — builds the outer page chrome (sidebar + topbar + particles)
// Every inner page calls: buildShell(pageTitle, activePage) then fills #page-content

function buildShell(pageTitle, activePage) {
  injectSharedStyles();
  document.body.innerHTML = `
    <div class="froura-bg"></div>
    <canvas class="particles" id="particles"></canvas>
    <div class="sidebar" id="sidebar"></div>
    <div class="main-content">
      <div class="topbar glass" id="topbar">
        <div>
          <div class="section-head">${pageTitle.toUpperCase()} · frourá</div>
          <div id="topbar-date" style="font-size:13px;font-weight:300;opacity:0.7;margin-top:2px;"></div>
        </div>
        <div style="display:flex;align-items:center;gap:12px;" id="topbar-actions">
          <!-- filled per-page -->
        </div>
      </div>
      <div id="page-content" style="padding:0;"></div>
    </div>
  `;
  document.getElementById('topbar-date').textContent =
    new Intl.DateTimeFormat('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' }).format(new Date());

  initParticles('particles');
  const supa = getSupabase();
  buildSidebar(activePage, supa);
  return supa;
}
