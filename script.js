// --- ODTWARZACZ ---
const bgAudio = document.getElementById("bgAudio");
const player = document.getElementById("player");
if (bgAudio && player) {
    const byId = (id) => document.getElementById(id);
    const playBtn = byId("playBtn"), playIcon = byId("playIcon"), playerState = byId("playerState");
    const muteBtn = byId("muteBtn"), muteIcon = byId("muteIcon");
    const volumeSlider = byId("volumeSlider"), volumeBars = byId("volumeBars"), volumeValue = byId("volumeValue");
    const seekSlider = byId("seekSlider"), timeNow = byId("timeNow"), timeTotal = byId("timeTotal");
    let isSeeking = false;

    const formatTime = (s) => isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "0:00";
    const play = () => bgAudio.play().catch(() => {});

    function showPlayState() {
        const playing = !bgAudio.paused;
        player.classList.toggle("playing", playing);
        playIcon.className = playing ? "fa-solid fa-pause" : "fa-solid fa-play";
        playBtn.setAttribute("aria-label", playing ? "Pauza" : "Odtwórz");
        playerState.textContent = playing ? "Aktualnie grane" : "Pauza";
    }
    function showVolume() {
        const volume = bgAudio.muted ? 0 : bgAudio.volume;
        const percent = Math.round(volume * 100) + "%";
        volumeSlider.value = volume;
        volumeSlider.setAttribute("aria-valuetext", percent);
        volumeBars.style.setProperty("--val", percent);
        volumeValue.textContent = percent;
        muteIcon.className = "fa-solid " + (volume === 0 ? "fa-volume-xmark" : volume < 0.5 ? "fa-volume-low" : "fa-volume-high");
        muteBtn.setAttribute("aria-label", volume === 0 ? "Włącz dźwięk" : "Wycisz");
    }
    function showTime(time) {
        const ratio = bgAudio.duration ? time / bgAudio.duration : 0;
        seekSlider.value = ratio * 1000;
        seekSlider.style.setProperty("--val", ratio * 100 + "%");
        seekSlider.setAttribute("aria-valuetext", formatTime(time));
        timeNow.textContent = formatTime(time);
        timeTotal.textContent = formatTime(bgAudio.duration);
    }

    ["play", "pause"].forEach(evt => bgAudio.addEventListener(evt, showPlayState));
    bgAudio.addEventListener("volumechange", showVolume);
    ["timeupdate", "loadedmetadata"].forEach(evt => bgAudio.addEventListener(evt, () => { if (!isSeeking) showTime(bgAudio.currentTime); }));

    playBtn.addEventListener("click", () => { if (bgAudio.paused) play(); else bgAudio.pause(); });
    muteBtn.addEventListener("click", () => {
        if (bgAudio.muted || bgAudio.volume === 0) {
            bgAudio.muted = false;
            if (bgAudio.volume === 0) bgAudio.volume = 1;
        } else bgAudio.muted = true;
    });
    volumeSlider.addEventListener("input", () => { bgAudio.volume = Number(volumeSlider.value); bgAudio.muted = false; });
    seekSlider.addEventListener("input", () => { isSeeking = true; showTime(seekSlider.value / 1000 * (bgAudio.duration || 0)); });
    seekSlider.addEventListener("change", () => { if (bgAudio.duration) bgAudio.currentTime = seekSlider.value / 1000 * bgAudio.duration; isSeeking = false; });

    // Na ekranach dotykowych odtwarzacz rozwija się po dotknięciu
    document.addEventListener("click", (e) => {
        if (!player.contains(e.target)) player.classList.remove("active");
        else if (window.matchMedia("(hover: none)").matches && !e.target.closest("button, input")) player.classList.toggle("active");
    });

    const volumeTest = new Audio();
    volumeTest.volume = 0.5;
    if (volumeTest.volume !== 0.5) player.classList.add("no-volume");

    // Przeglądarki często blokują dźwięk do pierwszego kliknięcia, wtedy muzyka rusza po nim.
    // Gdy już raz zagra, przycisk pauzy działa normalnie.
    const startEvents = ["click", "touchend", "keydown"];
    const startOnGesture = (e) => { if (bgAudio.paused && !player.contains(e.target)) play(); };
    startEvents.forEach(evt => window.addEventListener(evt, startOnGesture));
    bgAudio.addEventListener("playing", () => startEvents.forEach(evt => window.removeEventListener(evt, startOnGesture)), { once: true });

    showPlayState(); showVolume(); showTime(0);
    play();
}

