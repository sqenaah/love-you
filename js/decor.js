// Декоративные DOM-элементы: звёзды, боке, сосульки, гирлянда, огни на ёлке
export function buildDecor() {
    buildStars();
    buildBokeh();
    buildIcicles();
    buildGarland();
    buildTreeOrnaments();
    buildPresents();
}

function buildStars() {
    const holder = document.getElementById('stars');
    for (let i = 0; i < 150; i++) {
        const s = document.createElement('div');
        const isCross = Math.random() > 0.9;
        s.classList.add('star');
        if (isCross) s.classList.add('cross');
        const size = isCross ? Math.random() * 6 + 5 : Math.random() * 2.2 + 0.8;
        s.style.width = s.style.height = size + 'px';
        s.style.left = Math.random() * 100 + 'vw';
        s.style.top = Math.random() * 70 + 'vh';
        s.style.setProperty('--dur', (Math.random() * 3 + 1.6) + 's');
        s.style.setProperty('--min', Math.random() * 0.4 + 0.15);
        s.style.animationDelay = (Math.random() * 4) + 's';
        holder.appendChild(s);
    }
}

function buildBokeh() {
    const holder = document.getElementById('bokeh');
    const colors = ['rgba(255,120,180,0.16)', 'rgba(120,200,255,0.15)', 'rgba(255,215,110,0.13)', 'rgba(180,120,255,0.14)'];
    for (let i = 0; i < 9; i++) {
        const b = document.createElement('div');
        b.classList.add('bokeh');
        const size = 60 + Math.random() * 160;
        b.style.width = b.style.height = size + 'px';
        b.style.left = Math.random() * 90 + 'vw';
        b.style.top = Math.random() * 80 + 'vh';
        b.style.background = colors[i % colors.length];
        b.style.setProperty('--bd', (14 + Math.random() * 18) + 's');
        b.style.setProperty('--bx', (Math.random() * 80 - 40) + 'px');
        b.style.setProperty('--by', (Math.random() * 80 - 40) + 'px');
        b.style.animationDelay = (Math.random() * 8) + 's';
        holder.appendChild(b);
    }
}

function buildIcicles() {
    const holder = document.getElementById('icicles');
    const count = Math.max(10, Math.floor(window.innerWidth / 90));
    for (let i = 0; i < count; i++) {
        const ic = document.createElement('div');
        ic.classList.add('icicle');
        const h = 30 + Math.random() * 90;
        ic.style.left = (4 + Math.random() * 92) + 'vw'; // отступ 4vw от краёв
        ic.style.height = h + 'px';
        ic.style.setProperty('--isw', (3 + Math.random() * 4) + 's');
        ic.style.animationDelay = (Math.random() * 3) + 's';
        holder.appendChild(ic);
    }
}

function buildGarland() {
    const garland = document.getElementById('garland');
    const colors = ['#ff5f6d', '#ffd76e', '#7dffb0', '#7ec8ff', '#e39bff'];
    const wires = [[0, 30], [1, 46]];
    // провода-«нитки» точно по кривой лампочек
    wires.forEach(([wireIdx, amp], wi) => {
        const path = document.getElementById(wi === 0 ? 'wire1' : 'wire2');
        if (!path) return;
        let d = '';
        for (let i = 0; i <= 40; i++) {
            const t = i / 40;
            const x = 2 + t * 96; // отступ 2vw от краёв
            const y = 44 + amp * Math.sin(t * Math.PI) + wireIdx * 16 + 6;
            d += (i === 0 ? 'M' : 'L') + x.toFixed(2) + ' ' + y.toFixed(2) + ' ';
        }
        path.setAttribute('d', d);
    });
    for (const [wireIdx, amp, count] of [[0, 30, 26], [1, 46, 30]]) {
        for (let i = 0; i < count; i++) {
            const t = i / (count - 1);
            const x = 2 + t * 96; // отступ 2vw от краёв
            const y = 44 + amp * Math.sin(t * Math.PI) + wireIdx * 16;
            const bulb = document.createElement('div');
            bulb.classList.add('bulb');
            bulb.style.left = `calc(${x}vw - 5px)`;
            bulb.style.top = y + 'px';
            const c = colors[(i + wireIdx * 2) % colors.length];
            bulb.style.background = `radial-gradient(circle at 35% 30%, #fff8, ${c} 60%)`;
            bulb.style.color = c;
            bulb.style.animationDelay = (i * 0.22 + wireIdx * 0.5) + 's';
            garland.appendChild(bulb);
        }
    }
}

// Огни на SVG-ёлке: спиральные «гирлянды»
function buildTreeOrnaments() {
    const svg = document.getElementById('treeOrnaments');
    if (!svg) return;
    const colors = ['#ffd76e', '#ff5f6d', '#7dffb0', '#7ec8ff', '#e39bff', '#ffb6c1'];
    const NS = 'http://www.w3.org/2000/svg';

    // три спирали вокруг трёх ярусов
    const tiers = [
        { yBase: 205, halfW: 82, rows: 4 },
        { yBase: 160, halfW: 62, rows: 4 },
        { yBase: 118, halfW: 44, rows: 3 },
    ];
    let idx = 0;
    for (const tier of tiers) {
        for (let row = 0; row < tier.rows; row++) {
            const y = tier.yBase - row * ((tier.yBase - 40) / (tier.rows + 2));
            const w = tier.halfW * (1 - row / (tier.rows + 3));
            for (const side of [-1, 1]) {
                if (Math.random() < 0.35) continue;
                const c = document.createElementNS(NS, 'circle');
                c.setAttribute('cx', 100 + side * w * (0.75 + Math.random() * 0.25));
                c.setAttribute('cy', y + (Math.random() * 8 - 4));
                c.setAttribute('r', 2.6 + Math.random() * 1.2);
                const col = colors[idx % colors.length];
                c.setAttribute('fill', col);
                c.setAttribute('class', 'orn');
                c.style.animationDelay = (idx * 0.28 % 2) + 's';
                svg.appendChild(c);
                idx++;
            }
        }
    }
    // звезда на макушке — лучи
    const star = document.getElementById('treeStar');
    if (star) {
        star.setAttribute('fill', '#ffd76e');
        star.setAttribute('class', 'star-top');
    }
}

function buildPresents() {
    const holder = document.getElementById('presents');
    if (!holder) return;
    const gifts = ['🎁', '🎀', '🧸', '🎄'];
    gifts.forEach((g, i) => {
        const el = document.createElement('span');
        el.className = 'present';
        el.textContent = g;
        el.style.animationDelay = (i * 0.3) + 's';
        el.addEventListener('click', (e) => {
            e.stopPropagation();
            el.classList.remove('open');
            void el.offsetWidth;
            el.classList.add('open');
        });
        holder.appendChild(el);
    });
}
