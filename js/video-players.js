// Video rows: show thumbnail first, play video on click.
(() => {
  let stop = null;

  const filters = document.querySelectorAll('#work .video-filter button');
  filters.forEach(button => {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      stop?.();
      stop = null;
      filters.forEach(option => {
        const grid = document.getElementById(option.getAttribute('aria-controls'));
        const selected = option === button;
        option.setAttribute('aria-pressed', String(selected));
        if (!selected) grid.dispatchEvent(new Event('hidevideos'));
        grid.hidden = !selected;
      });
    });
  });

  document.querySelectorAll('.video-card .video-wrapper[data-drive-id]').forEach(box => {
    const thumb = box.querySelector('.video-thumb');
    if (!thumb) return;

    const img = thumb.querySelector('img');
    const driveId = box.dataset.driveId;

    const backups = driveId ? [
      `https://drive.google.com/thumbnail?id=${encodeURIComponent(driveId)}&sz=w1600`,
      `https://lh3.googleusercontent.com/d/${encodeURIComponent(driveId)}=w1600`
    ] : [];

    // Thumbnail fallback
    if (img) {
      const next = () => {
        if (!backups.length) return img.remove();

        img.referrerPolicy = 'no-referrer';
        img.src = backups.shift();
      };

      img.addEventListener('error', next);

      if (img.complete && !img.naturalWidth) {
        next();
      }
    }

    // Play video inside the card
    thumb.addEventListener('click', () => {
      const id = box.dataset.driveId;
      if (!id) return;

      if (stop) stop();

      box.classList.add('is-playing');
      const file = encodeURIComponent(id);
      const player = document.createElement('iframe');
      player.src = `https://drive.google.com/file/d/${file}/preview`;
      player.title = thumb.getAttribute('aria-label') || 'Google Drive video';
      player.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
      player.allowFullscreen = true;
      player.referrerPolicy = 'strict-origin-when-cross-origin';

      // Drive uses a 300px minimum player height. Scale the entire preview
      // into smaller cards so the controls stay visible after rotation.
      const mobile = matchMedia('(max-width: 760px)');
      const fit = () => {
        const height = box.clientHeight;
        if (!mobile.matches || !height || height >= 300) {
          player.removeAttribute('style');
          return;
        }
        const scale = height / 300;
        player.style.width = (box.clientWidth / scale) + 'px';
        player.style.height = '300px';
        player.style.transform = 'scale(' + scale + ')';
      };
      fit();
      box.replaceChildren(player);
      const observer = new ResizeObserver(fit);
      observer.observe(box);
      mobile.addEventListener('change', fit);

      const direct = document.createElement('a');
      direct.className = 'drive-video-link';
      direct.href = `https://drive.google.com/file/d/${encodeURIComponent(id)}/view`;
      direct.target = '_blank';
      direct.rel = 'noopener';
      direct.textContent = 'Open in Drive ↗';
      box.after(direct);

      stop = () => {
        direct.remove();
        observer.disconnect();
        mobile.removeEventListener('change', fit);
        box.replaceChildren(thumb);
        box.classList.remove('is-playing');
      };
    });
  });
})();
