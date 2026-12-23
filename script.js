{
  const $ = (id) => document.getElementById(id);
  const all = (selector) => [...document.querySelectorAll(selector)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (n) => Math.min(1, Math.max(0, n));

  // ---- Split headings into words so they can rise in one after another ----
  if (!calm) {
    all("h1, h2").forEach((heading) => {
      const words = heading.textContent.trim().split(/\s+/);
      heading.replaceChildren(...words.flatMap((word, n) => {
        const outer = document.createElement("span");
        const inner = document.createElement("span");
        outer.className = "w";
        outer.style.setProperty("--n", n);
        inner.textContent = word;
        outer.append(inner);
        return [outer, " "];
      }));
    });
  }
  all(".chips").forEach((list) => [...list.children].forEach((chip, n) => chip.style.setProperty("--n", n)));
  all(".systems article").forEach((card, i) => card.style.setProperty("--i", i));

  // ---- Play things once, when they come into view ----
  const seen = new IntersectionObserver((entries) => {
    entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      seen.unobserve(target);
      target.classList.add("in");
      if (target.matches(".card")) target.classList.add("play");
    });
  }, { threshold: 0.25, rootMargin: "0px 0px -6% 0px" });
  all("h2, .card, .chips").forEach((el) => seen.observe(el));

  // Pointing at a service card replays its picture.
  all(".card").forEach((card) => card.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse" || !card.classList.contains("play")) return;
    if (card.getAnimations({ subtree: true }).some((a) => a.playState === "running")) return;
    card.classList.remove("play");
    void card.offsetWidth;
    card.classList.add("play");
  }));

  // ---- Movement tied to the scroll position ----
  const hero = $("top");
  const scenes = all(".scene").map((el) => ({ el, p: null, e: null }));
  let heroNow = 0;
  let moving = false;
  const step = () => {
    moving = false;
    const vh = innerHeight;
    const ease = (now, target) => (now === null || Math.abs(target - now) < 0.001 ? target : now + (target - now) * 0.16);
    let busy = false;
    const heroTarget = clamp(scrollY / hero.offsetHeight);
    const next = ease(heroNow, heroTarget);
    busy ||= next !== heroTarget;
    heroNow = next;
    hero.style.setProperty("--h", next.toFixed(4));
    scenes.forEach((s) => {
      const { top, height, bottom } = s.el.getBoundingClientRect();
      if (top > vh * 1.3 || bottom < -vh * 0.3) { s.p = s.e = null; return; }
      const p = clamp((vh - top) / (vh + height));
      const e = clamp((vh - top) / (vh * 0.62));
      s.p = ease(s.p, p);
      s.e = ease(s.e, e);
      busy ||= s.p !== p || s.e !== e;
      s.el.style.setProperty("--p", s.p.toFixed(4));
      s.el.style.setProperty("--e", s.e.toFixed(4));
    });
    if (busy) queue();
  };
  const queue = () => { if (!moving) { moving = true; requestAnimationFrame(step); } };
  if (!calm) {
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    queue();
  }

  // ---- Hero phone leans towards the mouse ----
  const drawing = document.querySelector(".drawing .phone");
  if (!calm && matchMedia("(hover: hover)").matches) {
    hero.addEventListener("pointermove", (event) => {
      const box = hero.getBoundingClientRect();
      drawing.style.setProperty("--tx", `${((event.clientX - box.left) / box.width - 0.5) * 16}deg`);
      drawing.style.setProperty("--ty", `${(0.5 - (event.clientY - box.top) / box.height) * 10}deg`);
    });
    hero.addEventListener("pointerleave", () => { drawing.style.setProperty("--tx", "0deg"); drawing.style.setProperty("--ty", "0deg"); });
  }

  // ---- A pill that slides under the chosen item ----
  const slide = (pill, item) => {
    pill.style.width = item.offsetWidth + "px";
    pill.style.height = item.offsetHeight + "px";
    pill.style.transform = `translate(${item.offsetLeft}px, ${pill.classList.contains("mark") ? 0 : item.offsetTop}px)`;
  };

  // ---- Navigation marks the section on screen ----
  const mark = document.querySelector(".mark");
  const links = all("#nav a");
  const setLink = () => {
    const line = innerHeight * 0.4;
    let current = links[0];
    links.forEach((link) => { if (document.querySelector(link.hash).getBoundingClientRect().top <= line) current = link; });
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) current = links.at(-1);
    links.forEach((link) => { link.classList.toggle("on", link === current); link === current ? link.setAttribute("aria-current", "true") : link.removeAttribute("aria-current"); });
    slide(mark, current);
  };
  addEventListener("scroll", setLink, { passive: true });

  // ---- RenovAR story: the phone changes screen with the step being read ----
  const steps = all(".steps li");
  const phoneScreens = [...$("storyPhone").children];
  const reading = new IntersectionObserver((entries) => {
    entries.filter((entry) => entry.isIntersecting).forEach(({ target }) => {
      const n = steps.indexOf(target);
      steps.forEach((li, i) => li.classList.toggle("on", i === n));
      phoneScreens.forEach((img, i) => img.classList.toggle("on", i === n));
    });
  }, { rootMargin: "-48% 0px -48% 0px" });
  steps.forEach((li) => reading.observe(li));

  // ---- Demo video dialog ----
  const demo = $("demo");
  const demoVideo = demo.querySelector("video");
  $("openDemo").addEventListener("click", () => { demo.showModal(); demoVideo.play().catch(() => {}); });
  $("closeDemo").addEventListener("click", () => demo.close());
  demo.addEventListener("click", (event) => { if (event.target === demo) demo.close(); });
  demo.addEventListener("close", () => demoVideo.pause());

  // ---- Screens of Qurbani Hisa Manager ----
  const screens = [
    ["dashboard", "Dashboard", "The season at a glance: herd, payments and who still owes money."],
    ["animals", "Animals", "Every animal with its price, weight and how many shares are taken."],
    ["shares", "Shares", "Who holds which share of each bull."],
    ["expenses", "Expenses", "Each cost and which animals it is charged to."],
    ["reports", "Reports", "Season totals, with Excel and PDF downloads."],
    ["statement", "Statement", "One family's bill, ready to print or send."],
  ];
  const tabs = $("tabs");
  const shot = $("shot");
  const tabPill = document.createElement("i");
  const buttons = screens.map(([, name], index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = name;
    button.addEventListener("click", () => show(index));
    return button;
  });
  tabs.append(tabPill, ...buttons);
  let shown = -1;
  const show = (index) => {
    if (index === shown) return;
    const [file, name, text] = screens[index];
    if (shown >= 0) {
      if (!calm) {
        all(".ghost").forEach((old) => old.remove());
        const ghost = shot.cloneNode();
        ghost.removeAttribute("id");
        ghost.className = "ghost";
        ghost.alt = "";
        ghost.addEventListener("animationend", () => ghost.remove());
        shot.after(ghost);
      }
      shot.src = `media/hisa-${file}.webp`;
      shot.alt = `${name} screen of Qurbani Hisa Manager`;
    }
    shown = index;
    $("shotText").textContent = text;
    buttons.forEach((button, i) => button.setAttribute("aria-pressed", i === index));
    slide(tabPill, buttons[index]);
  };
  show(0);
  new IntersectionObserver(([entry], self) => {
    if (!entry.isIntersecting) return;
    self.disconnect();
    screens.forEach(([file]) => (new Image().src = `media/hisa-${file}.webp`));
  }, { rootMargin: "400px" }).observe(tabs);

  // ---- Cost rules: weight = share capacity, only animals present on the day ----
  const herd = [
    { name: "Bull 1", shares: 7, arrives: 10 },
    { name: "Goat 1", shares: 1, arrives: 12 },
    { name: "Bull 2", shares: 7, arrives: 14 },
    { name: "Goat 2", shares: 1, arrives: 17 },
  ];
  $("calcOut").innerHTML = herd.map((a) => `<div class="a"><span>${a.name}</span><i></i><b></b><small></small></div>`).join("");
  const rows = [...$("calcOut").children];
  const rupees = (n) => "Rs " + Math.round(n).toLocaleString("en-US");
  const calculate = () => {
    const amount = Math.min(10000000, Math.max(0, Number($("amount").value) || 0));
    const day = Number($("day").value);
    const units = herd.filter((a) => a.arrives <= day).reduce((sum, a) => sum + a.shares, 0);
    const perShare = amount / units;
    $("dayOut").textContent = `${day} May`;
    herd.forEach((a, i) => {
      const here = a.arrives <= day;
      const total = here ? perShare * a.shares : 0;
      const [, bar, sum, detail] = rows[i].children;
      rows[i].classList.toggle("off", !here);
      bar.style.width = `${amount ? (total / amount) * 100 : 0}%`;
      sum.textContent = rupees(total);
      detail.textContent = !here ? `Arrives ${a.arrives} May, so it pays nothing` : a.shares > 1 ? `${a.shares} shares, ${rupees(perShare)} each` : "One owner";
    });
  };
  $("calc").addEventListener("input", calculate);
  $("calc").addEventListener("submit", (event) => event.preventDefault());
  calculate();

  // ---- Hero video: plays by itself unless the visitor prefers less motion ----
  const loop = $("loop");
  const loopBtn = $("loopBtn");
  const label = () => (loopBtn.textContent = loop.paused ? "Play" : "Pause");
  loop.addEventListener("play", label);
  loop.addEventListener("pause", label);
  loopBtn.addEventListener("click", () => (loop.paused ? loop.play().catch(label) : loop.pause()));
  if (!calm) loop.play().catch(label);
  label();

  // ---- Copy email ----
  $("copy").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText("itsahad001@gmail.com");
      $("copy").textContent = "Email address copied";
    } catch {
      $("copy").textContent = "Select the address above to copy it";
    }
    setTimeout(() => ($("copy").textContent = "Copy email address"), 2500);
  });

  // ---- Measure the pills again when sizes change ----
  const remeasure = () => { setLink(); slide(tabPill, buttons[shown]); };
  addEventListener("resize", remeasure);
  document.fonts.ready.then(remeasure);
  remeasure();
}
