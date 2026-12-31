import { PALETTE, cfg } from './config.js';
import { view } from './view.js';

// Салют: object pooling + типы оболочек (peony / ring / willow) + треск
const POOL_SIZE = 2600;

/**
 * @typedef {Object} FireworkOpts
 * @property {number} [hue]
 * @property {boolean} [big]
 * @property {'peony'|'ring'|'willow'|'heart'} [type]
 */

export class FireworkSystem {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = view.fit(canvas);
        /** @type {Array<Object>} */
        this.pool = [];
        this.rings = [];
        this.cursorTrail = [];
        this.count = 0;
        this.aliveCount = 0;
        this.maxParticles = 950; // потолок живых частиц — защита от зависаний
        /** @type {null | ((big: boolean) => void)} */
        this.onLaunch = null;
        this.shake = 0;
        this.quality = 1;       // 1..0.4 от quality-scaler
        for (let i = 0; i < POOL_SIZE; i++) {
            this.pool.push({
                alive: false, x: 0, y: 0, vx: 0, vy: 0,
                life: 0, decay: 0, hue: 0, star: false,
                willow: false, crackle: false, shell: 'peony',
                trail: [], big: false, heart: false, seed: 0, rot: 0,
            });
        }
    }

    resize() {
        view.fit(this.canvas);
    }

    /**
     * @param {number} x CSS-пиксели
     * @param {number} y CSS-пиксели
     * @param {FireworkOpts} [opts]
     */
    spawn(x, y, opts = {}) {
        const r = Math.random();
        const type = opts.type || (cfg.love
            ? (r < 0.35 ? 'heart' : r < 0.5 ? 'ring' : r < 0.68 ? 'willow' : 'peony')
            : (r < 0.15 ? 'ring' : r < 0.35 ? 'willow' : 'peony'));
        const big = !!opts.big;
        const hue = opts.hue ?? PALETTE.hues[Math.floor(Math.random() * PALETTE.hues.length)];
        // бюджет частиц: не превышаем потолок, иначе телефон уходит в фриз
        const room = Math.max(0, this.maxParticles - this.aliveCount);
        const count = Math.min(
            Math.floor(((type === 'ring' ? 80 : type === 'heart' ? 70 : big ? 100 : 55) + Math.random() * 30) * this.quality),
            room
        );
        if (count <= 0) return;

        this.rings.push({ x, y, r: 4, maxR: (big ? 220 : 130) + Math.random() * 160, life: 1, hue, type });

        let spawned = 0;
        for (const p of this.pool) {
            if (spawned >= count) break;
            if (p.alive) continue;
            const angle = (spawned / count) * Math.PI * 2 + Math.random() * 0.15;
            let speed, decay;
            if (type === 'ring') {
                speed = 3.6 + Math.random() * 0.6;
                decay = Math.random() * 0.01 + 0.008;
            } else if (type === 'willow' || type === 'heart') {
                speed = Math.random() * 5 + 1;
                decay = Math.random() * 0.006 + 0.005;
            } else {
                speed = Math.random() * 4.5 + 1.5;
                decay = Math.random() * 0.012 + 0.007;
            }
            p.alive = true;
            p.x = x; p.y = y;
            p.vx = Math.cos(angle) * speed;
            p.vy = Math.sin(angle) * speed;
            p.life = 1;
            p.decay = decay;
            p.hue = hue + Math.random() * 30 - 15;
            p.star = Math.random() > (type === 'ring' ? 0.8 : 0.55);
            p.willow = type === 'willow';
            p.crackle = Math.random() > 0.6;
            p.shell = type;
            p.big = big;
            p.heart = type === 'heart';
            p.seed = Math.random() * 10;
            p.rot = Math.random() * Math.PI * 2;
            p.trail.length = 0;
            spawned++;
        }
        this.aliveCount += spawned;

        this.count++;
        this.shake = Math.min(this.shake + (big ? 14 : type === 'ring' ? 8 : 5), 22);
        if (this.onLaunch) this.onLaunch(big);
    }

    spawnCrackle(x, y, hue) {
        let n = 0;
        for (const p of this.pool) {
            if (n >= 5) break;
            if (p.alive) continue;
            const a = Math.random() * Math.PI * 2;
            const s = Math.random() * 2.5 + 0.5;
            p.alive = true;
            p.x = x; p.y = y;
            p.vx = Math.cos(a) * s;
            p.vy = Math.sin(a) * s - 1;
            p.life = 0.5; p.decay = 0.05;
            p.hue = hue; p.star = true; p.willow = false;
            p.crackle = false; p.shell = 'crackle';
            p.trail.length = 0;
            n++;
        }
        this.aliveCount += n;
    }

    // шлейф курсора («волшебная палочка»)
    addTrailPoint(x, y) {
        this.cursorTrail.push({ x, y, life: 1 });
        if (this.cursorTrail.length > 60) this.cursorTrail.shift();
    }

    launchAt(x, y, big = false) {
        this.spawn(x, y, { big });
    }

    finale(hues, w, h) {
        for (let i = 0; i < 18; i++) {
            setTimeout(() => {
                this.spawn(
                    Math.random() * w * 0.85 + w * 0.075,
                    Math.random() * h * 0.6 + h * 0.05,
                    { hue: hues[Math.floor(Math.random() * hues.length)], big: Math.random() > 0.5 }
                );
            }, i * 240);
        }
    }

    update(dt, now) {
        const ctx = this.ctx;
        const h = view.h();

        // кольца ударной волны
        for (let i = this.rings.length - 1; i >= 0; i--) {
            const r = this.rings[i];
            r.r += (r.maxR - r.r) * 0.12 + 2;
            r.life -= dt * 1.4;
            if (r.life <= 0) { this.rings.splice(i, 1); continue; }
            ctx.beginPath();
            ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
            ctx.strokeStyle = `hsla(${r.hue}, 90%, 75%, ${r.life * 0.5})`;
            ctx.lineWidth = 2.5;
            ctx.stroke();
        }

        // частицы из пула
        for (const p of this.pool) {
            if (!p.alive) continue;

            p.trail.push(p.x, p.y);
            if (p.trail.length > 10) p.trail.splice(0, 2);

            p.vy += p.willow || p.heart ? 0.012 : 0.055;
            p.vx *= 0.985;
            p.vy *= 0.985;
            if (p.heart) {
                p.x += Math.sin(now * 0.004 + p.seed * 3) * 0.5;
                p.rot += dt * 2;
            }
            p.x += p.vx;
            p.y += p.vy;
            p.life -= p.decay;

            if (p.life <= 0) {
                p.alive = false;
                this.aliveCount--;
                if (p.crackle) this.spawnCrackle(p.x, p.y, p.hue);
                continue;
            }

            // шлейф — только на высоком качестве, на слабых телефонах пропускаем
            if (this.quality >= 0.7 && p.trail.length > 3) {
                ctx.beginPath();
                ctx.moveTo(p.trail[0], p.trail[1]);
                for (let t = 2; t < p.trail.length; t += 2) ctx.lineTo(p.trail[t], p.trail[t + 1]);
                ctx.lineTo(p.x, p.y);
                ctx.strokeStyle = `hsla(${p.hue}, 90%, 65%, ${p.life * 0.35})`;
                ctx.lineWidth = 1.4;
                ctx.stroke();
            }

            ctx.globalAlpha = Math.min(p.life * 1.6, 1);
            ctx.fillStyle = `hsl(${p.hue}, 95%, 68%)`;
            const s = 2.2;
            if (p.heart) {
                const hs = 3.2 + p.life * 2.2;
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rot);
                ctx.beginPath();
                ctx.moveTo(0, hs * 0.32);
                ctx.bezierCurveTo(-hs * 1.15, -hs * 0.2, -hs * 0.55, -hs, 0, -hs * 0.38);
                ctx.bezierCurveTo(hs * 0.55, -hs, hs * 1.15, -hs * 0.2, 0, hs * 0.32);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
            } else if (p.star) {
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.life * 6);
                ctx.fillRect(-s, -s * 0.28, s * 2, s * 0.56);
                ctx.fillRect(-s * 0.28, -s, s * 0.56, s * 2);
                ctx.restore();
            } else {
                ctx.beginPath();
                ctx.arc(p.x, p.y, s, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;
        }

        // шлейф курсора
        for (let i = this.cursorTrail.length - 1; i >= 0; i--) {
            const t = this.cursorTrail[i];
            t.life -= dt * 2.2;
            if (t.life <= 0) { this.cursorTrail.splice(i, 1); continue; }
            ctx.beginPath();
            ctx.arc(t.x, t.y, 3 * t.life, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 220, 140, ${t.life * 0.5})`;
            ctx.fill();
        }
    }
}
