import { cfg, reducedMotion } from './config.js';

// WebAudio: колокольчики, «бабах» салюта, ветер. Всё синтезируется — без файлов.
export class AudioEngine {
    constructor() {
        this.ctx = null;
        this.enabled = cfg.music;
        this.master = null;
        this.chimeTimer = null;
        this.windNodes = null;
    }

    // создаётся только после первого жеста пользователя
    ensure() {
        if (this.ctx) return true;
        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            this.ctx.resume?.();
            this.master = this.ctx.createGain();
            this.master.gain.value = 0.5;
            this.master.connect(this.ctx.destination);
            return true;
        } catch {
            return false;
        }
    }

    toggle() {
        this.enabled = !this.enabled;
        if (this.master) this.master.gain.value = this.enabled ? 0.5 : 0;
        if (this.enabled) this.startAmbience();
        else this.stopAmbience();
        return this.enabled;
    }

    // ---------- эмбиент: ветер + редкие колокольчики ----------
    startAmbience() {
        if (!this.ctx || this.chimeTimer || reducedMotion) return;

        // ветер: фильтрованный шум
        const len = this.ctx.sampleRate * 2;
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 300;
        filter.Q.value = 0.6;
        const g = this.ctx.createGain();
        g.gain.value = 0.015;
        // медленная модуляция громкости = порывы ветра
        const lfo = this.ctx.createOscillator();
        lfo.frequency.value = 0.07;
        const lfoGain = this.ctx.createGain();
        lfoGain.gain.value = 0.012;
        lfo.connect(lfoGain).connect(g.gain);
        src.connect(filter).connect(g).connect(this.master);
        src.start(); lfo.start();
        this.windNodes = { src, lfo, g };

        // колокольчики в пентатонике
        const notes = [523.25, 587.33, 659.25, 783.99, 880.0];
        const chime = () => {
            if (!this.enabled || !this.ctx) return;
            const f = notes[Math.floor(Math.random() * notes.length)];
            this.bell(f, 0.05 + Math.random() * 0.04);
            this.chimeTimer = setTimeout(chime, 2500 + Math.random() * 6000);
        };
        this.chimeTimer = setTimeout(chime, 1500);
    }

    stopAmbience() {
        if (this.chimeTimer) { clearTimeout(this.chimeTimer); this.chimeTimer = null; }
        if (this.windNodes) {
            try { this.windNodes.src.stop(); this.windNodes.lfo.stop(); } catch {}
            this.windNodes = null;
        }
    }

    bell(freq, vol = 0.08) {
        if (!this.ctx || !this.enabled) return;
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        osc2.type = 'sine';
        osc2.frequency.value = freq * 2.76; // частичный тон — «колокольность»
        g.gain.setValueAtTime(vol, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
        const g2 = this.ctx.createGain();
        g2.gain.value = 0.3;
        osc.connect(g);
        osc2.connect(g2).connect(g);
        g.connect(this.master);
        osc.start(t); osc2.start(t);
        osc.stop(t + 2.3); osc2.stop(t + 2.3);
    }

    // «бабах» салюта: шумовой всплеск + низкий «тудум»
    boom(big = false) {
        if (!this.ctx || !this.enabled) return;
        const t = this.ctx.currentTime;
        const dur = big ? 1.1 : 0.6;

        // шум
        const len = this.ctx.sampleRate * dur;
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.2);
        }
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(big ? 900 : 1400, t);
        filter.frequency.exponentialRampToValueAtTime(120, t + dur);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(big ? 0.35 : 0.2, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        src.connect(filter).connect(g).connect(this.master);
        src.start(t);

        // низкий удар
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(big ? 90 : 120, t);
        osc.frequency.exponentialRampToValueAtTime(38, t + 0.5);
        const og = this.ctx.createGain();
        og.gain.setValueAtTime(big ? 0.4 : 0.22, t);
        og.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
        osc.connect(og).connect(this.master);
        osc.start(t); osc.stop(t + 0.6);
    }

    fanfare() {
        // финал в полночь: арпеджио колокольчиков
        const seq = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
        seq.forEach((f, i) => {
            setTimeout(() => this.bell(f, 0.09), i * 180);
        });
    }
}
