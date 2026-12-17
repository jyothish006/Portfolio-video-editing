(() => {
  const origin = 'https://www.youtube.com';
  let active;
  let api;

  function loadAPI() {
    if (window.YT?.Player) return Promise.resolve(window.YT);
    if (!api) {
      api = new Promise((resolve, reject) => {
        window.onYouTubeIframeAPIReady = () => resolve(window.YT);
        const script = document.createElement('script');
        script.src = origin + '/iframe_api';
        script.onerror = reject;
        document.head.append(script);
      });
    }
    return api;
  }

  function activate(entry) {
    if (active && active !== entry) active.pause();
    active = entry;
  }

  window.addEventListener('scroll', () => active?.onScroll(), { passive: true });
  document.querySelectorAll('#work .video-grid').forEach(grid => {
    grid.addEventListener('hidevideos', () => {
      if (active && grid.contains(active.container)) active.pause();
    });
  });

  document.querySelectorAll('.showreel-video, .video-card .video-wrapper[data-video-id]').forEach(container => {
    const thumb = container.querySelector('.showreel-thumbnail, .video-thumb');
    if (!thumb || !container.dataset.videoId) return;
    const image = thumb.querySelector('img:not([src])');
    if (image) image.src = 'https://i.ytimg.com/vi/' + encodeURIComponent(container.dataset.videoId) + '/hqdefault.jpg';

    thumb.addEventListener('click', () => {
      const card = container.closest('.video-card');
      const title = card?.querySelector('h3')?.textContent || 'Video Editing Showreel';
      const url = new URL('/embed/' + encodeURIComponent(container.dataset.videoId), origin);
      url.search = new URLSearchParams({
        autoplay: 1, playsinline: 1, controls: 1, enablejsapi: 1, origin: location.origin
      });
      if (container.dataset.youtubeSi) url.searchParams.set('si', container.dataset.youtubeSi);

      const frame = document.createElement('iframe');
      frame.title = title;
      frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.allowFullscreen = true;

      // Keep the existing correction for high-density mobile previews.
      function measure(event) {
        if (event.origin !== origin || event.source !== frame.contentWindow) return;
        let data;
        try { data = JSON.parse(event.data); } catch { return; }
        const size = data?.info?.size;
        if (data?.event !== 'initialDelivery' || !size) return;
        window.removeEventListener('message', measure);
        const ratio = window.devicePixelRatio;
        if (ratio > 1.1 && ratio <= 5 &&
            Math.abs(size.width - container.clientWidth / ratio) < 2 &&
            Math.abs(size.height - container.clientHeight / ratio) < 2) {
          frame.style.setProperty('--player-size', (100 * ratio) + '%');
        }
      }
      window.addEventListener('message', measure);

      let player;
      let playing = false;
      let pauseOnStart = false;
      let startY = window.scrollY;
      const entry = {
        container,
        onScroll() {
          // Loading an iframe can shift the page before its first frame.
          const rect = container.getBoundingClientRect();
          if (rect.bottom <= 0 || rect.top >= innerHeight ||
              (playing && Math.abs(window.scrollY - startY) >= 8)) {
            entry.pause();
          }
        },
        pause() {
          if (active === entry) active = null;
          if (playing) player.pauseVideo();
          else pauseOnStart = true;
        }
      };

      activate(entry);
      frame.src = url.href;
      container.replaceChildren(frame);
      loadAPI().then(YT => {
        new YT.Player(frame, { events: {
          onReady({ target }) {
            player = target;
          },
          onStateChange({ data, target }) {
            if (data === YT.PlayerState.PLAYING) {
              playing = true;
              startY = window.scrollY;
              if (pauseOnStart) {
                pauseOnStart = false;
                target.pauseVideo();
                return;
              }
              activate(entry);
            } else if (data === YT.PlayerState.PAUSED || data === YT.PlayerState.ENDED) {
              playing = false;
              pauseOnStart = false;
              if (active === entry) active = null;
            }
          },
          onError({ data }) {
            if (active === entry) active = null;
            if (!container.contains(frame)) return;
            const link = document.createElement('a');
            link.href = origin + '/watch?v=' + encodeURIComponent(container.dataset.videoId);
            link.target = '_blank';
            link.rel = 'noopener';
            link.className = 'youtube-fallback';
            link.textContent = 'Watch on YouTube ↗';
            link.setAttribute('aria-label', 'Watch ' + title + ' on YouTube');
            const poster = thumb.querySelector('img');
            if (poster) link.prepend(poster.cloneNode());
            frame.replaceWith(link);
            console.warn('YouTube embed failed', container.dataset.videoId, data);
          }
        } });
      }).catch(() => {
        // YouTube's built-in controls still work if its API is blocked.
        if (active === entry) active = null;
        api = null;
      });
    }, { once: true });
  });
})();
