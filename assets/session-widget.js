// Session widget: show greeting and logout (or Login link) in any element with id="session-area"
(function(){
  function esc(s){ return String(s||'').replace(/[&<>"]/g, c=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' })[c]); }
  function applyStyles(){
    if(document.getElementById('session-widget-styles')) return;
    const css = `
      /* fixed top-right session widget for consistent placement */
      .session-widget{display:flex;gap:8px;align-items:center;font-family:system-ui,Segoe UI,Arial;position:fixed;top:12px;right:12px;z-index:9999}
      .session-widget .greet{color:#fff;font-weight:600;background:linear-gradient(90deg,#ff7a00,#ff4b00);padding:6px 10px;border-radius:8px;color:#fff;box-shadow:0 6px 18px rgba(255,75,0,0.12)}
      .session-widget .logout-btn{background:#fff;color:#ff4b00;border:0;padding:6px 10px;border-radius:8px;cursor:pointer;font-weight:700}
      .session-widget .login-link{display:inline-block;padding:6px 10px;border-radius:8px;background:rgba(255,255,255,0.06);color:#fff;text-decoration:none;font-weight:600}
      @media (max-width:640px){ .session-widget{top:8px;right:8px;gap:6px} .session-widget .greet{padding:5px 8px;font-size:13px} .session-widget .logout-btn, .session-widget .login-link{padding:5px 8px;font-size:13px} }
    `;
    const s = document.createElement('style'); s.id = 'session-widget-styles'; s.appendChild(document.createTextNode(css)); document.head.appendChild(s);
  }

  function renderOne(el){
    if(!el) return;
    try{
      const sess = JSON.parse(localStorage.getItem('site_session_v1') || 'null');
      el.classList.add('session-widget');
      if(sess && sess.username){
        el.innerHTML = `<span class="greet">Hi, ${esc(sess.username)}</span><button class="logout-btn" type="button">Logout</button>`;
        const btn = el.querySelector('.logout-btn');
        btn.addEventListener('click', ()=>{
          localStorage.removeItem('site_session_v1');
          // keep cart/users/orders intact; only clear session
          window.location.href = 'login.html';
        });
      } else {
        el.innerHTML = `<a class="login-link" href="login.html">Login</a>`;
      }
    }catch(e){ console.warn('session-widget render error', e); el.innerHTML = ''; }
  }

  function init(){
    applyStyles();
    const nodes = document.querySelectorAll('#session-area');
    nodes.forEach(renderOne);
    window.addEventListener('storage', ()=> document.querySelectorAll('#session-area').forEach(renderOne));
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
