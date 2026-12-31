import { cfg, PALETTE, reducedMotion } from './config.js';
import { view } from './view.js';
import { SnowSystem } from './snow.js';
import { FireworkSystem } from './fireworks.js';
import { HeartSystem } from './hearts.js';
import { SkySystem } from './sky.js';
import { UI } from './ui.js';
import { buildDecor } from './decor.js';

const canvas = document.getElementById('canvas');
const snow = new SnowSystem(canvas);
const sky = new SkySystem(canvas);
const fireworks = new FireworkSystem(canvas);
const hearts = new HeartSystem(canvas);
const ui = new UI();

let last = performance.now();
let dawnAmount = 0;      // 0 ночь .. 1 рассвет
let isDawn = false;
let frameCount = 0;
let fpsWindowStart = performance.now();
let qualityLevel = (matchMedia('(pointer: coarse)').matches && Math.min(window.innerWidth, window.innerHeight) < 850) ? 0.7 : 1; // 1 .. 0.4
let holdTimer = null;
let isHolding = false;
let lastTrailPoint = { x: -1, y: -1 };
let glowTimer = null;

/* ==================== КАЧЕСТВО ==================== */
function qualityLoop() {
    setInterval(() => {
        const elapsed = (performance.now() - fpsWindowStart) / 1000;
        const fps = frameCount / Math.max(elapsed, 0.001);
        frameCount = 0;
        fpsWindowStart = performance.now();
        if (cfg.quality === 'auto' && !reducedMotion) {
            if (fps < 38 && qualityLevel > 0.4) {
                qualityLevel = Math.max(0.4, qualityLevel - 0.2);
                applyQuality();
            } else if (fps > 55 && qualityLevel < 1) {
                qualityLevel = Math.min(1, qualityLevel + 0.2);
                applyQuality();
            }
        }
    }, 2000);
}

function applyQuality() {
    snow.setDensity(qualityLevel);
    fireworks.quality = qualityLevel;
    fireworks.maxParticles = Math.floor(950 * qualityLevel);
    document.body.classList.toggle('lowq', qualityLevel <= 0.4);
}

/* ==================== ГЛАВНЫЙ ЦИКЛ ==================== */
function loop(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    frameCount++;
    updateCursor();

    // тряска экрана
    fireworks.shake *= 0.88;
    if (fireworks.shake > 0.4 && !reducedMotion) {
        const s = fireworks.shake;
        canvas.style.transform = `translate(${(Math.random() - 0.5) * s}px, ${(Math.random() - 0.5) * s}px)`;
    } else {
        canvas.style.transform = '';
    }

    // очистка в физических пикселях, рисование — в CSS-пикселях (DPR)
    const ctx = canvas.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);

    sky.update(dt, now, dawnAmount);
    snow.update(dt, now, dawnAmount);
    fireworks.update(dt, now);
    if (cfg.love) hearts.update(dt, now);

    // плавный переход к рассвету
    if (isDawn && dawnAmount < 1) {
        dawnAmount = Math.min(1, dawnAmount + dt / 15);
    }

    requestAnimationFrame(loop);
}

/* ==================== ИНТЕРАКТИВ ==================== */
function launchAt(x, y, big = false) {
    fireworks.launchAt(x, y, big);
    if (navigator.vibrate && big) navigator.vibrate(30);
}

/* ==================== КАСТОМНЫЙ КУРСОР ==================== */
const cursorEl = document.createElement('div');
cursorEl.id = 'snowCursor';
cursorEl.textContent = cfg.love ? '❤' : '❄';
cursorEl.setAttribute('aria-hidden', 'true');
document.body.appendChild(cursorEl);
let curX = -100, curY = -100, curTX = -100, curTY = -100;
const finePointer = matchMedia('(pointer: fine)').matches;
window.addEventListener('mousemove', (e) => {
    curTX = e.clientX; curTY = e.clientY;
    cursorEl.style.opacity = '1';
});
document.addEventListener('mouseleave', () => cursorEl.style.opacity = '0');
function updateCursor() {
    if (reducedMotion || !finePointer) return;
    curX += (curTX - curX) * 0.35;
    curY += (curTY - curY) * 0.35;
    cursorEl.style.transform = `translate(${curX}px, ${curY}px) rotate(${curX * 2}deg) scale(${1 + Math.min(fireworks.shake / 40, 0.3)})`;
}

function bindInput() {
    let downX = 0, downY = 0;

    window.addEventListener('pointerdown', (e) => {
        // клики по интерактивным элементам обрабатываются отдельно
        if (e.target.closest('.tree-wrap, .presents, .wish-row, .wish')) return;

        // одиночный клик — салют
        launchAt(e.clientX, e.clientY, e.clientY < window.innerHeight * 0.4);

        // «рисование» салютов: зажать и вести — серия
        downX = e.clientX; downY = e.clientY;
        isHolding = true;
        const holdMs = finePointer ? 220 : 500;
        holdTimer = setInterval(() => {
            if (!isHolding) return;
            launchAt(downX + (Math.random() - 0.5) * 30, downY + (Math.random() - 0.5) * 30);
        }, holdMs);
    });

    window.addEventListener('pointermove', (e) => {
        // шлейф «волшебной палочки» — только для мыши, на таче он душит FPS
        if (finePointer) {
            const dx = e.clientX - lastTrailPoint.x;
            const dy = e.clientY - lastTrailPoint.y;
            if (dx * dx + dy * dy > 36) {
                fireworks.addTrailPoint(e.clientX, e.clientY);
                lastTrailPoint = { x: e.clientX, y: e.clientY };
            }
        }
        if (isHolding) {
            downX = e.clientX; downY = e.clientY;
        }
    });

    const release = () => {
        isHolding = false;
        if (holdTimer) { clearInterval(holdTimer); holdTimer = null; }
    };
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    window.addEventListener('blur', release);

    // клавиатура: Enter/Space — салют в случайной точке
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            launchAt(
                window.innerWidth * (0.2 + Math.random() * 0.6),
                window.innerHeight * (0.15 + Math.random() * 0.45),
                true
            );
        }
    });
}

