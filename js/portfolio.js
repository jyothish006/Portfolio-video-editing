const $ = (q, el = document) => el.querySelector(q);
    const $$ = (q, el = document) => [...el.querySelectorAll(q)];
    const clamp = v => Math.min(1, Math.max(0, v));
    const ease = v => v * v * (3 - 2 * v);
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const reduceMotion = motionQuery.matches;

    const nav = $('.site-nav'), progress = $('.progress'), processGrid = $('.process-grid');

    // Wrap each word in a span so it can be animated on its own.
    function wrapWords(root, build) {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(node => {
        const parts = node.textContent.split(/(\s+)/).filter(Boolean);
        node.replaceWith(...parts.map(part => /^\s+$/.test(part) ? document.createTextNode(part) : build(part)));
      });
    }

    const reelSection = $('.showreel-section'), reel = $('.showreel'), aboutCopy = $$('.about-copy');
    const litWords = [];
    const workTitle = $('.work-heading');
    if (!reduceMotion && 'IntersectionObserver' in window) {
      const headings = $$('main h2:not(.work-heading), .skills-panel h3');
      headings.forEach(heading => {
        let i = 0;
        wrapWords(heading, word => {
          const span = document.createElement('span');
          span.className = 'heading-word';
          span.style.setProperty('--word-index', i++);
          span.textContent = word;
          return span;
        });
        heading.classList.add('heading-reveal');
      });
      const captions = $$('.video-wrapper h3, .about-note, .skills-subtitle, .showreel-content p, .contact-bottom p');
      captions.forEach(copy => {
        let i = 0;
        wrapWords(copy, word => {
          const span = document.createElement('span');
          span.className = 'copy-word';
          span.style.setProperty('--word-index', i++);
          span.textContent = word;
          return span;
        });
      });

      // Replay only after the entire text block has left the viewport.
      const textObserver = new IntersectionObserver(entries => entries.forEach(entry => {
        entry.target.classList.toggle('text-visible', entry.isIntersecting);
      }));
      [...headings, ...captions].forEach(node => textObserver.observe(node));

      aboutCopy.forEach(copy => wrapWords(copy, word => {
        const span = document.createElement('span');
        span.className = 'lit-word';
        span.textContent = word;
        litWords.push(span);
        return span;
      }));
    }

    // Fill the whole title as it enters the viewport, keeping the type still.
    function paintWorkTitle(vh) {
      if (!workTitle) return;
      const top = workTitle.getBoundingClientRect().top;
      const progress = clamp((vh - top) / (vh * .34));
      const position = ((1 - progress) * 100).toFixed(2) + '%';
      if (workTitle.style.getPropertyValue('--fill-position') !== position) {
        workTitle.style.setProperty('--fill-position', position);
      }
    }

    function paintSections(vh) {
    // -----------------------------------------
    // ABOUT TEXT ANIMATION
    // -----------------------------------------

    if (aboutCopy.length) {

        const top =
            aboutCopy[0]
                .getBoundingClientRect()
                .top;

        const height =
            aboutCopy[
                aboutCopy.length - 1
            ].getBoundingClientRect().bottom
            - top;

        const read =
            clamp(
                (vh * .95 - top) /
                (height + vh * .15)
            );

        litWords.forEach(
            (word, i) =>
                word.classList.toggle(
                    'lit',
                    i < read * litWords.length
                )
        );
    }


    // -----------------------------------------
    // SHOWREEL
    // -----------------------------------------

    if (!reel || !reelSection) {
        return;
    }

    const reelTop =
        reelSection
            .getBoundingClientRect()
            .top;


    // -----------------------------------------
    // DESKTOP
    //
    // Keep original animation.
    // -----------------------------------------

    if (window.innerWidth > 760) {

        const grow =
            ease(
                clamp(
                    (vh - reelTop) /
                    (vh * .7)
                )
            );

        const pan =
            clamp(
                (vh - reelTop) /
                (vh * 1.1)
            );


        reel.style.setProperty(
            '--grow',
            grow.toFixed(3)
        );

        reel.style.setProperty(
            '--pan',
            pan.toFixed(3)
        );

    }


    // -----------------------------------------
    // MOBILE
    //
    // IMPORTANT:
    // Never scale the showreel.
    //
    // YouTube / Google Drive iframe rendering
    // can break when a parent is transformed.
    // -----------------------------------------

    else {

        reel.style.setProperty(
            '--grow',
            '1'
        );

        reel.style.setProperty(
            '--pan',
            '0'
        );

        reel.style.transform =
            'none';

    }
}

    function readScroll() {
      const y = window.scrollY, vh = window.innerHeight;
      const max = document.documentElement.scrollHeight - vh;
      nav.classList.toggle('scrolled', y > 24);
      progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      paintWorkTitle(vh);
      if (!reduceMotion) {
        paintSections(vh);
        if (processGrid) {
        const r = processGrid.getBoundingClientRect();
        processGrid.style.setProperty('--line-p', clamp((vh - r.top) / (vh * .7)).toFixed(3));
        }
      }
    }

    window.addEventListener('scroll', readScroll, { passive: true });
    window.addEventListener('resize', readScroll);
    readScroll();

    if (!reduceMotion && window.matchMedia('(pointer: fine)').matches) {
      // 3D tilt on the work cards
      $$('.work-card').forEach(card => {
        card.addEventListener('pointermove', e => {
          const r = card.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
          card.style.transform = `perspective(800px) rotateX(${-y * 7}deg) rotateY(${x * 7}deg) translateY(-7px)`;
        });
        card.addEventListener('pointerleave', () => card.style.transform = '');
      });
    }

    // Mobile menu
    const menuButton = $('.menu-btn'), navLinks = $('.nav-links');
    const setMenu = open => {
      navLinks.classList.toggle('open', open);
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.textContent = open ? 'CLOSE −' : 'MENU +';
    };
    menuButton.addEventListener('click', () => setMenu(!navLinks.classList.contains('open')));
    $$('a', navLinks).forEach(link => link.addEventListener('click', () => setMenu(false)));
    document.addEventListener('click', e => { if (!nav.contains(e.target)) setMenu(false); });

    // Staggered reveals
    $$('.work-card').forEach((c, i) => c.style.setProperty('--d', `${(i % 3) * .12}s`));
    $$('.skill-list span').forEach((c, i) => c.style.setProperty('--d', `${.2 + i * .08}s`));
    $$('.tool-row').forEach((c, i) => c.style.setProperty('--d', `${.45 + i * .1}s`));
    const reveals = $$('.reveal, .reveal-left');
    if ('IntersectionObserver' in window && !reduceMotion) {
      const observer = new IntersectionObserver(entries => entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }), { threshold: .12 });
      reveals.forEach(el => observer.observe(el));
    } else {
      reveals.forEach(el => el.classList.add('visible'));
    }

    // Filters, with an entrance animation
    const filters = $$('.filter'), cards = $$('.work-card');
    filters.forEach(button => button.addEventListener('click', () => {
      const selected = button.dataset.filter;
      filters.forEach(item => {
        item.classList.toggle('active', item === button);
        item.setAttribute('aria-pressed', String(item === button));
      });
      let shown = 0;
      cards.forEach(card => {
        const show = selected === 'all' || card.dataset.category === selected;
        card.classList.toggle('is-hidden', !show);
        if (!show) return;
        card.classList.add('visible');
        if (!reduceMotion && card.animate) card.animate(
          [{ opacity: 0, scale: .9 }, { opacity: 1, scale: 1 }],
          { duration: 450, delay: shown++ * 80, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
      });
      readScroll();
    }));

    // Category dialog: mouse and keyboard
    const dialog = $('#projectDialog'), closeButton = $('#dialogClose');
    const background = $$('body > nav, body > main, body > footer');
    let opener = null;
    const openDialog = card => {
      opener = card;
      $('#dialogTitle').textContent = card.dataset.title;
      $('#dialogDescription').textContent = card.dataset.description;
      dialog.classList.add('open');
      background.forEach(el => el.inert = true);
      document.body.style.overflow = 'hidden';
      closeButton.focus();
    };
    const closeDialog = () => {
      if (!dialog.classList.contains('open')) return;
      dialog.classList.remove('open');
      background.forEach(el => el.inert = false);
      document.body.style.overflow = '';
      opener.focus({ preventScroll: true });
    };
    // Play the Motion Graphics Drive video directly inside its existing card.
    const playDriveInline = card => {
      if (card.classList.contains('is-playing')) return;

      const match = (card.dataset.driveUrl || '').match(/\/file\/d\/([^/]+)/);
      const thumb = card.querySelector('.work-thumb');
      if (!match || !thumb) return;

      const fileId = match[1];
      const originalArtwork = thumb.innerHTML;
      const player = document.createElement('iframe');
      player.src = `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/preview`;
      const projectTitle = card.dataset.title || 'Selected project';
      player.title = `${projectTitle} video player`;
      player.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
      player.allowFullscreen = true;
      player.referrerPolicy = 'strict-origin-when-cross-origin';
      player.loading = 'eager';

      thumb.classList.add('is-playing');
      thumb.replaceChildren(player);

      const stopButton = document.createElement('button');
      stopButton.type = 'button';
      stopButton.className = 'work-video-close';
      stopButton.setAttribute('aria-label', `Stop video and return to ${projectTitle} thumbnail`);
      stopButton.textContent = '×';
      thumb.appendChild(stopButton);

      // Avoid presenting the card as a button while it contains an interactive player.
      card.removeAttribute('role');
      card.removeAttribute('tabindex');
      card.removeAttribute('aria-haspopup');
      card.setAttribute('aria-label', `${projectTitle} video is playing inside this card`);
      card.classList.add('is-playing');

      const stopInlinePlayer = () => {
        player.src = 'about:blank';
        thumb.classList.remove('is-playing');
        thumb.innerHTML = originalArtwork;
        card.classList.remove('is-playing');
        card.setAttribute('role', 'button');
        card.tabIndex = 0;
        card.setAttribute('aria-label', `Play ${card.dataset.title || 'project'} video inside this card`);
        card.focus({ preventScroll: true });
      };
      stopButton.addEventListener('click', event => {
        event.stopPropagation();
        stopInlinePlayer();
      });
    };

    cards.forEach(card => {
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      if (card.dataset.driveUrl) {
        card.setAttribute('aria-label', `Play ${card.dataset.title || 'project'} video inside this card`);
      } else {
        card.setAttribute('aria-haspopup', 'dialog');
      }
      const openCard = () => {
        if (card.classList.contains('is-playing')) return;
        if (card.dataset.driveUrl) playDriveInline(card);
        else openDialog(card);
      };
      card.addEventListener('click', openCard);
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault(); openCard();
        }
      });
    });
    closeButton.addEventListener('click', closeDialog);
    dialog.addEventListener('click', e => { if (e.target === dialog) closeDialog(); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') { closeDialog(); setMenu(false); }
    });

    if ($('#year')) $('#year').textContent = new Date().getFullYear();
