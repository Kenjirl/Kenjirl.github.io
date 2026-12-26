/* Bendera peta: tiang kayu dan panji perkamen, digambar di canvas dengan bahan yang sama seperti gulungan lore.
   Sama seperti parchment.js, satu angka t (detik sejak mulai jatuh) menentukan semua yang tampil.
   Satuan gambar = viewBox tombol (24 x 24.5); kaki tiang ada di FOOT. */
const createFlag = (() => {
    const { T, n2, lerp, clamp, spring, dust } = Paper;
    const FOOT = [5.75, 22.5], LEFT = 14, TOP = 44, VW = 52, VH = 74;   // area canvas, lebih luas dari tombol
    const FALL = 0.42, STAB = 0.06, OPEN = FALL + 0.16;                 // jatuh, menancap, mulai terbuka
    const L = 14, CH = 10.4, CY = 2.2, SLEEVE = 1.9;                    // panjang & tinggi kain, posisi atas, lipatan di tiang
    const U = 4.4 * Math.min(2, window.devicePixelRatio || 1);          // piksel per satuan (84px, plus ruang untuk hover)
    const mk = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.ceil(w * U), height: Math.ceil(h * U) });
    const PAPER = [[240, 233, 212], [208, 190, 150], [104, 72, 34]], WAX = [[190, 48, 38], [140, 26, 19], [74, 12, 8]];
    const cloth = mk(VW, 24), whole = mk(VW, VH);                       // dipakai bergantian oleh semua bendera

    // Kain rata: serat, noda, pinggir robek, ujung bercabang, dan nomor bab
    function texture(num, seed, [light, dark, burn], ink) {
        const c = mk(L, CH), g = c.getContext('2d'), im = g.createImageData(c.width, c.height), d = im.data;
        for (let py = 0, i = 0; py < c.height; py++) for (let px = 0; px < c.width; px++, i += 4) {
            const x = px / U, y = py / U, s = seed * 17;
            const notch = 3.4 * (1 - Math.abs(2 * y / CH - 1));
            const top = 0.15 + n2(x / 2.2, s) * 0.5 + n2(x / 0.5, s + 3) * 0.2, bottom = CH - 0.15 - n2(x / 2.4, s + 6) * 0.5 - n2(x / 0.5, s + 8) * 0.2;
            const end = L - 0.2 - notch - n2(y / 1.3, s + 11) * 0.8 - n2(y / 0.4, s + 13) * 0.35;
            const edge = Math.min(y - top, bottom - y, (end - x) * 0.8);
            let v = n2(x / 5 + s, y / 4) * 0.55 + n2(x / 1.5, y / 1.3 + s) * 0.3 + n2(x / 0.3, y / 0.3) * 0.15;
            v = clamp((v - 0.28) * 1.9);
            const e = clamp(1 - edge / 1.7), k = Math.max(e * e * 0.7, edge < 0.3 ? 0.9 : 0), grain = (T[(px * 31 + py * 977) & 4095] - 0.5) * 12;
            for (let j = 0; j < 3; j++) d[i + j] = lerp(lerp(light[j], dark[j], v), burn[j], k) + grain;
            d[i + 3] = 255 * clamp(edge * U + 0.5);
        }
        g.putImageData(im, 0, 0);
        g.scale(U, U); g.font = '7.6px Macondo, cursive'; g.textAlign = 'center'; g.fillStyle = ink;
        g.fillText(num, 6.5, 7.8);
        return c;
    }

    // Tiang kayu: silinder bercahaya dari kiri atas, ujung bawah runcing
    function drawPole(g) {
        const wood = g.createLinearGradient(5, 0, 6.5, 0);
        wood.addColorStop(0, '#6d4a28'); wood.addColorStop(0.28, '#a97c4a'); wood.addColorStop(0.6, '#6b4524'); wood.addColorStop(1, '#2e1a0a');
        g.fillStyle = wood; g.strokeStyle = 'rgba(38,20,6,.85)'; g.lineWidth = 0.28; g.lineJoin = 'round';
        g.beginPath(); g.moveTo(5.05, 1.4); g.lineTo(6.45, 1.4); g.lineTo(6.5, 23.2); g.lineTo(5.8, 25.5); g.lineTo(5, 23.2); g.closePath(); g.fill(); g.stroke();
        g.strokeStyle = 'rgba(38,20,6,.4)'; g.lineWidth = 0.14;
        g.beginPath(); g.moveTo(5.55, 13.5); g.lineTo(5.6, 17.5); g.moveTo(6, 15.5); g.lineTo(5.95, 21); g.stroke();
        const knob = g.createRadialGradient(5.4, 0.5, 0.1, 5.75, 0.9, 1.3);
        knob.addColorStop(0, '#d0a56c'); knob.addColorStop(0.5, '#865a30'); knob.addColorStop(1, '#2e1a0a');
        g.fillStyle = knob; g.strokeStyle = 'rgba(38,20,6,.85)'; g.lineWidth = 0.28;
        g.beginPath(); g.arc(5.75, 0.9, 1.15, 0, 7); g.fill(); g.stroke();
    }

    // Kain dipotong per kolom; tiap kolom punya sudut sendiri, jadi gelombang benar-benar merambat ke ujung
    function drawCloth(tex, t, tilt, seed) {
        const g = cloth.getContext('2d'), N = 48, ds = L / N, open = clamp(spring(t - OPEN, 6.2, 0.86)), shown = lerp(SLEEVE, L, open);
        g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cloth.width, cloth.height);
        g.setTransform(U, 0, 0, U, LEFT * U, 6 * U);
        const x0 = 4.85, shade = [];
        let x = x0, y = CY;
        const lively = (0.72 + 0.6 * Math.exp(-1.6 * Math.max(0, t - OPEN))) * open;
        for (let i = 0; i < N && i * ds < shown; i++) {
            const s = i * ds, free = clamp((s - SLEEVE) / (L - SLEEVE));
            const fold = clamp(Math.pow(free, 0.6) * lively * (Math.sin(s * 0.62 - t * 2.7 + seed) + 0.35 * Math.sin(s * 1.1 - t * 4.1 + seed * 2)), -1.2, 1.2);
            const lag = (tilt(t - s * 0.012) - tilt(t)) * free;         // ujung kain terlambat mengikuti tiang
            const sag = 0.05 + 0.07 * Math.sin(t * 0.8 + seed) * free + lag * 2.5;
            const dx = ds * Math.cos(fold);
            g.drawImage(tex, s * U, 0, ds * U, tex.height, x, y, dx + 0.6 / U, CH);
            shade.push([x, s < SLEEVE ? 0.6 * Math.pow(s / SLEEVE * 2 - 0.7, 2) : Math.sin(fold) * 0.55 + 0.35 * Math.exp((SLEEVE - s) * 1.6)]);
            x += dx; y += ds * (Math.sin(sag) + 0.42 * Math.sin(fold));
        }
        g.globalCompositeOperation = 'source-atop';
        const lg = g.createLinearGradient(x0, 0, x, 0);
        for (const [sx, v] of shade) lg.addColorStop(clamp((sx - x0) / (x - x0)), v > 0 ? `rgba(48,26,6,${Math.min(0.6, v)})` : `rgba(255,248,226,${Math.min(0.35, -v * 0.6)})`);
        g.fillStyle = lg; g.fillRect(x0, -6, x - x0 + 1, 24);
        g.globalCompositeOperation = 'source-over';
        const r = 1.7 * Math.sqrt(clamp(1 - open / 0.7));               // gulungan menipis dan habis tepat sebelum ujung bercabang
        if (r > 0.12) {
            const roll = g.createLinearGradient(x - r, 0, x + r, 0);
            roll.addColorStop(0, '#8d7145'); roll.addColorStop(0.35, '#efe3c0'); roll.addColorStop(0.7, '#a98d5a'); roll.addColorStop(1, '#4f371a');
            g.fillStyle = roll; g.strokeStyle = 'rgba(70,44,16,.8)'; g.lineWidth = 0.22;
            g.beginPath(); g.moveTo(x - r, y + 0.3); g.ellipse(x, y + 0.3, r, r * 0.3, 0, Math.PI, 0); g.lineTo(x + r, y + CH - 0.3); g.ellipse(x, y + CH - 0.3, r, r * 0.3, 0, 0, Math.PI); g.closePath(); g.fill(); g.stroke();
            g.fillStyle = '#4a3216'; g.beginPath(); g.ellipse(x, y + 0.3, r * 0.6, r * 0.17, 0, 0, 7); g.fill();
        }
    }

    // Tanah yang terdorong tiang, dan debu yang terlempar saat menancap
    function drawDirt(g, p, seed) {
        if (p <= 0) return;
        const up = clamp(spring(p, 26, 0.5), 0, 1.2);
        const heap = g.createLinearGradient(0, FOOT[1] - 1.2, 0, FOOT[1] + 1.4);
        heap.addColorStop(0, '#a07a48'); heap.addColorStop(1, '#4b3015');
        g.fillStyle = heap; g.strokeStyle = 'rgba(38,20,6,.6)'; g.lineWidth = 0.2;
        g.beginPath(); g.moveTo(FOOT[0] - 3.8, FOOT[1] + 1);
        for (let i = 1; i < 12; i++) {
            const a = i / 6 - 1;
            g.lineTo(FOOT[0] + a * 3.8, FOOT[1] + 1 - (1 - a * a) * (1.1 + T[i * 7 + seed * 31] * 0.9) * up);
        }
        g.lineTo(FOOT[0] + 3.8, FOOT[1] + 1); g.quadraticCurveTo(FOOT[0], FOOT[1] + 1.9, FOOT[0] - 3.8, FOOT[1] + 1); g.fill(); g.stroke();
        for (let i = 0; i < 5; i++) {                                   // gumpalan yang terlempar ke samping
            const n = T[i * 11 + seed * 23], side = i % 2 ? 1 : -1, r = 0.22 + n * 0.3;
            g.fillStyle = '#5d3f1e'; g.beginPath(); g.ellipse(FOOT[0] + side * (3.2 + n * 2.6) * up, FOOT[1] + 0.6 + T[i * 5 + seed] * 1.1, r * 1.3, r, 0, 0, 7); g.fill();
        }
        dust(g, FOOT[0], FOOT[1], p, 1, seed);
    }

    return function (canvas, num, lean, rest) {
        canvas.width = whole.width; canvas.height = whole.height;
        canvas.style.cssText = `left:${-LEFT / 24 * 100}%;top:${-TOP / 24.5 * 100}%;width:${VW / 24 * 100}%;height:${VH / 24.5 * 100}%`;
        const skins = [texture(num, num, PAPER, '#3b2a1c'), texture(num, num, WAX, '#f3dfc4')];
        // Kemiringan tiang (radian): miring saat jatuh, lalu bergetar cepat dan diam sedikit miring
        const tilt = t => Math.PI / 180 * (t < FALL ? lerp(lean, lean * 0.4, clamp(t / FALL)) : rest + (lean * 0.4 - rest) * Math.exp(-7 * (t - FALL)) * Math.cos(36 * (t - FALL)));

        return {
            FALL,
            draw(t, visited) {
                const g = canvas.getContext('2d'), w = whole.getContext('2d'), f = clamp(t / FALL), z = 1 - f * f;
                g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height);
                if (t <= 0) return;
                // sebelum mendarat ujung runcing (3 satuan) masih di atas tanah
                const lift = 30 * z + 3 * (1 - clamp((t - FALL) / STAB)), size = 1 + 0.6 * z;

                w.setTransform(1, 0, 0, 1, 0, 0); w.clearRect(0, 0, whole.width, whole.height);
                w.setTransform(U, 0, 0, U, LEFT * U, TOP * U);
                w.save();
                w.beginPath(); w.rect(-LEFT, -TOP, VW, TOP + FOOT[1] + 0.3); w.clip();
                w.translate(FOOT[0], FOOT[1] - lift); w.rotate(tilt(t)); w.scale(size, size); w.translate(-FOOT[0], -FOOT[1]);
                drawPole(w);
                drawCloth(skins[+visited], t, tilt, num * 1.9);
                w.drawImage(cloth, -LEFT, -6, cloth.width / U, cloth.height / U);
                w.restore();

                // bayangan di tanah mengecil dan menggelap saat bendera mendekat
                g.setTransform(U, 0, 0, U, LEFT * U, TOP * U);
                const sr = lerp(3.6, 9, z), sx = FOOT[0] + 0.8 + 5 * z, sy = FOOT[1] + 0.5 + 0.8 * z;
                g.save(); g.translate(sx, sy); g.scale(1, 0.32);
                const sh = g.createRadialGradient(0, 0, 0, 0, 0, sr);
                sh.addColorStop(0, `rgba(20,10,2,${lerp(0.6, 0.12, z)})`); sh.addColorStop(1, 'rgba(20,10,2,0)');
                g.fillStyle = sh; g.beginPath(); g.arc(0, 0, sr, 0, 7); g.fill(); g.restore();

                g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
                g.globalAlpha = clamp(t / 0.12);
                g.shadowColor = `rgba(20,10,2,${lerp(0.5, 0.25, z)})`; g.shadowBlur = U * (0.9 + 2.5 * z); g.shadowOffsetX = U * (0.5 + 4 * z); g.shadowOffsetY = U * (0.7 + 4 * z);
                g.drawImage(whole, 0, 0); g.restore();
                drawDirt(g, t - FALL, num);
            }
        };
    };
})();
