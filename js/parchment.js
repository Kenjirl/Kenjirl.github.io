/* Derau, pegas, dan debu yang dipakai bersama oleh gulungan ini, bendera (flag.js), dan peti (chest.js) */
const Paper = (() => {
    const rnd = (s => () => ((s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296)(7);
    const T = Float32Array.from({ length: 4096 }, rnd);
    const fade = f => f * f * (3 - 2 * f);
    function n2(x, y) {
        const xi = Math.floor(x), yi = Math.floor(y), a = fade(x - xi), b = fade(y - yi);
        const g = (i, j) => T[(i * 73 + j * 1259) & 4095];
        const p = g(xi, yi), q = g(xi, yi + 1);
        return (p + (g(xi + 1, yi) - p) * a) * (1 - b) + (q + (g(xi + 1, yi + 1) - q) * a) * b;
    }
    const lerp = (a, b, f) => a + (b - a) * f, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const spring = (x, w, z) => { if (x <= 0) return 0; const d = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * x) * (Math.cos(d * x) + z * w / d * Math.sin(d * x)); };
    // Kepulan debu lembut di (x, y), p detik setelah benturan
    function dust(g, x, y, p, reach, seed) {
        if (p <= 0 || p >= 0.75) return;
        for (let i = 0; i < 10; i++) {
            const n = T[i * 13 + seed * 57], m = T[i * 19 + seed * 5], side = i % 2 ? 1 : -1, out = 1 - Math.exp(-p * 6), r = reach * (1.1 + 2.6 * out * (0.5 + m));
            g.save(); g.translate(x + reach * side * (1.5 + (3 + n * 6) * out), y - reach * m * 2.6 * out); g.scale(1, 0.6);
            const c = g.createRadialGradient(0, 0, 0, 0, 0, r), alpha = 0.6 * (1 - p / 0.75);
            c.addColorStop(0, `rgba(126,96,56,${alpha})`); c.addColorStop(1, 'rgba(126,96,56,0)');
            g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.restore();
        }
    }
    const mk = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });
    // Seberapa dalam sobekan sisi kertas pada posisi u
    function tear(side, u) {
        const s = side * 40 + 9;
        const nick = Math.max(0, n2(u / 23, s + 5) - 0.74) * 38;
        return 3 + n2(u / 70, s) * 7 + n2(u / 11, s + 2) * 3.5 + n2(u / 3.1, s + 3) * 1.6 + nick;
    }
    // ends > 0: ujung atas dan bawah ikut robek (untuk kartu), sekaligus skala dalamnya sobekan
    function sheet(W, D, u0, u1, light, dark, burn, ends = 0) {
        const k0 = ends || 1, rip = (side, u) => tear(side, u) * k0;
        const h = u1 - u0, c = mk(W * D, h * D), g = c.getContext('2d');
        const small = mk(W / 2, h / 2), sg = small.getContext('2d'), im = sg.createImageData(small.width, small.height), d = im.data;
        for (let py = 0, i = 0; py < small.height; py++) {   // setengah resolusi: 4x lebih cepat, bedanya tak terlihat
            const y = py * 2, u = y + u0, l = rip(0, u), r = W - rip(1, u);
            for (let px = 0; px < small.width; px++, i += 4) {
                const x = px * 2;
                let v = n2(x / 190, u / 150) * 0.5 + n2(x / 60 + 9, u / 48) * 0.27 + n2(x / 16, u / 15 + 4) * 0.13 + n2(x / 3, u / 2.6) * 0.1;
                v = Math.min(1, Math.max(0, (v - 0.28) * 1.9));
                const near = Math.min(x - l, r - x, ends ? Math.min(y - rip(2, x + u0), h - y - rip(3, x + u0)) : 1e9);
                const e = Math.max(0, 1 - near / (26 + 34 * n2(x / 50, u / 40)));   // pinggir menggelap karena usia
                const k = e * e * 0.75, grain = (T[(x * 31 + y * 977) & 4095] - 0.5) * 9;
                for (let j = 0; j < 3; j++) d[i + j] = (light[j] + (dark[j] - light[j]) * v) * (1 - k) + burn[j] * k + grain;
                d[i + 3] = 255;
            }
        }
        sg.putImageData(im, 0, 0);
        g.scale(D, D);
        const path = new Path2D();
        for (let u = u0; u <= u1; u += 1.5) path.lineTo(rip(0, u), u - u0);
        for (let u = u1; u >= u0; u -= 1.5) path.lineTo(W - rip(1, u), u - u0);
        path.closePath();
        const cut = new Path2D();
        if (ends) {
            for (let x = 0; x <= W; x += 1.5) cut.lineTo(x, rip(2, x + u0));
            for (let x = W; x >= 0; x -= 1.5) cut.lineTo(x, h - rip(3, x + u0));
            cut.closePath();
        }
        g.save(); g.clip(path); if (ends) g.clip(cut);
        g.drawImage(small, 0, 0, W, h);
        for (let i = 0; i < W * h / 5200; i++) {           // serat dan bintik tua
            const x = rnd() * W, y = rnd() * h, a = rnd() * 6.3, s = 3 + rnd() * 9;
            g.strokeStyle = `rgba(${rnd() > 0.5 ? '96,70,36' : '255,250,232'},${0.06 + rnd() * 0.13})`; g.lineWidth = 0.6;
            g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * s, y + Math.sin(a) * s, x + Math.cos(a + 0.7) * s * 1.6, y + Math.sin(a + 0.7) * s * 1.6); g.stroke();
            if (rnd() > 0.86) { g.fillStyle = `rgba(120,78,36,${0.08 + rnd() * 0.2})`; g.beginPath(); g.arc(x, y, 0.5 + rnd() * 1.5, 0, 7); g.fill(); }
        }
        g.strokeStyle = 'rgba(92,64,30,.5)'; g.lineWidth = 3; g.stroke(path); g.stroke(cut);
        g.strokeStyle = 'rgba(255,248,226,.55)'; g.lineWidth = 1.1; g.stroke(path); g.stroke(cut);   // serat sobekan memantulkan cahaya
        g.restore();
        return c;
    }
    const AGED = [[236, 229, 209], [213, 198, 163], [150, 112, 62]];     // terang, noda, pinggir
    return { T, n2, lerp, clamp, spring, dust, mk, sheet, AGED };
})();

