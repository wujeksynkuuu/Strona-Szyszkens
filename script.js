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

// --- NEON PŁYNĄCY PO KRAWĘDZI KARTY ---
const neonTrack = document.getElementById('neonTrack');
if (neonTrack && contentCard) {
    const LAP_SECONDS = 9;     // czas jednego okrążenia
    const LIGHT_LENGTH = 0.3;  // długość światła jako część obwodu
    const nctx = neonTrack.getContext('2d');
    const isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, radius = 0, perimeter = 1, marginX = 0, marginY = 0, scale = 1, progress = 0.2, last = 0;

    // Miękka poświata, narysowana raz i potem tylko powielana
    const glow = document.createElement('canvas'); glow.width = glow.height = 64;
    const gctx = glow.getContext('2d'), soft = gctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    soft.addColorStop(0, 'rgba(255,255,255,0.8)'); soft.addColorStop(0.2, 'rgba(255,255,255,0.36)'); soft.addColorStop(0.5, 'rgba(255,255,255,0.1)'); soft.addColorStop(1, 'rgba(255,255,255,0)');
    gctx.fillStyle = soft; gctx.fillRect(0, 0, 64, 64);

    function measure() {
        w = contentCard.offsetWidth; h = contentCard.offsetHeight;
        radius = parseFloat(getComputedStyle(contentCard).borderTopLeftRadius) || 0;
        perimeter = 2 * (w + h) - 8 * radius + 2 * Math.PI * radius;
        scale = window.innerWidth <= 768 ? 0.75 : 1;
        // Warstwa nie może wystawać poza ekran, bo na telefonie pojawiłoby się przewijanie
        const top = contentCard.parentElement.getBoundingClientRect().top + contentCard.offsetTop;
        marginX = Math.floor(Math.max(0, Math.min(50, (window.innerWidth - w) / 2))); marginY = Math.floor(Math.max(0, Math.min(50, top)));
        const dpr = Math.min(window.devicePixelRatio || 1, 2), cw = w + marginX * 2, ch = h + marginY * 2;
        neonTrack.width = Math.round(cw * dpr); neonTrack.height = Math.round(ch * dpr);
        neonTrack.style.width = cw + 'px'; neonTrack.style.height = ch + 'px';
        neonTrack.style.left = contentCard.offsetLeft - marginX + 'px'; neonTrack.style.top = contentCard.offsetTop - marginY + 'px';
        nctx.setTransform(dpr, 0, 0, dpr, marginX * dpr, marginY * dpr);
        drawNeon();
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
    // Jedno światło: jasna rurka z poświatą, z przodu mocna, z tyłu gaśnie
    function drawLight(head) {
        const step = 5, count = Math.ceil(perimeter * LIGHT_LENGTH / step), r = 34 * scale;
        let from = pointAt(head * perimeter);
        nctx.strokeStyle = '#fff'; nctx.lineCap = 'butt';
        nctx.globalCompositeOperation = 'lighter'; // odcinki łączą się bez widocznych kropek
        for (let i = 0; i < count; i++) {
            const k = i / count, power = Math.min(1, k * 14) * Math.pow(1 - k, 1.4);
            const to = pointAt(head * perimeter - (i + 1) * step);
            nctx.globalAlpha = power * 0.13;
            nctx.drawImage(glow, from[0] - r, from[1] - r, r * 2, r * 2);
            nctx.globalAlpha = power; nctx.lineWidth = (1 + 1.6 * power) * scale;
            nctx.beginPath(); nctx.moveTo(from[0], from[1]); nctx.lineTo(to[0], to[1]); nctx.stroke();
            from = to;
        }
        nctx.globalAlpha = 1; nctx.globalCompositeOperation = 'source-over';
    }
    function drawNeon() {
        nctx.clearRect(-marginX, -marginY, w + marginX * 2, h + marginY * 2);
        drawLight(progress);
        drawLight(progress + 0.5); // odbicie po przeciwnej stronie karty
    }
    function runNeon(now) {
        progress = (progress + Math.max(0, Math.min((now - last) / 1000, 0.05)) / LAP_SECONDS) % 1; last = now;
        drawNeon();
        neonTrack.style.transform = contentCard.style.transform; // przechyla się razem z kartą
        requestAnimationFrame(runNeon);
    }
    measure();
    new ResizeObserver(measure).observe(contentCard);
    window.addEventListener('resize', measure);
    if (!isStill) requestAnimationFrame((now) => { last = now; runNeon(now); });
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
