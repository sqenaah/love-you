import { reducedMotion } from './config.js';
import { view } from './view.js';

// Летающие сердца: медленно поднимаются снизу вверх с покачиванием
const MAX = 40;

export class HeartSystem {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = view.fit(canvas);
        this.hearts = [];
        for (let i = 0; i < MAX; i++) this.hearts.push(this.make(true));
    }

    resize() {
        view.fit(this.canvas);
    }

    make(anywhere = false) {
        const w = view.w(), h = view.h();
        return {
            x: Math.random() * w,
            y: anywhere ? Math.random() * h : h + 20,
            size: 6 + Math.random() * 12,
            vy: 0.25 + Math.random() * 0.5,
            sway: Math.random() * Math.PI * 2,
            swaySpeed: 0.4 + Math.random() * 0.8,
            hue: 335 + Math.random() * 30,
            rot: (Math.random() - 0.5) * 0.5,
            alpha: 0.25 + Math.random() * 0.45,
            life: 0,
        };
    }

    update(dt, now) {
        if (reducedMotion) return;
        const ctx = this.ctx;
        const h = view.h();
        for (let i = this.hearts.length - 1; i >= 0; i--) {
            const p = this.hearts[i];
            p.y -= p.vy * dt * 60;
            p.sway += p.swaySpeed * dt;
            p.x += Math.sin(p.sway) * 0.4;
            p.life += dt * 0.25;
            if (p.y < -30 || p.life > 1) {
                this.hearts[i] = this.make();
                continue;
            }
            const fade = p.life < 0.15 ? p.life / 0.15 : p.life > 0.8 ? (1 - p.life) / 0.2 : 1;
            const s = p.size;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot + Math.sin(p.sway * 0.7) * 0.25);
            ctx.globalAlpha = p.alpha * fade;
            ctx.fillStyle = `hsl(${p.hue}, 90%, 72%)`;
            ctx.shadowBlur = 10;
            ctx.shadowColor = `hsl(${p.hue}, 95%, 65%)`;
            ctx.beginPath();
            // сердце: два верхних бугра + нижний выступ
            ctx.moveTo(0, s * 0.32);
            ctx.bezierCurveTo(-s * 1.15, -s * 0.2, -s * 0.55, -s, 0, -s * 0.38);
            ctx.bezierCurveTo(s * 0.55, -s, s * 1.15, -s * 0.2, 0, s * 0.32);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
    }
}