/* ==================== ЁЛКА ==================== */
function bindTree() {
    const tree = document.getElementById('treeWrap');
    const svg = document.getElementById('treeSvg');
    tree.addEventListener('click', (e) => {
        e.stopPropagation();
        const r = tree.getBoundingClientRect();
        launchAt(r.left + r.width / 2, r.top + r.height * 0.3, true);
        svg.style.transform = 'scale(1.06)';
        setTimeout(() => svg.style.transform = '', 260);
    });
}

/* ==================== ПОЛНОЧЬ ==================== */
function scheduleMidnight() {
    const now = new Date();
    const midnight = new Date(now);
    midnight.setHours(24, 0, 3, 0);
    const delay = Math.max(0, midnight - now);

    const runFinale = () => {
        ui.cinema(true);
        fireworks.finale(PALETTE.hues, window.innerWidth, window.innerHeight);
        if (cfg.love) {
            for (let i = 0; i < 6; i++) {
                setTimeout(() => fireworks.spawn(
                    Math.random() * window.innerWidth,
                    Math.random() * window.innerHeight * 0.55,
                    { type: 'heart', big: true }
                ), 800 + i * 350);
            }
        }
        // несколько волн
        setTimeout(() => fireworks.finale(PALETTE.hues, window.innerWidth, window.innerHeight), 4000);
        setTimeout(() => { ui.cinema(false); isDawn = true; ui.dawn(); }, 14000);
    };

    if (delay === 0) {
        setTimeout(runFinale, 3000);
    } else {
        setTimeout(runFinale, delay);
    }
}

/* ==================== KONAMI ==================== */
function bindKonami() {
    ui.onKonami = () => {
        for (let i = 0; i < 10; i++) {
            setTimeout(() => fireworks.spawn(
                Math.random() * window.innerWidth,
                Math.random() * window.innerHeight * 0.6,
                { hue: 45, big: true }
            ), i * 200);
        }
    };
}

/* ==================== СТАРТ ==================== */
function init() {
    const resize = () => {
        snow.resize();
        sky.resize();
        fireworks.resize();
        hearts.resize();
    };
    resize();
    window.addEventListener('resize', resize);

    if (cfg.love) document.body.classList.add('love');
    buildDecor();
    ui.init();
    bindInput();
    bindTree();
    bindKonami();
    applyQuality();
    qualityLoop();
    scheduleMidnight();

    // счётчик салютов + свечение на снегу
    fireworks.onLaunch = (big) => {
        if (navigator.vibrate && big) navigator.vibrate(25);
        const glow = document.getElementById('snowGlow');
        glow.classList.add('lit');
        clearTimeout(glowTimer);
        glowTimer = setTimeout(() => glow.classList.remove('lit'), 700);
    };

    // фоновые салюты — страница «живая» даже без кликов
    if (!reducedMotion) {
        setInterval(() => {
            if (document.hidden || dawnAmount > 0.5) return;
            if (Math.random() > 0.45) {
                fireworks.spawn(
                    Math.random() * view.w() * 0.85 + view.w() * 0.075,
                    Math.random() * view.h() * 0.6 + view.h() * 0.05,
                    {}
                );
            }
        }, 5200);
    }

    // стартовые залпы
    const startHues = [0, 1, 2, 3].map(i => PALETTE.hues[(i * 2) % PALETTE.hues.length]);
    setTimeout(() => fireworks.spawn(window.innerWidth * 0.3, window.innerHeight * 0.25, { hue: startHues[0], big: true }), 900);
    setTimeout(() => fireworks.spawn(window.innerWidth * 0.7, window.innerHeight * 0.2, { hue: startHues[1] }), 1500);
    setTimeout(() => fireworks.spawn(window.innerWidth * 0.5, window.innerHeight * 0.15, { hue: startHues[2], big: true }), 2100);
    setTimeout(() => fireworks.spawn(window.innerWidth * 0.82, window.innerHeight * 0.35, { hue: startHues[3] }), 2700);

    // показ блоков
    setTimeout(() => document.getElementById('wishRow').classList.add('show'), 2400);

    requestAnimationFrame(loop);

    // PWA: при смене service worker — одна перезагрузка, чтобы подтянулась новая версия
    if ('serviceWorker' in navigator) {
        const hadController = !!navigator.serviceWorker.controller;
        navigator.serviceWorker.addEventListener('controllerchange', () => {
            if (hadController && !sessionStorage.getItem('sw-reloaded')) {
                sessionStorage.setItem('sw-reloaded', '1');
                location.reload();
            }
        });
        navigator.serviceWorker.register('sw.js').catch(() => {});
    }
}

window.addEventListener('error', (e) => {
    // eslint-disable-next-line no-console
    console.error('[ny-card]', e.message);
});

window.onload = init;
