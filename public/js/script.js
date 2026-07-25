(function () {
  'use strict';

  const BALLOON_COLORS = ['#FF6B6B','#4ECDC4','#FFE66D','#FF69B4','#A66CFF','#45B7D1','#F7DC6F','#E74C3C','#2ECC71','#F39C12','#9B59B6','#1ABC9C','#E91E63','#00BCD4','#FF9800'];
  const DECOR_SYMBOLS = ['❤️','⭐','✨','💖','🌟','💕','✨','⭐'];
  const MESSAGE_LINES = ['Wishing you the most wonderful birthday','filled with joy, laughter, and all the','happiness in the world!','May all your dreams come true!','🎂 🎈 🎉'];

  let audioCtx = null;
  let isMuted = false;
  let masterGain = null;
  let melodyInterval = null;
  let confettiAnimId = null;
  let sparkleAnimId = null;
  let fireworksActive = false;
  let fireworksAnimId = null;
  let fireworksList = [];
  let particleList = [];
  let sharedNoiseBuffer = null;

  // Simple mobile detection
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth < 768;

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

  // Slideshow and Fireworks Elements
  const slideshowModal = document.getElementById('slideshowModal');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const slideshowContainer = document.getElementById('slideshowContainer');
  const fireworksCanvas = document.getElementById('fireworksCanvas');
  const finalHeartMessage = document.getElementById('finalHeartMessage');

  let slideshowTimeout = null;
  let fireworksActive = false;
  let fireworksAnimId = null;
  let fireworksList = [];
  let particleList = [];

  const CAPTIONS = [
    'Pure Joy ✨',
    'Smiling Bright 🌟',
    'Beautiful Memories 💖',
    'Lovely Moments 💕',
    'Sweetest Smile 😍',
    'Simply Beautiful 🌸',
    'Magical Times ✨',
    'Always Adorable ❤️'
  ];

  function lighten(hex, p) {
    const n = parseInt(hex.replace('#',''),16);
    return 'rgb('+Math.min(255,(n>>16)+p)+','+Math.min(255,((n>>8)&0xFF)+p)+','+Math.min(255,(n&0xFF)+p)+')';
  }

  function createBalloons() {
    const c = document.getElementById('balloonContainer');
    const count = isMobile ? 6 : 15;
    for (let i = 0; i < count; i++) {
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
    const count = isMobile ? 6 : 18;
    for (let i = 0; i < count; i++) {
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
    const pCount = isMobile ? 60 : 200;
    for (let i = 0; i < pCount; i++) {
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
      if (alive&&elapsed<duration) confettiAnimId = requestAnimationFrame(animate);
      else ctx.clearRect(0,0,canvas.width,canvas.height);
    }
    if (confettiAnimId) cancelAnimationFrame(confettiAnimId);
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
    const pCount = isMobile ? 15 : 50;
    for (let i = 0; i < pCount; i++) {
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
      sparkleAnimId = requestAnimationFrame(animate);
    }
    animate();
  }

  // Synth / SFX Sound Helper using existing AudioContext
  function playBoomSound(isHeart) {
    if (!audioCtx || isMuted) return;
    const now = audioCtx.currentTime;
    
    // Low frequency explosion boom
    const boomOsc = audioCtx.createOscillator();
    const boomGain = audioCtx.createGain();
    boomOsc.type = 'sine';
    boomOsc.frequency.setValueAtTime(isHeart ? 90 : 120, now);
    boomOsc.frequency.exponentialRampToValueAtTime(10, now + 1.2);
    
    boomGain.gain.setValueAtTime(0, now);
    boomGain.gain.linearRampToValueAtTime(isHeart ? 0.6 : 0.4, now + 0.05);
    boomGain.gain.exponentialRampToValueAtTime(0.01, now + 1.0);
    
    boomOsc.connect(boomGain);
    boomGain.connect(masterGain);
    boomOsc.start(now);
    boomOsc.stop(now + 1.2);

    // High frequency sizzle/sparkle noise using pre-generated or shared buffer
    try {
      if (!sharedNoiseBuffer) {
        const bufferSize = audioCtx.sampleRate * 0.6; // 0.6 seconds of noise
        sharedNoiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = sharedNoiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }
      }
      const noiseSource = audioCtx.createBufferSource();
      noiseSource.buffer = sharedNoiseBuffer;
      
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1800;
      filter.Q.value = 1.5;

      const noiseGain = audioCtx.createGain();
      noiseGain.gain.setValueAtTime(isHeart ? 0.15 : 0.08, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

      noiseSource.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(masterGain);
      noiseSource.start(now);
      noiseSource.stop(now + 0.6);
    } catch(e) {
      // Fallback if buffer creation fails
    }
  }

  function playWooshSound() {
    if (!audioCtx || isMuted) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(450, now + 0.8);
    
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(0.12, now + 0.2);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
    
    osc.connect(gainNode);
    gainNode.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.8);
  }

  // --- Fireworks Engine ---
  class Firework {
    constructor(startX, startY, targetX, targetY, isHeart) {
      this.x = startX;
      this.y = startY;
      this.startX = startX;
      this.startY = startY;
      this.targetX = targetX;
      this.targetY = targetY;
      this.isHeart = isHeart;
      
      const dx = targetX - startX;
      const dy = targetY - startY;
      this.distanceToTarget = Math.sqrt(dx * dx + dy * dy);
      this.distanceTraveled = 0;
      
      this.angle = Math.atan2(dy, dx);
      this.speed = this.isHeart ? 4.5 : 6;
      this.acceleration = 1.015;
      
      this.coordinates = [];
      this.coordinateCount = 3;
      while (this.coordinateCount--) {
        this.coordinates.push([this.x, this.y]);
      }
      this.color = `hsl(${Math.random() * 360}, 100%, 60%)`;
      if (this.isHeart) {
        this.color = `hsl(${340 + (Math.random() - 0.5) * 20}, 100%, 65%)`; // Pink/red tones for heart rocket
      }
      playWooshSound();
    }

    update(index) {
      this.coordinates.pop();
      this.coordinates.unshift([this.x, this.y]);
      
      this.speed *= this.acceleration;
      
      const vx = Math.cos(this.angle) * this.speed;
      const vy = Math.sin(this.angle) * this.speed;
      this.distanceTraveled = Math.sqrt(
        Math.pow(this.x - this.startX, 2) + Math.pow(this.y - this.startY, 2)
      );
      
      if (this.distanceTraveled >= this.distanceToTarget) {
        explodeFirework(this.targetX, this.targetY, this.isHeart, this.color);
        fireworksList.splice(index, 1);
      } else {
        this.x += vx;
        this.y += vy;
      }
    }

    draw(ctx) {
      ctx.beginPath();
      ctx.moveTo(this.coordinates[this.coordinates.length - 1][0], this.coordinates[this.coordinates.length - 1][1]);
      ctx.lineTo(this.x, this.y);
      ctx.strokeStyle = this.color;
      ctx.lineWidth = this.isHeart ? 3.5 : 2;
      ctx.stroke();
    }
  }

  class FireworkParticle {
    constructor(x, y, vx, vy, color, isHeart, targetX, targetY) {
      this.x = x;
      this.y = y;
      this.vx = vx;
      this.vy = vy;
      this.color = color;
      
      // If heart, we optionally target a specific position relative to heart center
      this.isHeart = isHeart;
      this.targetX = targetX;
      this.targetY = targetY;
      
      this.coordinates = [];
      this.coordinateCount = 5;
      while (this.coordinateCount--) {
        this.coordinates.push([this.x, this.y]);
      }
      
      this.alpha = 1;
      this.decay = isHeart ? 0.007 + Math.random() * 0.005 : 0.015 + Math.random() * 0.015;
      this.gravity = isHeart ? 0.015 : 0.05; // Less gravity on heart particles so they float and hold shape longer
      this.friction = isHeart ? 0.985 : 0.95;
    }

    update(index) {
      this.coordinates.pop();
      this.coordinates.unshift([this.x, this.y]);
      
      this.vx *= this.friction;
      this.vy *= this.friction;
      this.vy += this.gravity;
      
      this.x += this.vx;
      this.y += this.vy;
      
      this.alpha -= this.decay;
      if (this.alpha <= 0) {
        particleList.splice(index, 1);
      }
    }

    draw(ctx) {
      ctx.beginPath();
      ctx.moveTo(this.coordinates[this.coordinates.length - 1][0], this.coordinates[this.coordinates.length - 1][1]);
      ctx.lineTo(this.x, this.y);
      ctx.strokeStyle = this.color.replace(')', `, ${this.alpha})`).replace('hsl', 'hsla');
      ctx.lineWidth = this.isHeart ? 3 : 1.5;
      ctx.stroke();
    }
  }

  function explodeFirework(x, y, isHeart, rocketColor) {
    playBoomSound(isHeart);
    if (isHeart) {
      // Generate a classic parametric heart shape:
      // x = 16 * sin^3(t)
      // y = 13 * cos(t) - 5 * cos(2t) - 2 * cos(3t) - cos(4t)
      const particleCount = isMobile ? 80 : 200;
      for (let i = 0; i < particleCount; i++) {
        const t = (i / particleCount) * Math.PI * 2;
        const heartX = 16 * Math.pow(Math.sin(t), 3);
        const heartY = -(13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t));
        
        // Scale and add some speed variation
        const scale = 8.5; 
        const vx = heartX * scale * 0.05 * (0.9 + Math.random() * 0.2);
        const vy = heartY * scale * 0.05 * (0.9 + Math.random() * 0.2);
        
        const hue = 340 + (Math.random() - 0.5) * 30; // Soft red, deep pink, ruby sparkles
        const color = `hsl(${hue}, 100%, 60%)`;
        particleList.push(new FireworkParticle(x, y, vx, vy, color, true, heartX, heartY));
      }
    } else {
      const particleCount = isMobile ? 30 : 70;
      const hue = Math.random() * 360;
      const color = `hsl(${hue}, 100%, 55%)`;
      for (let i = 0; i < particleCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 6 + 2;
        const vx = Math.cos(angle) * speed;
        const vy = Math.sin(angle) * speed;
        particleList.push(new FireworkParticle(x, y, vx, vy, color, false));
      }
    }
  }

  function setupFireworksCanvas() {
    fireworksCanvas.width = window.innerWidth;
    fireworksCanvas.height = window.innerHeight;
  }

  function runFireworksLoop() {
    if (!fireworksActive) return;
    const ctx = fireworksCanvas.getContext('2d');
    
    // Semi-transparent clearing for beautiful trailing trails
    ctx.globalCompositeOperation = 'hard-light';
    ctx.fillStyle = 'rgba(5, 2, 12, 0.15)';
    ctx.fillRect(0, 0, fireworksCanvas.width, fireworksCanvas.height);
    ctx.globalCompositeOperation = 'lighter';
    
    let i = fireworksList.length;
    while (i--) {
      fireworksList[i].draw(ctx);
      fireworksList[i].update(i);
    }
    
    i = particleList.length;
    while (i--) {
      particleList[i].draw(ctx);
      particleList[i].update(i);
    }
    
    fireworksAnimId = requestAnimationFrame(runFireworksLoop);
  }

  function launchRocket(isHeart) {
    if (!fireworksActive) return;
    const startX = Math.random() * fireworksCanvas.width * 0.6 + fireworksCanvas.width * 0.2;
    const startY = fireworksCanvas.height;
    
    let targetX, targetY;
    if (isHeart) {
      targetX = fireworksCanvas.width / 2;
      targetY = fireworksCanvas.height * 0.42;
    } else {
      targetX = Math.random() * fireworksCanvas.width * 0.7 + fireworksCanvas.width * 0.15;
      targetY = Math.random() * fireworksCanvas.height * 0.35 + fireworksCanvas.height * 0.15;
    }
    fireworksList.push(new Firework(startX, startY, targetX, targetY, isHeart));
  }

  // --- Slideshow Controller ---
  function startSlideshow() {
    setupFireworksCanvas();
    window.addEventListener('resize', setupFireworksCanvas);
    
    // Clear out any previous card elements
    slideshowContainer.innerHTML = '';
    finalHeartMessage.classList.remove('visible');
    
    // Build Polaroid Elements
    const cards = [];
    IMAGES.forEach((src, idx) => {
      const card = document.createElement('div');
      card.className = 'polaroid-card init';
      
      // Random rotation and offset to make it look organic
      const rotation = (Math.random() - 0.5) * 16;
      card.style.setProperty('--rotation', `${rotation}deg`);
      
      // Random slide out directions
      const flyX = (Math.random() > 0.5 ? 1 : -1) * (250 + Math.random() * 150);
      const flyY = -200 - Math.random() * 200;
      const flyRotate = (Math.random() - 0.5) * 60;
      card.style.setProperty('--fly-x', `${flyX}px`);
      card.style.setProperty('--fly-y', `${flyY}px`);
      card.style.setProperty('--fly-rotate', `${flyRotate}deg`);
      
      const img = document.createElement('img');
      img.src = src;
      img.alt = `Birthday memories - ${idx + 1}`;
      
      const caption = document.createElement('div');
      caption.className = 'polaroid-caption';
      caption.textContent = CAPTIONS[idx % CAPTIONS.length];
      
      card.appendChild(img);
      card.appendChild(caption);
      slideshowContainer.appendChild(card);
      cards.push(card);
    });

    // Make modal visible
    slideshowModal.classList.remove('hidden');
    
    let currentIdx = 0;
    
    function showNext() {
      if (currentIdx >= cards.length) {
        // Transition to Fireworks section
        startFireworksPhase();
        return;
      }
      
      const card = cards[currentIdx];
      card.classList.remove('init');
      card.classList.add('enter');
      
      slideshowTimeout = setTimeout(() => {
        // Leave card
        card.classList.remove('enter');
        card.classList.add('leave');
        
        currentIdx++;
        // Start next slide quickly
        slideshowTimeout = setTimeout(showNext, 250);
      }, 3000); // 3 seconds showing each polaroid
    }
    
    // Trigger first slide
    slideshowTimeout = setTimeout(showNext, 600);
  }

  function startFireworksPhase() {
    fireworksActive = true;
    fireworksList = [];
    particleList = [];
    runFireworksLoop();

    // Initial blast of random fireworks
    let burstCount = 0;
    const interval = setInterval(() => {
      if (!fireworksActive) {
        clearInterval(interval);
        return;
      }
      launchRocket(false);
      burstCount++;
      
      if (burstCount >= 8) {
        clearInterval(interval);
        // After random fireworks, shoot the central heart firework!
        setTimeout(() => {
          if (!fireworksActive) return;
          launchRocket(true);
          
          // Show beating heart overlay text shortly after explosion
          setTimeout(() => {
            if (!fireworksActive) return;
            finalHeartMessage.classList.add('visible');
            
            // Loop heart explosions periodically to keep it beautiful
            const heartLoop = setInterval(() => {
              if (!fireworksActive) {
                clearInterval(heartLoop);
                return;
              }
              launchRocket(true);
            }, 3000);
          }, 1000);
        }, 1800);
      }
    }, 900);
  }

  function stopSlideshowAndFireworks() {
    clearTimeout(slideshowTimeout);
    fireworksActive = false;
    if (fireworksAnimId) cancelAnimationFrame(fireworksAnimId);
    slideshowModal.classList.add('hidden');
    finalHeartMessage.classList.remove('visible');
    window.removeEventListener('resize', setupFireworksCanvas);
    
    // Clear canvas
    const ctx = fireworksCanvas.getContext('2d');
    ctx.clearRect(0, 0, fireworksCanvas.width, fireworksCanvas.height);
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
    startSlideshow();
  });
  closeModalBtn.addEventListener('click', function() {
    stopSlideshowAndFireworks();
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
