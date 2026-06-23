(function () {
  'use strict';

  const BALLOON_COLORS = ['#FF6B6B','#4ECDC4','#FFE66D','#FF69B4','#A66CFF','#45B7D1','#F7DC6F','#E74C3C','#2ECC71','#F39C12','#9B59B6','#1ABC9C','#E91E63','#00BCD4','#FF9800'];
  const DECOR_SYMBOLS = ['❤️','⭐','✨','💖','🌟','💕','✨','⭐'];
  const MESSAGE_LINES = ['Wishing you the most wonderful birthday','filled with joy, laughter, and all the','happiness in the world!','May all your dreams come true!','🎂 🎈 🎉'];

  let audioCtx = null;
  let isMuted = false;
  let masterGain = null;
  let melodyInterval = null;
  let animationId = null;

  const IMAGES = [
    'images/IMG-20250627-WA0009.jpg',
    'images/IMG-20260308-WA0060.jpg',
    'images/IMG-20260308-WA0065 (3) (1).jpg',
    'images/IMG-20260329-WA0012.jpg',
    'images/IMG-20260510-WA0040.jpg',
    'images/IMG-20260510-WA0041.jpg',
    'images/Snapchat-800912278.jpg',
    'images/WhatsApp Image 2026-01-03 at 13.09.28 (2).jpeg'
  ];

  let overlay = document.getElementById('overlay');
  let messageEl = document.getElementById('message');
  let muteBtn = document.getElementById('muteBtn');
  let galleryBtn = document.getElementById('galleryBtn');
  let galleryGrid = document.getElementById('galleryGrid');

  function lighten(hex, p) {
    const n = parseInt(hex.replace('#',''),16);
    return 'rgb('+Math.min(255,(n>>16)+p)+','+Math.min(255,((n>>8)&0xFF)+p)+','+Math.min(255,(n&0xFF)+p)+')';
  }

  function createBalloons() {
    const c = document.getElementById('balloonContainer');
    for (let i = 0; i < 15; i++) {
      const b = document.createElement('div');
      b.className = 'balloon';
      const color = BALLOON_COLORS[i % BALLOON_COLORS.length];
      b.style.background = 'radial-gradient(circle at 35% 30%, '+lighten(color,40)+', '+color+')';
      b.style.left = (Math.random()*85+5)+'%';
      b.style.animationDuration = (8+Math.random()*10)+'s';
      b.style.animationDelay = (Math.random()*10)+'s';
      b.style.width = (30+Math.random()*28)+'px';
      b.style.height = (38+Math.random()*34)+'px';
      const sh = document.createElement('div');
      sh.className = 'shimmer';
      b.appendChild(sh);
      const st = document.createElement('div');
      st.className = 'string';
      b.appendChild(st);
      c.appendChild(b);
    }
  }

  function createDecors() {
    const c = document.getElementById('decorContainer');
    for (let i = 0; i < 18; i++) {
      const d = document.createElement('div');
      d.className = 'decor';
      d.textContent = DECOR_SYMBOLS[i % DECOR_SYMBOLS.length];
      d.style.left = (Math.random()*90+5)+'%';
      d.style.fontSize = (0.7+Math.random()*1.2)+'rem';
      d.style.animationDuration = (12+Math.random()*14)+'s';
      d.style.animationDelay = (Math.random()*12)+'s';
      c.appendChild(d);
    }
  }

  function createConfetti(canvas, duration) {
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ['#FFD700','#FF69B4','#FF6B6B','#A66CFF','#4ECDC4','#FFE66D','#E74C3C','#2ECC71','#F39C12','#00BCD4','#E91E63'];
    const particles = [];
    for (let i = 0; i < 200; i++) {
      const burst = Math.random()>0.5?'center':'top';
      particles.push({
        x: burst==='center'?canvas.width/2+(Math.random()-0.5)*canvas.width*0.6:Math.random()*canvas.width,
        y: burst==='center'?canvas.height/2+(Math.random()-0.5)*canvas.height*0.4:-20,
        vx: (Math.random()-0.5)*12,
        vy: (Math.random()-0.7)*10-2,
        color: colors[Math.floor(Math.random()*colors.length)],
        size: Math.random()*10+4,
        rotation: Math.random()*360,
        rotSpeed: (Math.random()-0.5)*10,
        gravity: 0.15+Math.random()*0.1,
        opacity: 1,
        fadeSpeed: 0.003+Math.random()*0.005
      });
    }
    const startTime = performance.now();
    function animate() {
      const elapsed = performance.now()-startTime;
      ctx.clearRect(0,0,canvas.width,canvas.height);
      let alive = false;
      for (const p of particles) {
        if (p.opacity<=0) continue;
        alive = true;
        p.vy += p.gravity;
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotSpeed;
        const lr = elapsed/duration;
        if (lr>0.6) p.opacity = Math.max(0, 1-(lr-0.6)/0.4);
        if (p.y>canvas.height+50||p.x<-50||p.x>canvas.width+50) p.opacity=0;
        if (p.opacity>0) {
          ctx.save();
          ctx.translate(p.x,p.y);
          ctx.rotate(p.rotation*Math.PI/180);
          ctx.globalAlpha = p.opacity;
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size/2,-p.size/4,p.size,p.size/2);
          ctx.restore();
        }
      }
      if (alive&&elapsed<duration) animationId = requestAnimationFrame(animate);
      else ctx.clearRect(0,0,canvas.width,canvas.height);
    }
    if (animationId) cancelAnimationFrame(animationId);
    animate();
  }

  function createSparkles() {
    const canvas = document.getElementById('sparkleCanvas');
    const ctx = canvas.getContext('2d');
    let w, h;
    function resize() { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; }
    resize();
    window.addEventListener('resize', resize);
    const particles = [];
    for (let i = 0; i < 50; i++) {
      particles.push({
        x: Math.random()*w,
        y: Math.random()*h,
        size: Math.random()*3+1,
        speedX: (Math.random()-0.5)*0.5,
        speedY: -(Math.random()*0.3+0.1),
        opacity: Math.random()*0.8+0.2,
        opacitySpeed: 0.005+Math.random()*0.01,
        direction: 1
      });
    }
    function animate() {
      ctx.clearRect(0,0,w,h);
      for (const p of particles) {
        p.x += p.speedX;
        p.y += p.speedY;
        p.opacity += p.opacitySpeed*p.direction;
        if (p.opacity>=0.9) p.direction=-1;
        if (p.opacity<=0.1) p.direction=1;
        if (p.y<-5) { p.y=h+5; p.x=Math.random()*w; }
        if (p.x<-5) p.x=w+5;
        if (p.x>w+5) p.x=-5;
        ctx.beginPath();
        ctx.arc(p.x,p.y,p.size,0,Math.PI*2);
        ctx.fillStyle = 'rgba(255,215,0,'+(p.opacity*0.7)+')';
        ctx.fill();
        if (p.size>2) {
          ctx.beginPath();
          ctx.arc(p.x,p.y,p.size*0.3,0,Math.PI*2);
          ctx.fillStyle = 'rgba(255,255,255,'+(p.opacity*0.9)+')';
          ctx.fill();
        }
      }
      animationId = requestAnimationFrame(animate);
    }
    animate();
  }

  function typewriter() {
    return new Promise(resolve => {
      let li=0, ci=0;
      function typeLine() {
        if (li>=MESSAGE_LINES.length) { resolve(); return; }
        const line = MESSAGE_LINES[li];
        const el = document.createElement('div');
        el.className = 'line';
        const sp = document.createElement('span');
        const cur = document.createElement('span');
        cur.className = 'cursor-blink';
        el.appendChild(sp);
        el.appendChild(cur);
        messageEl.appendChild(el);
        ci=0;
        function tc() {
          if (ci<line.length) {
            sp.textContent+=line[ci];
            ci++;
            setTimeout(tc, line[ci-1]===' '?40:35+Math.random()*30);
          } else {
            cur.remove();
            li++;
            setTimeout(typeLine,350);
          }
        }
        tc();
      }
      typeLine();
    });
  }

  function initAudio() {
    if (audioCtx) return;
    audioCtx = new (window.AudioContext||window.webkitAudioContext)();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.15;
    masterGain.connect(audioCtx.destination);
  }

  function playNote(freq,startTime,duration,type) {
    if (!audioCtx||isMuted) return;
    type=type||'triangle';
    const osc = audioCtx.createOscillator();
    const ng = audioCtx.createGain();
    osc.type=type;
    osc.frequency.value=freq;
    ng.gain.setValueAtTime(0,startTime);
    ng.gain.linearRampToValueAtTime(0.3,startTime+0.02);
    ng.gain.linearRampToValueAtTime(0.2,startTime+duration*0.6);
    ng.gain.linearRampToValueAtTime(0,startTime+duration);
    osc.connect(ng);
    ng.connect(masterGain);
    osc.start(startTime);
    osc.stop(startTime+duration);
  }

  function playMelody() {
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const bpm = 140;
    const beat = 60 / bpm;

    // "Happy Birthday to You" in the key of C
    // C4=261.63 D4=293.66 E4=329.63 F4=349.23 G4=392.00 A4=440.00 Bb4=466.16 C5=523.25
    const C4=261.63, D4=293.66, E4=329.63, F4=349.23, G4=392.00, A4=440.00, Bb4=466.16, C5=523.25;

    // melody: [freq, startBeat, durationBeats]
    const melody = [
      // "Hap-py birth-day to you"
      [C4, 0,    0.75],
      [C4, 0.75, 0.25],
      [D4, 1,    1],
      [C4, 2,    1],
      [F4, 3,    1],
      [E4, 4,    2],
      // "Hap-py birth-day to you"
      [C4, 6,    0.75],
      [C4, 6.75, 0.25],
      [D4, 7,    1],
      [C4, 8,    1],
      [G4, 9,    1],
      [F4, 10,   2],
      // "Hap-py birth-day dear Chuu-ty"
      [C4, 12,   0.75],
      [C4, 12.75,0.25],
      [C5, 13,   1],
      [A4, 14,   1],
      [F4, 15,   1],
      [E4, 16,   1],
      [D4, 17,   1],
      // "Hap-py birth-day to you"
      [Bb4,18,   0.75],
      [Bb4,18.75,0.25],
      [A4, 19,   1],
      [F4, 20,   1],
      [G4, 21,   1],
      [F4, 22,   2]
    ];

    // Simple bass harmony notes
    const harmonies = [
      [C4/2, 0,  6, 'sine'],
      [C4/2, 6,  6, 'sine'],
      [F4/2, 12, 3, 'sine'],
      [C4/2, 15, 3, 'sine'],
      [F4/2, 18, 3, 'sine'],
      [C4/2, 21, 3, 'sine']
    ];

    for (const [f, startBeat, dur] of melody) {
      playNote(f, now + startBeat * beat, dur * beat, 'triangle');
    }
    for (const [f, startBeat, dur, t] of harmonies) {
      playNote(f, now + startBeat * beat, dur * beat, t);
    }

    const totalBeats = 25;
    melodyInterval = setTimeout(() => {
      if (!isMuted) playMelody();
    }, totalBeats * beat * 1000);
  }

  function stopMelody() {
    if (melodyInterval) {
      clearTimeout(melodyInterval);
      melodyInterval=null;
    }
  }

  function toggleMute() {
    isMuted = !isMuted;
    if (masterGain) masterGain.gain.value = isMuted?0:0.15;
    muteBtn.textContent = isMuted?'🔇':'🔊';
    if (!isMuted) playMelody();
    else stopMelody();
  }

  function startCelebration() {
    overlay.classList.add('hidden');
    initAudio();
    playMelody();
    muteBtn.classList.add('visible');
    createConfetti(document.getElementById('confettiCanvas'),5000);
    createSparkles();
    typewriter().then(() => {
      galleryBtn.classList.add('visible');
    });
  }

  overlay.addEventListener('click', startCelebration);
  overlay.addEventListener('touchend', function(e) {
    e.preventDefault();
    startCelebration();
  });
  muteBtn.addEventListener('click', toggleMute);
  galleryBtn.addEventListener('click', function() {
    galleryGrid.innerHTML = '';
    for (const src of IMAGES) {
      const img = document.createElement('img');
      img.src = src;
      img.alt = 'Birthday photo';
      img.loading = 'lazy';
      galleryGrid.appendChild(img);
    }
    galleryGrid.classList.add('open');
    galleryBtn.textContent = '🎉 Enjoy the Memories! 🎉';
    galleryBtn.style.opacity = '0.5';
    galleryBtn.style.pointerEvents = 'none';
  });
  window.addEventListener('resize', function() {
    const cc = document.getElementById('confettiCanvas');
    if (cc) { cc.width=window.innerWidth; cc.height=window.innerHeight; }
    const sc = document.getElementById('sparkleCanvas');
    if (sc) { sc.width=window.innerWidth; sc.height=window.innerHeight; }
  });
  createBalloons();
  createDecors();
})();
