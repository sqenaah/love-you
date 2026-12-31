import { cfg, S, reducedMotion } from './config.js';

// UI: заголовок, таймер, пожелания, счётчик, пасхалки, параллакс, звук-кнопка
export class UI {
    constructor(audio) {
        this.audio = audio;
        this.fwCount = 0;
        this.wishIndex = Math.floor(Math.random() * S.wishes.length);
        this.konami = [];
        this.konamiCode = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
        this.konamiDone = false;
        this.tx = 0; this.ty = 0; this.cx = 0; this.cy = 0;
    }

    init() {
        document.documentElement.lang = cfg.lang;
        if (cfg.love) document.title = S.title;
        this.splitTitle();
        this.buildWishRow();
        this.tickCountdown();
        setInterval(() => this.tickCountdown(), 1000);
        this.startWishes();
        this.setupTilt();
        this.setupKonami();
        this.setupSoundButton();
        this.setupHint();
        this.setupIntro();
    }

    // приветственный экран: крупное поздравление при входе
    setupIntro() {
        const intro = document.getElementById('intro');
        document.getElementById('introTitle').textContent = S.title;
        document.getElementById('introSub').textContent = cfg.love ? '❤ · 🎆 · ✨' : '🎄 · ❄ · 🎆';
        let dismissed = false;
        const hide = () => {
            if (dismissed) return;
            dismissed = true;
            intro.classList.add('hide');
        };
        setTimeout(hide, 3400);
        window.addEventListener('pointerdown', hide, { once: true });
        window.addEventListener('keydown', hide, { once: true });
    }

    splitTitle() {
        const el = document.getElementById('titleLine');
        el.textContent = S.title;
        const text = el.textContent;
        el.textContent = '';
        [...text].forEach((ch, i) => {
            const span = document.createElement('span');
            span.className = 'letter';
            span.textContent = ch === ' ' ? ' ' : ch;
            span.style.transitionDelay = (i * 70) + 'ms';
            el.appendChild(span);
        });
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                el.querySelectorAll('.letter').forEach(l => l.classList.add('in'));
                this.fitTitle(el);
            });
        });
    }

    // ужимает шрифт заголовка, пока текст не влезет в экран
    fitTitle(el) {
        let fs = parseFloat(getComputedStyle(el).fontSize);
        let guard = 0;
        while (el.scrollWidth > el.clientWidth + 2 && fs > 14 && guard++ < 200) {
            fs -= 1;
            el.style.fontSize = fs + 'px';
        }
    }

    nextNewYear() {
        const now = new Date();
        let ny = new Date(now.getFullYear(), 0, 1, 0, 0, 0);
        if (now >= ny) ny = new Date(now.getFullYear() + 1, 0, 1, 0, 0, 0);
        return ny;
    }

    pad(n) { return String(n).padStart(2, '0'); }

    tickCountdown() {
        const diff = this.nextNewYear() - Date.now();
        const el = document.getElementById('countdown');
        if (diff <= 0) {
            el.innerHTML = `<b>${S.happyNY}</b> 🎉`;
            return;
        }
        const d = Math.floor(diff / 86400000);
        const h = Math.floor(diff / 3600000) % 24;
        const m = Math.floor(diff / 60000) % 60;
        const s = Math.floor(diff / 1000) % 60;
        el.innerHTML = `${S.untilNY} <b>${d}${S.dayUnit} ${this.pad(h)}:${this.pad(m)}:${this.pad(s)}</b>`;
    }

    buildWishRow() {
        const row = document.getElementById('wishRow');
        const wish = document.getElementById('wish');
        const btn = document.getElementById('wishBtn');
        wish.textContent = S.wishes[this.wishIndex];
        btn.textContent = S.moreWish || '❤';
        btn.addEventListener('click', () => this.nextWish());
        row.classList.add('show');
    }

    nextWish() {
        const wish = document.getElementById('wish');
        wish.classList.add('swap');
        setTimeout(() => {
            this.wishIndex = (this.wishIndex + 1) % S.wishes.length;
            wish.textContent = S.wishes[this.wishIndex];
            wish.classList.remove('swap');
        }, 450);
        if (this.audio.ctx) this.audio.bell(880, 0.04);
    }

    startWishes() {
        // ротация пожеланий каждые 9 сек
        setInterval(() => {
            if (document.hidden) return;
            this.nextWish();
        }, 9000);
    }

    incFireworks() {
        this.fwCount++;
        const el = document.getElementById('fwCounter');
        el.innerHTML = S.fireworks(this.fwCount);
        el.classList.add('show');
    }

    // ---------- параллакс / 3D-наклон ----------
    setupTilt() {
        if (reducedMotion) return;
        const scene = document.getElementById('scene');
        const treeWrap = document.getElementById('treeWrap');

        window.addEventListener('mousemove', (e) => {
            this.tx = (e.clientX / window.innerWidth - 0.5);
            this.ty = (e.clientY / window.innerHeight - 0.5);
        });
        window.addEventListener('deviceorientation', (e) => {
            if (e.gamma !== null && e.beta !== null) {
                this.tx = (e.gamma || 0) / 45;
                this.ty = ((e.beta || 45) - 45) / 45;
            }
        });

        const loop = () => {
            this.cx += (this.tx - this.cx) * 0.06;
            this.cy += (this.ty - this.cy) * 0.06;
            scene.style.transform = `translate(${this.cx * 16}px, ${this.cy * 10}px) rotateY(${this.cx * 5}deg) rotateX(${-this.cy * 4}deg)`;
            if (treeWrap) treeWrap.style.transform = `translateZ(40px) rotateY(${-this.cx * 10}deg) rotateX(${this.cy * 8}deg)`;
            requestAnimationFrame(loop);
        };
        loop();
    }

    // ---------- Konami-код: золотой режим ----------
    setupKonami() {
        window.addEventListener('keydown', (e) => {
            if (this.konamiDone) return;
            this.konami.push(e.key.length === 1 ? e.key.toLowerCase() : e.key);
            if (this.konami.length > this.konamiCode.length) this.konami.shift();
            if (this.konami.join(',') === this.konamiCode.join(',')) {
                this.konamiDone = true;
                document.body.classList.add('goldmode');
                this.onKonami?.();
            }
        });
    }

    // ---------- кнопка звука ----------
    setupSoundButton() {
        const btn = document.getElementById('soundBtn');
        btn.textContent = this.audio.enabled ? S.soundOn : S.soundOff;
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const on = this.audio.toggle();
            btn.textContent = on ? S.soundOn : S.soundOff;
            if (on) this.audio.startAmbience();
        });
    }

    // ---------- подсказка исчезает после первого клика ----------
    setupHint() {
        const hint = document.getElementById('hint');
        hint.textContent = S.hint;
        const hide = () => {
            hint.classList.add('gone');
            document.removeEventListener('click', hide);
            document.removeEventListener('touchstart', hide);
        };
        setTimeout(() => {
            document.addEventListener('click', hide);
            document.addEventListener('touchstart', hide);
        }, 6000);
        setTimeout(() => hint.classList.add('gone'), 20000);
    }

    // ---------- кино-режим на финал ----------
    cinema(on) {
        document.body.classList.toggle('cinema', on);
    }

    // ---------- рассвет после НГ ----------
    dawn() {
        document.body.classList.add('dawn');
    }
}
