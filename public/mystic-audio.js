// ── Shared Web Audio + speech helper for the interactive tools ──
// Exposes window.MysticAudio with: playShuffle, playFlip, playBell, playReveal,
// speak(text), plus soundOn/voiceOn flags and ensureCtx(). All zero-dependency.
(function () {
  var audioCtx = null;
  var cachedVoice = null;

  function ensureCtx() {
    if (!audioCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  // a soft papery shuffle / swish
  function playShuffle() {
    var ctx = ensureCtx();
    if (!ctx) return;
    var now = ctx.currentTime;
    var dur = 0.5;
    var buffer = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < data.length; i++) {
      var t = i / data.length;
      var env = Math.sin(Math.PI * t);
      data[i] = (Math.random() * 2 - 1) * env * 0.55;
    }
    var src = ctx.createBufferSource();
    src.buffer = buffer;
    var filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2400;
    filter.Q.value = 0.6;
    var gain = ctx.createGain();
    gain.gain.value = 0.35;
    src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
    src.start(now);
  }

  // a crisp card-flip thunk
  function playFlip() {
    var ctx = ensureCtx();
    if (!ctx) return;
    var now = ctx.currentTime;
    var o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(420, now);
    o.frequency.exponentialRampToValueAtTime(180, now + 0.12);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.3, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    o.connect(g); g.connect(ctx.destination);
    o.start(now); o.stop(now + 0.25);
  }

  // a single soft bell
  function playBell() {
    var ctx = ensureCtx();
    if (!ctx) return;
    var now = ctx.currentTime;
    var o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.value = 1180;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.3, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
    o.connect(g); g.connect(ctx.destination);
    o.start(now); o.stop(now + 1.5);
  }

  // a soft ascending "reveal" shimmer
  function playReveal() {
    var ctx = ensureCtx();
    if (!ctx) return;
    var now = ctx.currentTime;
    var notes = [660, 880, 1320];
    notes.forEach(function (f, idx) {
      var o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f;
      var g = ctx.createGain();
      var t = now + idx * 0.09;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.12, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      o.connect(g); g.connect(ctx.destination);
      o.start(t); o.stop(t + 0.55);
    });
  }

  // pick a soft en-US female voice if available
  function pickVoice() {
    if (!('speechSynthesis' in window)) return null;
    var voices = window.speechSynthesis.getVoices();
    if (!voices || !voices.length) return null;
    var prefs = ['Google US English', 'Samantha', 'Microsoft Zira', 'Microsoft Aria', 'Karen', 'Moira'];
    for (var i = 0; i < prefs.length; i++) {
      for (var j = 0; j < voices.length; j++) {
        if (voices[j].name.indexOf(prefs[i]) === 0) return voices[j];
      }
    }
    for (var k = 0; k < voices.length; k++) {
      if (voices[k].lang === 'en-US') return voices[k];
    }
    return voices[0] || null;
  }

  function speak(text) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (!cachedVoice) cachedVoice = pickVoice();
    var u = new SpeechSynthesisUtterance(text);
    if (cachedVoice) u.voice = cachedVoice;
    u.lang = 'en-US';
    u.rate = 0.88;
    u.pitch = 1.05;
    u.volume = 1;
    window.speechSynthesis.speak(u);
  }
  function stopSpeak() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  }

  if ('speechSynthesis' in window) {
    window.speechSynthesis.onvoiceschanged = function () { cachedVoice = pickVoice(); };
  }

  window.MysticAudio = {
    ensureCtx: ensureCtx,
    playShuffle: playShuffle,
    playFlip: playFlip,
    playBell: playBell,
    playReveal: playReveal,
    speak: speak,
    stopSpeak: stopSpeak
  };
})();
