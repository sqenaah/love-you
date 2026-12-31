import { view } from './view.js';

// Ночное небо на canvas: падающие звёзды, метеоритные дожди, золотая пыль
export class SkySystem {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = view.fit(canvas);
        this.shooting = null;
        this.shower = [];       // метеоритный дождь
        this.nextShoot = performance.now() + 4000;
        this.dust = [];
        this.resize();
    }

    resize() {
        view.fit(this.canvas);
        this.initDust();
    }

    initDust() {
        this.dust = [];
        for (let i = 0; i < 40; i++) {
            this.dust.push({
                x: Math.random() * view.w(),
                y: Math.random() * view.h(),
                r: Math.random() * 1.8 + 0.5,
                vy: -(Math.random() * 0.3 + 0.1),
                vx: Math.random() * 0.4 - 0.2,
                phase: Math.random() * Math.PI * 2,
                alpha: Math.random() * 0.5 + 0.2,
            });
        }
    }

    update(dt, now, dawn = 0) {
        const dawnFade = 1 - dawn * 0.8;
        this.updateShooting(now);
        this.drawDust(dt, now, dawnFade);
    }

    updateShooting(now) {
        const ctx = this.ctx;
        const w = view.w(), h = view.h();
        const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

        // одиночная падающая звезда
        if (!this.shooting && !this.shower.length && now > this.nextShoot && !reduced) {
            this.shooting = {
                x: w * (0.55 + Math.random() * 0.4),
                y: h * Math.random() * 0.25,
                vx: -(4 + Math.random() * 3),
                vy: 2.5 + Math.random() * 1.5,
                life: 1,
            };
            this.nextShoot = now + 5000 + Math.random() * 9000;
        }
        // редкий метеоритный дождь: 5–8 звёзд подряд
        if (!this.shooting && !this.shower.length && Math.random() < 0.05 && now > this.nextShoot - 2000 && !reduced) {
            for (let i = 0; i < 5 + Math.floor(Math.random() * 4); i++) {
                this.shower.push({
                    x: w * (0.5 + Math.random() * 0.5),
                    y: h * Math.random() * 0.2,
                    vx: -(4 + Math.random() * 4),
                    vy: 2 + Math.random() * 2,
                    life: 1,
                    delay: i * 120,
                });
            }
            this.nextShoot = now + 20000 + Math.random() * 20000;
        }

        const drawOne = (s) => {
            if (s.delay > 0) { s.delay -= 16; return true; }
            const sx = s.x, sy = s.y;
            s.x += s.vx;
            s.y += s.vy;
            s.life -= 0.015;
            const grad = ctx.createLinearGradient(sx, sy, sx - s.vx * 12, sy - s.vy * 12);
            grad.addColorStop(0, `rgba(255,255,255,${Math.max(s.life, 0)})`);
            grad.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.strokeStyle = grad;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(sx - s.vx * 12, sy - s.vy * 12);
            ctx.stroke();
            return s.life > 0 && s.x > -50 && s.y < h + 50;
        };

        if (this.shooting) {
            if (!drawOne(this.shooting)) this.shooting = null;
        }
        for (let i = this.shower.length - 1; i >= 0; i--) {
            if (!drawOne(this.shower[i])) this.shower.splice(i, 1);
        }
    }

    drawDust(dt, now, dawnFade) {
        const ctx = this.ctx;
        for (const d of this.dust) {
            d.y += d.vy * dt * 60;
            d.x += (d.vx + Math.sin(now / 2000 + d.phase) * 0.15) * dt * 60;
            if (d.y < -10) { d.y = view.h() + 10; d.x = Math.random() * view.w(); }
            const tw = 0.5 + 0.5 * Math.sin(now / 900 + d.phase * 3);
            ctx.beginPath();
            ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 220, 140, ${d.alpha * tw * 0.7 * dawnFade})`;
            ctx.shadowBlur = 6;
            ctx.shadowColor = 'rgba(255,215,110,0.8)';
            ctx.fill();
            ctx.shadowBlur = 0;
        }
    }
}
