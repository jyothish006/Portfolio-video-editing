const components = [
  ["progress-component", "components/progress.html"],
  ["navbar-component", "components/navbar.html"],
  ["hero-component", "components/hero.html"],
  ["marquee-component", "components/marquee.html"],
  ["work-component", "components/work.html"],
  ["about-component", "components/about.html"],
  ["showreel-component", "components/showreel.html"],
  ["contact-component", "components/contact.html"],
  ["project-dialog-component", "components/project-dialog.html"],
];

// Live Server injects scripts into inline SVGs in fetched HTML fragments.
// Build all three wave layers from the same curve after the fragment loads.
function buildWaves(host) {
  const ns = 'http://www.w3.org/2000/svg';
  for (const layer of ['a', 'b', 'c']) {
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'flow-wave wave-' + layer);
    svg.setAttribute('viewBox', '0 0 2880 400');
    svg.setAttribute('preserveAspectRatio', 'none');
    for (const offset of [-18, 0, 18]) {
      const curve = document.createElementNS(ns, 'path');
      curve.setAttribute('d', host.dataset.wavePath);
      curve.setAttribute('transform', 'translate(0 ' + offset + ')');
      svg.append(curve);
    }
    host.append(svg);
  }
}

async function loadComponent(targetId, path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Could not load ${path}: ${response.status}`);
  const target = document.getElementById(targetId);
  target.innerHTML = await response.text();
  target.querySelectorAll('[data-wave-path]').forEach(buildWaves);
}

try {
  await Promise.all(components.map(([id, path]) => loadComponent(id, path)));

  // Load scripts only after every HTML component is in the page.
  for (const path of [
    "js/portfolio.js",
    "js/showreel.js",
    "js/video-players.js",
  ]) {
    const script = document.createElement("script");
    script.src = path;
    script.defer = false;
    document.body.appendChild(script);
    await new Promise((resolve, reject) => {
      script.onload = resolve;
      script.onerror = () => reject(new Error(`Could not load ${path}`));
    });
  }
} catch (error) {
  console.error("Portfolio loading error:", error);
  document.body.insertAdjacentHTML(
    "afterbegin",
    '<p style="padding:16px;background:#fee;color:#900">Some portfolio files could not load. Run this project with a local server (not by opening index.html directly).</p>'
  );
}
