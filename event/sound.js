// NPC 頁面共用音效：背景音樂 + 講話音效
(() => {
  // 依照網頁檔名找音樂，例如 teacher1.html 會播 music/teacher1.mp3
  const page = location.pathname.split("/").pop().replace(".html", "");
  const bgm = new Audio(`../music/${page}.mp3`);
  bgm.loop = true;
  let volume = 40; // 背景音樂預設音量 0 到 100
  try { volume = localStorage.getItem("yzu_bgm_volume") ?? volume; } catch {}
  bgm.volume = volume / 100;

  // 每個角色的講話音高（數字越大聲音越尖）
  const pitches = {
    teacher1: 520, teacher2: 300, teacher3: 360, teacher4: 440, teacher5: 600,
    teacher6: 340, people1: 400, money: 700, fire: 220, meow: 880
  };
  const pitch = pitches[page] || 440;

  let muted = false;
  let ctx = null;
  let lastBeep = 0;

  // 產生一聲短短的像素風「嗶」
  function beep() {
    if (muted || !ctx || ctx.state !== "running") return;
    const now = ctx.currentTime;
    if (now - lastBeep < 0.07) return; // 避免聲音黏在一起
    lastBeep = now;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "square";
    osc.frequency.value = pitch;
    gain.gain.setValueAtTime(0.06, now); // 講話音效音量
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  // 瀏覽器規定使用者互動後才能出聲，所以點畫面或按鍵時啟動
  function unlock() {
    if (!ctx) ctx = new AudioContext();
    if (ctx.state === "suspended") ctx.resume();
    if (!muted && bgm.paused) bgm.play().catch(() => {});
  }
  document.addEventListener("click", unlock, true);
  document.addEventListener("keydown", unlock, true);
  unlock(); // 先試著直接播放

  // 對話文字一有變化（打字中）就發出音效
  const textEl = document.getElementById("dialogue-text");
  if (textEl) {
    new MutationObserver(() => {
      if (textEl.textContent) beep();
    }).observe(textEl, { childList: true });
  }

  // 右下角靜音按鈕
  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = "🔊 聲音：開";
  btn.style.cssText =
    "position:fixed;right:16px;bottom:16px;z-index:100;padding:8px 12px;" +
    "background:#1e272e;color:#fff;border:3px solid #fff;box-shadow:3px 3px 0 #000;" +
    "font-family:inherit;cursor:pointer;";
  btn.addEventListener("click", () => {
    muted = !muted;
    btn.textContent = muted ? "🔇 聲音：關" : "🔊 聲音：開";
    if (muted) bgm.pause();
    else bgm.play().catch(() => {});
    btn.blur(); // 避免之後按空白鍵時又切換到聲音
  });
  btn.addEventListener("keydown", (e) => e.stopPropagation());
  document.body.appendChild(btn);

  // 音量拉桿
  const box = document.createElement("label");
  box.style.cssText =
    "position:fixed;right:16px;bottom:66px;z-index:100;display:flex;align-items:center;gap:8px;" +
    "padding:8px 12px;background:#1e272e;color:#fff;border:3px solid #fff;box-shadow:3px 3px 0 #000;";
  const slider = document.createElement("input");
  slider.type = "range";
  slider.min = 0;
  slider.max = 100;
  slider.value = volume;
  slider.style.cssText = "width:100px;accent-color:#2ecc71;";
  slider.addEventListener("input", () => {
    bgm.volume = slider.value / 100;
    try { localStorage.setItem("yzu_bgm_volume", slider.value); } catch {}
  });
  slider.addEventListener("keydown", (e) => e.stopPropagation());
  box.append("音量", slider);
  document.body.appendChild(box);
})();