/* Gulungan perkamen untuk modal lore, digambar di canvas.
   Satu angka, t (detik), menentukan semua yang tampil, jadi menutup = t berjalan mundur. */
function createScroll(stage) {
    const FALL = 0.5, HOP1 = 0.24, HOP2 = 0.13;       // jatuh, pantulan 1, pantulan 2
    const UNROLL = FALL + HOP1 + HOP2 + 0.1;          // diam sebentar sebelum terbuka
    const END = UNROLL + 1.3;
    const M = 70, P = 170;                            // margin canvas; sisa kertas di dalam gulungan
    const content = stage.querySelector('.lore-content'), seal = stage.querySelector('.lore-wax');
    const [under, over] = stage.querySelectorAll('canvas');
    let W, H, D, rEnd, rStart, front, back, tmp, t = 0, dir = 0, raf = 0, last = 0, done = null;

    /* ---- kertas ---- */
    const { lerp, spring, mk, sheet, AGED } = Paper;
    // Kertas hanya digambar ulang kalau ukuran modal berubah
    function build() {
        if (stage.clientWidth === W && stage.clientHeight === H) return;
        W = stage.clientWidth; H = stage.clientHeight; D = Math.min(2, window.devicePixelRatio || 1);
        rEnd = Math.min(19, Math.max(14, H * 0.027)); rStart = rEnd * 1.6;
        stage.style.setProperty('--roll', rEnd * 2 + 'px');
        for (const c of [under, over]) {
            c.width = (W + 2 * M) * D; c.height = (H + 2 * M) * D;
            c.style.cssText = `left:${-M}px;top:${-M}px;width:${W + 2 * M}px;height:${H + 2 * M}px`;
        }
        front = sheet(W, D, 0, H, ...AGED);
        back = sheet(W, D, -P, H + P, [222, 208, 175], [192, 170, 126], [126, 90, 46]);
        tmp = mk((W + 2 * M) * D, Math.max(H, 4 * rStart) * D);
        draw();
    }

    /* ---- gerak ---- */
    function state(t) {
        let z = 0, a = 0;                                  // tinggi di atas peta (kamera di 1), kemiringan
        if (t < FALL) { const f = t / FALL; z = 0.72 * (1 - f * f); a = lerp(-11, -2.2, f); }
        else if (t < FALL + HOP1) { const f = (t - FALL) / HOP1; z = 0.075 * 4 * f * (1 - f); a = lerp(-2.2, 1.1, f); }
        else if (t < FALL + HOP1 + HOP2) { const f = (t - FALL - HOP1) / HOP2; z = 0.016 * 4 * f * (1 - f); a = lerp(1.1, 0, f); }
        const end = t >= END;
        const pB = end ? 1 : spring(t - UNROLL, 6.6, 0.84), pT = end ? 1 : spring(t - UNROLL - 0.07, 5.9, 0.88);
        const mid = H / 2, half = mid - rEnd;
        const rad = p => Math.sqrt(rEnd * rEnd + Math.max(0, 1 - p) * (rStart * rStart - rEnd * rEnd));   // tebal gulungan mengikuti sisa kertasnya
        const rT = rad(pT), rB = rad(pB), shut = rStart - 1;
        return { z, a, rT, rB, uT: mid - lerp(shut, half, pT), uB: mid + lerp(shut, half, pB) };
    }

    /* ---- gambar ---- */
    function shadow(g, z, near) {
        g.shadowColor = `rgba(20,10,2,${lerp(near ? 0.5 : 0.6, 0.3, Math.min(1, z * 1.6))})`;
        g.shadowBlur = (near ? 9 : 22) * D * (1 + z * 5);
        g.shadowOffsetX = (near ? 2 : 4) * D * (1 + z * 12); g.shadowOffsetY = (near ? 5 : 10) * D * (1 + z * 12);
    }
    function drawRoll(g, u, r, side, z) {               // side: 1 = gulungan bawah, -1 = atas
        const k = tmp.getContext('2d'), e = r * 0.27, cy = r + 2, h = 2 * r + 4, step = 1 / D;
        k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, tmp.width, h * D + 2);
        k.setTransform(D, 0, 0, D, 0, 0);
        for (let y = -r; y < r; y += step) {              // lilitkan kertas ke silinder, baris per baris
            const ny = Math.max(-1, Math.min(1, (y + step / 2) / r)), nz = Math.sqrt(1 - ny * ny);
            const len = r * (Math.PI - Math.asin(ny * side));
            const src = Math.max(0, Math.min(back.height - 1, (u + side * len + P) * D));
            k.drawImage(back, 0, src, back.width, 1, M - e * nz, cy + y, W, step * 1.5);
        }
        k.globalCompositeOperation = 'source-atop';
        const lg = k.createLinearGradient(0, cy - r, 0, cy + r);
        for (let i = 0; i <= 16; i++) {
            const ny = i / 8 - 1, nz = Math.sqrt(1 - ny * ny), l = 0.84 * nz - 0.54 * ny;
            const bounce = ny > 0.8 ? (ny - 0.8) * 0.5 : 0;
            lg.addColorStop(i / 16, l > 0.9 ? `rgba(255,247,222,${(l - 0.9) * 3.2})` : `rgba(48,26,6,${Math.min(0.74, (0.9 - l) * 0.62 - bounce)})`);
        }
        k.fillStyle = lg; k.fillRect(0, 0, W + 2 * M, h);
        const xg = k.createLinearGradient(M, 0, M + W, 0);
        xg.addColorStop(0, 'rgba(48,26,6,.3)'); xg.addColorStop(0.06, 'rgba(48,26,6,0)'); xg.addColorStop(0.3, 'rgba(255,248,226,.1)'); xg.addColorStop(0.75, 'rgba(48,26,6,0)'); xg.addColorStop(1, 'rgba(48,26,6,.2)');
        k.fillStyle = xg; k.fillRect(0, 0, W + 2 * M, h);
        k.globalCompositeOperation = 'destination-over';  // ujung terbuka: lapisan lilitan, lalu rongganya
        const x = M + W - 11, oval = f => { k.beginPath(); k.ellipse(x, cy, e * f, r * f, 0, 0, 7); };
        k.lineWidth = 1.3;
        [0.95, 0.8, 0.67, 0.55].forEach((f, i) => { if (r * f > rEnd * 0.5) { oval(f); k.strokeStyle = ['#d9c599', '#a98d5a', '#8a6e42', '#69512e'][i]; k.stroke(); } });
        oval(1); const cg = k.createLinearGradient(0, cy - r, 0, cy + r); cg.addColorStop(0, '#2c1c0b'); cg.addColorStop(1, '#75582f'); k.fillStyle = cg; k.fill();
        k.globalCompositeOperation = 'source-over';
        g.save(); shadow(g, z, true);
        g.drawImage(tmp, 0, 0, tmp.width, Math.ceil(h * D), 0, (M + u - cy) * D, tmp.width, Math.ceil(h * D));
        g.restore();
    }
    function draw() {
        if (!W) return;
        const s = state(t), g = under.getContext('2d'), o = over.getContext('2d');
        g.clearRect(0, 0, under.width, under.height); o.clearRect(0, 0, over.width, over.height);
        const y0 = Math.max(0, s.uT), y1 = Math.min(H, s.uB), len = y1 - y0;
        g.save(); shadow(g, s.z, false);
        g.drawImage(front, 0, y0 * D, front.width, len * D, M * D, (M + y0) * D, front.width, len * D);
        g.restore();
        // Bayangan gulungan di atas kertas, dipotong mengikuti sobekan; berada di atas tulisan
        const k = tmp.getContext('2d');
        k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, tmp.width, tmp.height);
        k.drawImage(front, 0, y0 * D, front.width, len * D, 0, 0, front.width, len * D);
        k.globalCompositeOperation = 'source-in';
        const ao = k.createLinearGradient(0, 0, 0, len * D), at = px => Math.min(1, Math.max(0, px / len)), room = Math.min(1, (len - s.rT - s.rB) / 160);
        const a = s.rT + 46 * room, b = len - s.rB - 26 * room;
        ao.addColorStop(0, 'rgba(48,26,6,.62)'); ao.addColorStop(at(s.rT), 'rgba(48,26,6,.5)'); ao.addColorStop(at(s.rT + 13 * room), 'rgba(48,26,6,.2)');
        ao.addColorStop(at(a), 'rgba(48,26,6,0)'); ao.addColorStop(Math.max(at(a), at(b)), 'rgba(48,26,6,0)'); ao.addColorStop(Math.max(at(a), at(len - s.rB)), 'rgba(48,26,6,.4)'); ao.addColorStop(1, 'rgba(48,26,6,.5)');
        k.fillStyle = ao; k.fillRect(0, 0, front.width, len * D);
        k.globalCompositeOperation = 'source-over';
        o.drawImage(tmp, 0, 0, front.width, len * D, M * D, (M + y0) * D, front.width, len * D);
        drawRoll(o, s.uT, s.rT, -1, s.z); drawRoll(o, s.uB, s.rB, 1, s.z);

        content.style.clipPath = `inset(${Math.max(0, s.uT)}px 0 ${Math.max(0, H - s.uB)}px)`;
        seal.style.transform = `translate(-50%,-50%) translateY(${s.uB}px)`;
        stage.style.transform = t >= FALL + HOP1 + HOP2 ? '' : `translateY(${-120 * Math.pow(s.z / 0.72, 5)}%) scale(${1 / (1 - s.z)}) rotate(${s.a}deg)`;
        stage.style.opacity = t > 0 ? 1 : 0;
    }

    /* ---- pemutaran ---- */
    function tick(now) {
        const dt = Math.min(0.05, (now - last) / 1000); last = now;
        t = Math.min(END, Math.max(0, t + dt * dir)); draw();
        if ((dir > 0 && t >= END) || (dir < 0 && t <= 0)) { dir = 0; raf = 0; done && done(); done = null; return; }
        raf = requestAnimationFrame(tick);
    }
    function play(d) {
        return new Promise(res => {
            done = res; dir = d;
            if (matchMedia('(prefers-reduced-motion: reduce)').matches) { t = d > 0 ? END : 0; draw(); dir = 0; res(); return; }
            if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
        });
    }
    let wait;
    addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(() => t > 0 && build(), 150); });
    return {
        prepare: build,
        open() { build(); if (!raf) t = 0; return play(1); },
        close: () => play(-1.35)
    };
}
