// Automatically blur elements that have CSS background-image set.
// Safe, non-destructive: moves the background into an absolutely positioned blurred layer
(function(){
  function applyBlurTo(el, radius){
    try{
      const cs = window.getComputedStyle(el);
      if(!cs) return;
      const bg = cs.backgroundImage;
      if(!bg || bg === 'none') return;

      // create blurred background layer
      const layer = document.createElement('div');
      layer.className = 'bg-blur-layer';
      layer.style.position = 'absolute';
      layer.style.inset = '0';
      layer.style.backgroundImage = bg;
      layer.style.backgroundSize = cs.backgroundSize || 'cover';
      layer.style.backgroundPosition = cs.backgroundPosition || 'center';
      layer.style.backgroundRepeat = cs.backgroundRepeat || 'no-repeat';
      layer.style.filter = `blur(${radius}px)`;
      layer.style.webkitFilter = `blur(${radius}px)`;
      layer.style.zIndex = '0';
      layer.style.pointerEvents = 'none';

      // ensure element is positioned
      if(cs.position === 'static' || !cs.position) el.style.position = 'relative';

      // remove the original background so it doesn't show through
      el.style.backgroundImage = 'none';

      // wrap children into content container if not already
      if(!el.querySelector('.bg-content')){
        const content = document.createElement('div');
        content.className = 'bg-content';
        // copy existing children into content
        while(el.firstChild) content.appendChild(el.firstChild);
        content.style.position = 'relative';
        content.style.zIndex = '1';
        el.appendChild(layer);
        el.appendChild(content);
      } else {
        // already has content wrapper; just insert layer before it
        const content = el.querySelector('.bg-content');
        el.insertBefore(layer, content);
        content.style.position = 'relative';
        content.style.zIndex = '1';
      }
    }catch(e){console.warn('blur-bg failed for element', el, e)}
  }

  function run(){
    const radius = 6; // px, changeable
    const all = document.querySelectorAll('body, body *');
    all.forEach(el=>{
  // do not blur actual buttons or common button-like controls (including anchor CTAs)
  const skipSelector = 'button, input[type="button"], input[type="submit"], input[type="image"], select, textarea, [role="button"], a[role="button"], a.btn, .btn, .product-btn, .marketing-cta, .no-blur';
      try{ if(el.matches && el.matches(skipSelector)) return; }catch(e){}
      // skip images, videos, iframes
      const tag = (el.tagName||'').toLowerCase();
      if(['img','video','iframe','svg'].includes(tag)) return;
      const cs = window.getComputedStyle(el);
      if(cs && cs.backgroundImage && cs.backgroundImage !== 'none') applyBlurTo(el, radius);
    });
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
