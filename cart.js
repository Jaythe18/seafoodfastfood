(() => {
  const KEY = 'site_cart_v1';

  function qs(sel, el = document) { return el.querySelector(sel); }
  function qsa(sel, el = document) { return Array.from(el.querySelectorAll(sel)); }

  function loadCart() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch(_) { return []; }
  }
  function saveCart(cart) { localStorage.setItem(KEY, JSON.stringify(cart)); }

  function formatPrice(num){ return '₱' + Number(num).toLocaleString(); }

  function getItemData(button){
    const item = button.closest('.item');
    if(!item) return null;
    const name = (qs('h3', item) || {textContent:''}).textContent.trim();
    const priceText = (qs('.price', item) || {textContent:'0'}).textContent;
    const price = parseInt(priceText.replace(/[^0-9]/g,'')) || 0;
    const img = (qs('img', item) || {}).src || '';
    return {name, price, img};
  }

  function updateBadge(){
    const cart = loadCart();
    const count = cart.reduce((s,i)=> s + (i.qty||0), 0);
    qsa('.icon-cart span').forEach(span => span.textContent = count);
  }

  function renderDrawer(){
    let drawer = qs('.cart-drawer');
    if(!drawer){
      drawer = document.createElement('aside');
      drawer.className = 'cart-drawer';
      drawer.innerHTML = `
        <div class="cart-head"><strong>Your cart</strong><button class="cart-close">✕</button></div>
        <div class="cart-items"></div>
        <div class="cart-footer">
          <div class="cart-total">Total: ₱0</div>
          <div class="cart-actions"><button class="cart-clear">Clear</button> <button class="cart-checkout">Checkout</button></div>
        </div>
      `;
      document.body.appendChild(drawer);
      drawer.querySelector('.cart-close').addEventListener('click', ()=> drawer.classList.remove('open'));
      drawer.querySelector('.cart-clear').addEventListener('click', ()=>{ saveCart([]); updateBadge(); renderDrawer(); });
      drawer.querySelector('.cart-checkout').addEventListener('click', ()=> {
        window.location.href = 'checkout.html';
      });
    }

    const itemsEl = qs('.cart-items', drawer);
    const cart = loadCart();
    itemsEl.innerHTML = '';
    if(cart.length === 0){ itemsEl.innerHTML = '<div class="empty">Your cart is empty</div>'; }
    let total = 0;
    cart.forEach((it, idx)=>{
      total += it.price * it.qty;
      const row = document.createElement('div'); row.className = 'cart-item';
      row.innerHTML = `
        <img src="${it.img}" alt="${it.name}">
        <div class="meta"><div class="name">${it.name}</div><div class="price">${formatPrice(it.price)}</div></div>
        <div class="qty"> <button class="dec">−</button><span>${it.qty}</span><button class="inc">+</button></div>
        <button class="remove">Remove</button>
      `;
      itemsEl.appendChild(row);
      qs('.inc', row).addEventListener('click', ()=>{ cart[idx].qty++; saveCart(cart); updateBadge(); renderDrawer(); });
      qs('.dec', row).addEventListener('click', ()=>{ if(cart[idx].qty>1) cart[idx].qty--; else cart.splice(idx,1); saveCart(cart); updateBadge(); renderDrawer(); });
      qs('.remove', row).addEventListener('click', ()=>{ cart.splice(idx,1); saveCart(cart); updateBadge(); renderDrawer(); });
    });
    qs('.cart-total', drawer).textContent = 'Total: ' + formatPrice(total);
    return drawer;
  }

  function addToCartFrom(button){
    const data = getItemData(button);
    if(!data) return;
    const cart = loadCart();
    const existing = cart.find(c => c.name === data.name && c.price === data.price);
    if(existing) existing.qty = (existing.qty||1) + 1; else cart.push({name: data.name, price: data.price, img: data.img, qty: 1});
    saveCart(cart);
    updateBadge();
    const drawer = renderDrawer(); drawer.classList.add('open');
    // small feedback animation
    button.animate([{transform:'scale(1)'},{transform:'scale(1.06)'},{transform:'scale(1)'}], {duration:200});
  }

  function init(){
    // attach to Add-to-cart buttons
    qsa('.addCart').forEach(btn => btn.addEventListener('click', ()=> addToCartFrom(btn)));

    // make cart icon toggle drawer
    qsa('.icon-cart').forEach(el=> el.addEventListener('click', ()=>{
      const drawer = renderDrawer(); drawer.classList.toggle('open');
    }));

    updateBadge();
    renderDrawer();

    // inject minimal styles for drawer
    if(!qs('#cart-styles')){
      const s = document.createElement('style'); s.id = 'cart-styles';
      s.textContent = `
        .cart-drawer{position:fixed;right:18px;top:80px;width:360px;max-width:90vw;background:#fff;color:#111;border-radius:12px;box-shadow:0 12px 40px rgba(0,0,0,0.2);padding:12px;transform:translateY(-6px);opacity:0;transition:all .22s ease;z-index:9999}
        .cart-drawer.open{opacity:1;transform:none}
        .cart-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}
        .cart-items{max-height:320px;overflow:auto}
        .cart-item{display:flex;align-items:center;gap:8px;padding:8px;border-bottom:1px solid #eee}
        .cart-item img{width:56px;height:56px;object-fit:cover;border-radius:6px}
        .cart-item .meta{flex:1}
        .cart-item .qty{display:flex;align-items:center;gap:6px}
        .cart-item button{background:#eee;border:0;padding:6px;border-radius:6px;cursor:pointer}
        .cart-footer{margin-top:8px;display:flex;justify-content:space-between;align-items:center}
        .cart-actions button{background:linear-gradient(90deg,#ff7a00,#ff4b00);border:0;color:#fff;padding:8px 12px;border-radius:8px;cursor:pointer}
        .empty{padding:12px;color:#666}
      `;
      document.head.appendChild(s);
    }
  }

  // initialize on DOM ready
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

})();