// --- TYPEWRITER ---
const words = ["Szyszkens", "Ryszkens", "Szyszkens", "Ryszkens"];
let wordIndex = 0, charIndex = 0, isDeleting = false;
const typewriterElement = document.getElementById("typewriter");
function typeEffect() {
    if (!typewriterElement) return;
    const currentWord = words[wordIndex];
    if (isDeleting) { typewriterElement.textContent = currentWord.substring(0, charIndex - 1); charIndex--; }
    else { typewriterElement.textContent = currentWord.substring(0, charIndex + 1); charIndex++; }
    let typeSpeed = isDeleting ? 40 : 80;
    if (!isDeleting && charIndex === currentWord.length) { typeSpeed = 2000; isDeleting = true; }
    else if (isDeleting && charIndex === 0) { isDeleting = false; wordIndex = (wordIndex + 1) % words.length; typeSpeed = 400; }
    setTimeout(typeEffect, typeSpeed);
}
typeEffect();



// --- BIO POD KORONĄ ---
const bioWrap = document.getElementById("bioWrap");
const crownBtn = document.getElementById("crownBtn");
const bio = document.getElementById("bio");
if (bioWrap && crownBtn && bio) {
    const isMouse = (e) => e.pointerType === "mouse";
    const setBio = (open) => bioWrap.classList.toggle("open", open);
    // Otwiera korona, zamyka dopiero zjechanie z korony i tekstu
    crownBtn.addEventListener("pointerenter", (e) => { if (isMouse(e)) setBio(true); });
    bioWrap.addEventListener("pointerleave", (e) => { if (isMouse(e)) setBio(false); });
    crownBtn.addEventListener("focus", () => { if (crownBtn.matches(":focus-visible")) setBio(true); });
    crownBtn.addEventListener("blur", () => setBio(false));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setBio(false); });
    // Telefon: dotknięcie korony otwiera i zamyka, dotknięcie obok zamyka
    document.addEventListener("click", (e) => {
        if (crownBtn.contains(e.target)) { setBio(isMouse(e) || !bioWrap.classList.contains("open")); }
        else if (!bio.contains(e.target)) setBio(false);
    });
}

// --- LANYARD ---
const DISCORD_ID = "1014641968938225756";
async function fetchDiscordStatus() {
    try {
        const response = await fetch(`https://api.lanyard.rest/v1/users/${DISCORD_ID}`);
        const json = await response.json(); if (!json.success) return;
        const statusDot = document.getElementById("discordStatusDot");
        if (statusDot) statusDot.className = `status-dot ${json.data.discord_status}`;
    } catch (e) {}
}
fetchDiscordStatus(); setInterval(fetchDiscordStatus, 10000);

// --- EFEKTY TYLKO NA KOMPUTER (3D Tilt, Spotlight, Magnetyczne) ---
const contentCard = document.querySelector('.content');
const spotlight = document.getElementById("cursorSpotlight");

