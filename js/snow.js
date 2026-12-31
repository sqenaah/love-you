import { cfg, PALETTE } from './config.js';
import { view } from './view.js';

// Снег: canvas-частицы с глубиной, ветровыми порывами и gust-волнами
export class SnowSystem {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = view.fit(canvas);
        this.flakes = [];
        this.wind = 0;
        this.windTarget = 0;
        this.gustTimer = 0;
        this.density = 1; // quality-scaler
        this.enabled = cfg.snow !== 'off';
        this.resize();
    }

    resize() {
        view.fit(this.canvas);
        this.init();
    }

    init() {
        const w = view.w(), h = view.h();
        let count;
        if (cfg.snow === 'light')  count = Math.floor(w * h / 16000);
        else if (cfg.snow === 'heavy') count = Math.floor(w * h / 5000);
        else count = Math.floor(w * h / 8000);
        count = Math.min(320, count);
        this.maxFlakes = count;
        this.flakes = [];
        for (let i = 0; i < count; i++) {
            this.flakes.push(this.makeFlake(true));
        }
    }

    makeFlake(anywhere = false) {
        return {
            x: Math.random() * view.w(),
            y: anywhere ? Math.random() * view.h() : -10,
            r: Math.random() * 2.6 + 0.8,
            speed: Math.random() * 1.4 + 0.4,
            depth: Math.random(),
            drift: Math.random() * 40 + 15,
            phase: Math.random() * Math.PI * 2,
            alpha: Math.random() * 0.5 + 0.35,
        };
    }

    setDensity(f) {
        this.density = f;
    }

    update(dt, now, dawn = 0) {
        if (!this.enabled) return;
        const ctx = this.ctx;
        const w = view.w(), h = view.h();

        // ветровые порывы: медленный шум + случайные gust-ы
        this.gustTimer -= dt;
        if (this.gustTimer <= 0) {
            this.gustTimer = 2 + Math.random() * 5;
            this.windTarget = (Math.random() * 2 - 1) * 1.6;
        }
        this.wind += (this.windTarget - this.wind) * dt * 0.6;

        const active = Math.floor(this.flakes.length * this.density);
        const dawnFade = 1 - dawn * 0.75;

        for (let i = 0; i < active; i++) {
            const f = this.flakes[i];
            f.y += f.speed * (0.5 + f.depth) * dt * 60 * (1 - dawn * 0.4);
            const sway = Math.sin(now / 1400 + f.phase) * f.drift * dt * 0.02;
            f.x += sway + this.wind * f.depth * dt * 60 * 0.35;

            if (f.y > h + 10) Object.assign(f, this.makeFlake());
            if (f.x > w + 10) f.x = -10;
            if (f.x < -10) f.x = w + 10;

            const a = f.alpha * (0.4 + f.depth * 0.6) * dawnFade;
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r * (0.6 + f.depth * 0.8), 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${PALETTE.snowColor}, ${a})`;
            if (f.depth > 0.75 && this.density > 0.6) {
                ctx.shadowBlur = 8;
                ctx.shadowColor = `rgba(${PALETTE.snowColor}, 0.8)`;
            }
            ctx.fill();
            ctx.shadowBlur = 0;
        }
    }
}
