export default {
  mounted(el) {
    el.style.position = el.style.position || 'relative';
    el.style.overflow = el.style.overflow || 'hidden';
    el.addEventListener('pointerdown', (e) => {
      const rect = el.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const ripple = document.createElement('span');
      ripple.style.position = 'absolute';
      ripple.style.borderRadius = '9999px';
      ripple.style.pointerEvents = 'none';
      ripple.style.left = `${e.clientX - rect.left - size/2}px`;
      ripple.style.top = `${e.clientY - rect.top - size/2}px`;
      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.background = 'rgba(255,255,255,0.35)';
      ripple.style.transform = 'scale(0)';
      ripple.style.transition = 'transform 300ms ease, opacity 500ms ease';
      el.appendChild(ripple);
      requestAnimationFrame(() => { ripple.style.transform = 'scale(1)'; ripple.style.opacity = '0'; });
      setTimeout(() => ripple.remove(), 500);
    });
  }
}