if (window.innerWidth > 768) {
    // 3D Tilt
    if (contentCard) {
        document.addEventListener('mousemove', (e) => {
            const { innerWidth, innerHeight } = window;
            const x = (e.clientX - innerWidth / 2) / (innerWidth / 2);
            const y = (e.clientY - innerHeight / 2) / (innerHeight / 2);
            contentCard.style.transform = `rotateX(${-y * 8}deg) rotateY(${x * 8}deg)`;
            const rect = contentCard.getBoundingClientRect();
            contentCard.style.setProperty('--mouse-x', (e.clientX - rect.left) + 'px');
            contentCard.style.setProperty('--mouse-y', (e.clientY - rect.top) + 'px');
        });
        document.addEventListener('mouseleave', () => { contentCard.style.transform = `rotateX(0deg) rotateY(0deg)`; });
    }

    // Spotlight
    let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2, spotX = mouseX, spotY = mouseY;
    document.addEventListener('mousemove', (e) => { mouseX = e.clientX; mouseY = e.clientY; });
    function updateSpotlight() {
        spotX += (mouseX - spotX) * 0.15; spotY += (mouseY - spotY) * 0.15;
        if (spotlight) spotlight.style.transform = `translate(${spotX}px, ${spotY}px) translate(-50%, -50%)`;
        requestAnimationFrame(updateSpotlight);
    }
    if (spotlight) updateSpotlight();

    // Magnetyczne przyciski
    document.querySelectorAll('.magnetic').forEach(el => {
        el.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            el.style.transform = `translate(${x * 0.35}px, ${y * 0.35}px)`;
        });
        el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
}

