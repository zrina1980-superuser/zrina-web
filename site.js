(() => {
  const dialog = document.getElementById("legal");
  const open = document.getElementById("legal-open");
  if (dialog && open && typeof dialog.showModal === "function") open.addEventListener("click", () => dialog.showModal());

  const prefersDark = matchMedia("(prefers-color-scheme: dark)");
  const html = document.documentElement;
  
  function getTheme() {
    const stored = localStorage.getItem("theme");
    if (stored) return stored;
    return prefersDark.matches ? "dark" : "light";
  }
  
  function setTheme(theme) {
    const isDark = theme === "dark";
    html.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
    updateToggleButton(isDark);
  }
  
  function updateToggleButton(isDark) {
    const isEnglish = document.documentElement.lang === "en";
    const lightLabel = isEnglish ? "Switch to light theme" : "Prebacite na svjetlu temu";
    const darkLabel = isEnglish ? "Switch to dark theme" : "Prebacite na tamnu temu";
    const lightText = isEnglish ? "Light theme" : "Svjetla tema";
    const darkText = isEnglish ? "Dark theme" : "Tamna tema";
    
    document.querySelectorAll(".theme-toggle").forEach(toggle => {
      toggle.classList.toggle("dark", isDark);
      toggle.setAttribute("aria-label", isDark ? lightLabel : darkLabel);
      
      const label = toggle.querySelector(".theme-label");
      if (label) {
        label.textContent = isDark ? lightText : darkText;
      }
    });
  }
  
  function initTheme() {
    const theme = getTheme();
    html.setAttribute("data-theme", theme);
    updateToggleButton(theme === "dark");
  }
  
  initTheme();
  
  document.querySelectorAll(".theme-toggle").forEach(toggle => {
    toggle.addEventListener("click", () => {
      const current = html.getAttribute("data-theme") || "dark";
      const newTheme = current === "dark" ? "light" : "dark";
      setTheme(newTheme);
    });
  });
  
  prefersDark.addEventListener("change", () => {
    if (!localStorage.getItem("theme")) {
      initTheme();
    }
  });

  const canvas = document.getElementById("bg-canvas");
  if (!canvas || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ctx = canvas.getContext("2d");
  let w = 0, h = 0, dots = [];
  
  function getCanvasColors() {
    const isDark = html.getAttribute("data-theme") === "dark" || (html.getAttribute("data-theme") === null && prefersDark.matches);
    return isDark 
      ? { dot: "rgba(0,240,255,.7)", line: "rgba(168,85,247,{alpha})" }
      : { dot: "rgba(6,182,212,.5)", line: "rgba(79,70,229,{alpha})" };
  }
  
  function resize() {
    w = canvas.width = innerWidth;
    h = canvas.height = innerHeight;
    dots = Array.from({ length: Math.min(60, Math.round(w * h / 28000)) }, () => ({
      x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25
    }));
  }
  function frame() {
    const colors = getCanvasColors();
    ctx.clearRect(0, 0, w, h);
    for (const a of dots) {
      a.x = (a.x + a.vx + w) % w;
      a.y = (a.y + a.vy + h) % h;
      ctx.fillStyle = colors.dot;
      ctx.fillRect(a.x, a.y, 1.6, 1.6);
      for (const b of dots) {
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 120 && a !== b) {
          const alpha = (1 - d / 120) * .25;
          ctx.strokeStyle = colors.line.replace("{alpha}", alpha);
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    requestAnimationFrame(frame);
  }
  addEventListener("resize", resize);
  resize();
  frame();
})();