// --- GWIAZDKI W TLE (Działają wszędzie, ale mniej na mobile) ---
const canvas = document.getElementById('particles'); const ctx = canvas.getContext('2d');
let particles = []; let pMouse = { x: -1000, y: -1000 };
function resizeCanvas() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
resizeCanvas(); window.addEventListener('resize', resizeCanvas);
class Particle {
    constructor() { this.x = Math.random() * canvas.width; this.y = Math.random() * canvas.height; this.vx = (Math.random() - 0.5) * 0.3; this.vy = (Math.random() - 0.5) * 0.3; this.size = Math.random() * 1.5 + 0.5; this.baseOpacity = Math.random() * 0.5 + 0.15; this.opacity = this.baseOpacity; }
    update() {
        this.x += this.vx; this.y += this.vy;
        if (this.x < 0) this.x = canvas.width; if (this.x > canvas.width) this.x = 0;
        if (this.y < 0) this.y = canvas.height; if (this.y > canvas.height) this.y = 0;
        const dx = this.x - pMouse.x; const dy = this.y - pMouse.y; const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 150) { this.opacity = this.baseOpacity + (1 - dist / 150) * 0.6; } else { this.opacity += (this.baseOpacity - this.opacity) * 0.05; }
    }
    draw() {
        // Ośmioramienna gwiazdka: długi pion, krótszy poziom, małe ukosy
        const r = 6 + this.size * 5, waist = r * 0.07;
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, this.opacity * 1.3)})`;
        ctx.beginPath();
        for (let i = 0; i < 16; i++) {
            const length = i % 2 ? waist : i % 8 === 0 ? r : i % 4 === 0 ? r * 0.75 : r * 0.4;
            const angle = i * Math.PI / 8;
            ctx.lineTo(this.x + Math.sin(angle) * length, this.y - Math.cos(angle) * length);
        }
        ctx.closePath();
        ctx.fill();
    }
}
if (canvas) {
    const particleCount = window.innerWidth <= 768 ? 30 : 90;
    for (let i = 0; i < particleCount; i++) particles.push(new Particle());
    document.addEventListener('mousemove', (e) => { pMouse.x = e.clientX; pMouse.y = e.clientY; });
    (function animateParticles() { ctx.clearRect(0, 0, canvas.width, canvas.height); particles.forEach(p => { p.update(); p.draw(); }); requestAnimationFrame(animateParticles); })();
}

// --- KOŃ BIEGNĄCY PO KRAWĘDZI KARTY ---
// Rysuje konia zwróconego w prawo. Ziemia jest na y = 0, wysokość ok. 95 jednostek, phase 0-1 to jeden krok galopu.
function drawHorse(c, phase) {
    const TAU = Math.PI * 2, wave = (shift) => Math.sin((phase + shift) * TAU);
    const limb = (x1, y1, w1, x2, y2, w2) => {
        const a = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(a), ny = Math.cos(a);
        c.beginPath();
        c.moveTo(x1 + nx * w1, y1 + ny * w1); c.lineTo(x2 + nx * w2, y2 + ny * w2);
        c.arc(x2, y2, w2, a + Math.PI / 2, a - Math.PI / 2, true);
        c.lineTo(x1 - nx * w1, y1 - ny * w1); c.arc(x1, y1, w1, a - Math.PI / 2, a - Math.PI * 1.5, true);
        c.fill();
    };
    // Noga: kopyto odpycha się od ziemi, potem wraca górą do przodu
    const leg = (hipX, hipY, shift, bend, thick) => {
        const t = (((phase + shift) % 1) + 1) % 1, stance = 0.32;
        let fx, fy = 0;
        if (t < stance) fx = 27 - 56 * (t / stance);
        else { const s = (t - stance) / (1 - stance); fx = -29 + 56 * (s * s * (3 - 2 * s)); fy = -Math.sin(s * Math.PI) * 21; }
        const l1 = 23, l2 = 25;
        let dx = fx, dy = fy - hipY;
        const reach = Math.hypot(dx, dy), d = Math.min(reach, l1 + l2 - 0.5);
        dx *= d / reach; dy *= d / reach;
        const a = Math.atan2(dy, dx) + bend * Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d));
        const kx = hipX + Math.cos(a) * l1, ky = hipY + Math.sin(a) * l1, ex = hipX + dx, ey = hipY + dy;
        limb(hipX, hipY, thick, kx, ky, 3.2); limb(kx, ky, 3, ex, ey, 1.9);
        const h = Math.atan2(ey - ky, ex - kx) - 0.75;
        limb(ex, ey, 2, ex + Math.cos(h) * 5, ey + Math.sin(h) * 5, 2.7);
    };
    c.save();
    c.translate(0, -4 + wave(0.1) * 3);
    c.rotate(wave(0.35) * 0.05);

    c.fillStyle = '#a9a9b2'; // dalsze nogi
    leg(-23, -47, 0.12, 1, 8.5); leg(19, -45, 0.62, -1, 6.5);

    // Ogon
    c.fillStyle = '#d6d6dd';
    const t1 = wave(0) * 5, t2 = wave(-0.2) * 8;
    c.beginPath(); c.moveTo(-31, -60);
    c.bezierCurveTo(-44, -70 + t1, -56, -58 + t1, -78, -56 + t2);
    c.bezierCurveTo(-66, -51 + t2, -62, -48 + t1, -70, -42 + t2);
    c.bezierCurveTo(-54, -42 + t1, -44, -46, -32, -52); c.fill();

    // Tułów, szyja i głowa
    const nod = wave(0.55) * 2.5;
    c.fillStyle = '#ffffff';
    c.beginPath(); c.moveTo(-33, -55);
    c.bezierCurveTo(-32, -66, -18, -67, -8, -62);
    c.bezierCurveTo(0, -59, 6, -61, 13, -65);
    c.bezierCurveTo(22, -72, 30, -84 + nod, 41, -89 + nod);
    c.lineTo(42, -96 + nod); c.lineTo(46, -89 + nod);
    c.bezierCurveTo(52, -86 + nod, 57, -78 + nod, 64, -73 + nod);
    c.bezierCurveTo(67, -70 + nod, 64, -65 + nod, 60, -66 + nod);
    c.bezierCurveTo(55, -68 + nod, 51, -71 + nod, 46, -72 + nod);
    c.bezierCurveTo(40, -68 + nod, 35, -58, 30, -48);
    c.bezierCurveTo(27, -38, 18, -35, 9, -36);
    c.bezierCurveTo(-2, -37, -9, -42, -17, -40);
    c.bezierCurveTo(-28, -38, -34, -45, -33, -55); c.fill();

    leg(-22, -48, 0, 1, 9.5); leg(20, -46, 0.5, -1, 7); // bliższe nogi

    // Grzywa
    c.fillStyle = '#d6d6dd';
    for (let i = 0; i < 5; i++) {
        const k = i / 4, x = 42 - k * 26, y = -91 + nod * (1 - k) + k * 25, w = wave(-k * 0.35) * 3;
        c.beginPath(); c.moveTo(x + 2, y);
        c.quadraticCurveTo(x - 9, y - 6 + w, x - 21, y + 1 + w * 1.6);
        c.quadraticCurveTo(x - 10, y + 3 + w, x - 4, y + 8); c.fill();
    }
    c.fillStyle = '#2a2a2e'; c.beginPath(); c.arc(50, -81 + nod, 1.3, 0, TAU); c.fill(); // oko
    c.restore();
}

const horseTrack = document.getElementById('horseTrack');
if (horseTrack && contentCard && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const hctx = horseTrack.getContext('2d');
    let w = 0, h = 0, radius = 0, scale = 0, perimeter = 1;
    let marginX = 0, marginY = 0, liftX = 0, liftY = 0;
    let distance = 0, phase = 0, last = 0, smokeDebt = 0, smoke = [];

    // Miękki obłoczek dymu, narysowany raz i potem tylko powielany
    const puff = document.createElement('canvas'); puff.width = puff.height = 64;
    const pctx = puff.getContext('2d'), soft = pctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    soft.addColorStop(0, 'rgba(255,255,255,0.75)'); soft.addColorStop(0.45, 'rgba(255,255,255,0.28)'); soft.addColorStop(1, 'rgba(255,255,255,0)');
    pctx.fillStyle = soft; pctx.fillRect(0, 0, 64, 64);

    function measure() {
        w = contentCard.offsetWidth; h = contentCard.offsetHeight;
        radius = parseFloat(getComputedStyle(contentCard).borderTopLeftRadius) || 0;
        perimeter = 2 * (w + h) - 8 * radius + 2 * Math.PI * radius;
        scale = window.innerWidth <= 768 ? 0.42 : 0.62;
        const box = contentCard.parentElement.getBoundingClientRect();
        const roomX = Math.max(0, (window.innerWidth - w) / 2), roomY = Math.max(0, box.top + contentCard.offsetTop);
        // Warstwa nie może wystawać poza ekran, bo na telefonie pojawiłoby się przewijanie
        marginX = Math.floor(Math.min(90, roomX)); marginY = Math.floor(Math.min(90, roomY));
        // Koń biegnie po krawędzi, a gdy obok karty brakuje miejsca, zsuwa się trochę do środka
        liftX = Math.max(3, 97 * scale - roomX); liftY = Math.max(3, 97 * scale - roomY);
        const dpr = Math.min(window.devicePixelRatio || 1, 2), cw = w + marginX * 2, ch = h + marginY * 2;
        horseTrack.width = Math.round(cw * dpr); horseTrack.height = Math.round(ch * dpr);
        horseTrack.style.width = cw + 'px'; horseTrack.style.height = ch + 'px';
        horseTrack.style.left = contentCard.offsetLeft - marginX + 'px'; horseTrack.style.top = contentCard.offsetTop - marginY + 'px';
        hctx.setTransform(dpr, 0, 0, dpr, marginX * dpr, marginY * dpr);
    }
    // Punkt na obwodzie karty, zgodnie z ruchem wskazówek zegara od lewego górnego rogu
    function pointAt(d) {
        d = ((d % perimeter) + perimeter) % perimeter;
        const arc = Math.PI * radius / 2, sides = [w - 2 * radius, h - 2 * radius, w - 2 * radius, h - 2 * radius];
        const starts = [[radius, 0], [w, radius], [w - radius, h], [0, h - radius]];
        const centers = [[w - radius, radius], [w - radius, h - radius], [radius, h - radius], [radius, radius]];
        for (let i = 0; i < 4; i++) {
            const a = i * Math.PI / 2;
            if (d <= sides[i]) return [starts[i][0] + Math.cos(a) * d, starts[i][1] + Math.sin(a) * d];
            d -= sides[i];
            if (d <= arc) { const b = a - Math.PI / 2 + d / radius; return [centers[i][0] + Math.cos(b) * radius, centers[i][1] + Math.sin(b) * radius]; }
            d -= arc;
        }
        return [radius, 0];
    }
    function runHorse(now) {
        const dt = Math.max(0, Math.min((now - last) / 1000, 0.05)); last = now;
        const speed = 290 * scale;
        distance = (distance + speed * dt) % perimeter; phase = (phase + dt * 1.9) % 1;
        const back = pointAt(distance - 24 * scale), front = pointAt(distance + 24 * scale);
        const angle = Math.atan2(front[1] - back[1], front[0] - back[0]);
        const sin = Math.sin(angle), cos = Math.cos(angle);
        const lift = liftY * cos * cos + liftX * sin * sin;
        const x = (back[0] + front[0]) / 2 - sin * lift, y = (back[1] + front[1]) / 2 + cos * lift;

        smokeDebt += dt * 55;
        while (smokeDebt > 1) {
            smokeDebt--;
            const along = (-18 - Math.random() * 40) * scale, up = (4 + Math.random() * 38) * scale;
            smoke.push({
                x: x + cos * along + sin * up, y: y + sin * along - cos * up,
                vx: cos * speed * 0.18 + sin * 9 + (Math.random() - 0.5) * 14, vy: sin * speed * 0.18 - cos * 9 + (Math.random() - 0.5) * 14,
                size: (14 + Math.random() * 14) * scale, age: 0, life: 1.8 + Math.random() * 1.6
            });
        }
        hctx.clearRect(-marginX, -marginY, w + marginX * 2, h + marginY * 2);
        smoke = smoke.filter(s => (s.age += dt) < s.life);
        smoke.forEach(s => {
            const k = s.age / s.life, slow = 1 - k * 0.7, r = s.size * (1 + k * 2.4);
            s.x += s.vx * slow * dt; s.y += s.vy * slow * dt;
            hctx.globalAlpha = 0.36 * Math.min(1, s.age * 9) * (1 - k) * (1 - k);
            hctx.drawImage(puff, s.x - r, s.y - r, r * 2, r * 2);
        });
        hctx.globalAlpha = 1;
        hctx.save(); hctx.translate(x, y); hctx.rotate(angle); hctx.scale(scale, scale);
        drawHorse(hctx, phase);
        hctx.restore();
        horseTrack.style.transform = contentCard.style.transform; // przechyla się razem z kartą
        requestAnimationFrame(runHorse);
    }
    measure();
    new ResizeObserver(measure).observe(contentCard);
    window.addEventListener('resize', measure);
    requestAnimationFrame((now) => { last = now; runHorse(now); });
}

// --- RIPPLE ---
document.addEventListener('click', (e) => {
    const ripple = document.createElement('div'); ripple.className = 'click-ripple';
    ripple.style.left = e.clientX + 'px'; ripple.style.top = e.clientY + 'px';
    document.body.appendChild(ripple); setTimeout(() => ripple.remove(), 950);
});

// --- EASTER EGG ---
let audioCtx = null; let avatarClickCount = 0, lastAvatarClick = 0;
const avatarWrapper = document.querySelector('.avatar-wrapper');
function playGlitchAudioEffect() {
    try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const bufferSize = audioCtx.sampleRate * 0.35; const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate); const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
        const noise = audioCtx.createBufferSource(); noise.buffer = buffer;
        const filter = audioCtx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.setValueAtTime(1200, audioCtx.currentTime);
        const gain = audioCtx.createGain(); gain.gain.setValueAtTime(0.08, audioCtx.currentTime); gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.35);
        noise.connect(filter); filter.connect(gain); gain.connect(audioCtx.destination); noise.start();
    } catch (e) {}
}
if (avatarWrapper) {
    avatarWrapper.addEventListener('click', () => {
        const now = Date.now();
        if (now - lastAvatarClick < 400) avatarClickCount++; else avatarClickCount = 1;
        lastAvatarClick = now;
        if (avatarClickCount >= 5) {
            avatarClickCount = 0; avatarWrapper.classList.add('glitch-active'); playGlitchAudioEffect();
            setTimeout(() => avatarWrapper.classList.remove('glitch-active'), 1800);
        }
    });
}
