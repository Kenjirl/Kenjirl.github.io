/* Peti harta: tombol Profile di peta, dan peti besar di modal (lihat profile.js). Digambar di canvas dengan kayu, perkamen, dan lilin yang sama seperti bendera dan gulungan.
   Bentuknya 3D sungguhan (kamera lurus dari depan, sedikit dari atas), jadi tutupnya benar-benar berputar di engsel.
   Kamera lurus berarti setiap garis mendatar tetap mendatar: cukup digambar baris per baris.
   Satuan: lebar peti 100; (0, 0) = tengah bawah sisi depan; y ke atas, z ke belakang. */
const createChest = (() => {
    const { T, n2, lerp, clamp, spring, dust, mk } = Paper;
    const FALL = 0.48, HOP = 0.2, OPEN = FALL + HOP + 0.12;              // jatuh, pantulan, tutup terbuka
    const BODY = 40, DEEP = 44, DOME = 24, WIDE = 105, CAM = 300;         // tinggi badan, kedalaman, lengkung tutup, sudut buka, jarak kamera
    const brass = (g, x0, y0, x1, y1) => { const m = g.createLinearGradient(x0, y0, x1, y1); m.addColorStop(0, '#f6dd94'); m.addColorStop(0.45, '#c99a3f'); m.addColorStop(1, '#7a5217'); return m; };
    function coin(g, x, y, rx, ry) {
        g.fillStyle = '#7a5217'; g.beginPath(); g.ellipse(x, y + rx * 0.2, rx, ry, 0, 0, 7); g.fill();
        g.fillStyle = brass(g, x - rx * 0.8, y - ry, x + rx * 0.8, y + ry); g.strokeStyle = '#6a4512'; g.lineWidth = rx * 0.1; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); g.stroke();
    }

    // U = piksel per satuan; (LEFT, UP) = letak titik (0, 0) di canvas tujuan; HALF = separuh panjang peti;
    // pitch = seberapa condong peti ke arah kita; hollow = kosong, dinding dalamnya terlihat
    function forge(U, LEFT, UP, { HALF = 50, pitch = 0.36, hollow = false } = {}) {
        const sin = Math.sin(pitch), cos = Math.cos(pitch);
        // titik (y, z) -> tinggi di layar dan skala lebar
        const project = (y, z) => { const s = CAM / (CAM + z * cos - y * sin); return [(y * cos + z * sin) * s, s]; };

        // Papan kayu dengan sabuk besi berpaku; kolom = lebar peti, baris = tinggi atau lengkungan
        function planks(h, count, kind) {
            const inner = kind === 'lining';
            const R = Math.min(U, 4, 450 / HALF), low = mk(HALF * 2 * R, h * R), lg = low.getContext('2d'), im = lg.createImageData(low.width, low.height), d = im.data;
            const c = mk(HALF * 2 * U, h * U), g = c.getContext('2d');
            const [light, dark] = inner ? [[112, 34, 26], [58, 14, 12]] : [[176, 126, 74], [98, 60, 30]];
            for (let py = 0, i = 0; py < low.height; py++) for (let px = 0; px < low.width; px++, i += 4) {
                const x = px / R, y = py / R, board = Math.floor(y / h * count), gap = (y / h * count) % 1;
                let v = inner ? n2(x / 9, y / 7) * 0.8 : n2(x / 26 + board * 9, y / 1.5) * 0.6 + n2(x / 7, y / 0.8 + board * 5) * 0.25 + T[board * 37 + 5] * 0.3;
                if (!inner && (gap < 0.07 || gap > 0.95)) v = 1.7;           // celah antar papan
                const grain = (T[(px * 31 + py * 977) & 4095] - 0.5) * 10;
                for (let j = 0; j < 3; j++) d[i + j] = lerp(light[j], dark[j], v) + grain;
                d[i + 3] = 255;
            }
            lg.putImageData(im, 0, 0); g.drawImage(low, 0, 0, c.width, c.height);
            g.scale(U, U);
            if (kind) return c;
            const iron = (x, y, w, hh, vertical) => {
                const m = vertical ? g.createLinearGradient(x, 0, x + w, 0) : g.createLinearGradient(0, y, 0, y + hh);
                m.addColorStop(0, '#85807c'); m.addColorStop(0.3, '#5b5758'); m.addColorStop(1, '#2b282c');
                g.fillStyle = 'rgba(30,14,4,.55)'; g.fillRect(x - 0.8, y - 0.8, w + 1.9, hh + 1.9);
                g.fillStyle = m; g.fillRect(x, y, w, hh);
            };
            const rivet = (x, y) => {
                g.fillStyle = '#1f1c20'; g.beginPath(); g.arc(x + 0.3, y + 0.4, 1.5, 0, 7); g.fill();
                g.fillStyle = '#b5aea4'; g.beginPath(); g.arc(x - 0.1, y - 0.1, 1, 0, 7); g.fill();
            };
            iron(0, 0, HALF * 2, 5); iron(0, h - 5, HALF * 2, 5);
            const gaps = HALF < 44 ? 0 : Math.max(1, Math.round((HALF - 24) / 40));     // sabuk: dua di ujung, sisanya mengapit kunci kalau muat
            const inside = Array.from({ length: gaps }, (_, i) => HALF - 28 - i * (HALF - 28) / gaps);
            for (const x of [0, ...inside, ...inside.map(x => HALF * 2 - 8 - x), HALF * 2 - 8]) { iron(x, 0, 8, h, true); for (let y = 2.5; y < h; y += (h - 5) / Math.round(h / 11)) rivet(x + 4, y); }
            return c;
        }
        const wall = planks(BODY, 4), arc = 72, lid = planks(arc, 7), lining = planks(arc, 1, 'lining'), bare = hollow && planks(BODY, 4, 'bare');

        // Bidang antara dua garis mendatar [tinggi, separuh lebar], digambar per baris piksel supaya tanpa celah
        function face(g, tex, v0, v1, [ya, wa], [yb, wb], shade) {
            const a = Math.round((UP - ya) * U), b = Math.round((UP - yb) * U), cx = LEFT * U;
            for (let r = a; r < b; r++) {
                const f = (r - a + 0.5) / (b - a), w = lerp(wa, wb, f) * U, row = clamp(lerp(v0, v1, f) * tex.height, 0, tex.height - 1);
                g.drawImage(tex, 0, Math.floor(row), tex.width, 1, cx - w, r, w * 2, 1);
                const s = typeof shade === 'function' ? shade(f) : shade;
                if (s) { g.fillStyle = s > 0 ? `rgba(34,16,4,${s})` : `rgba(255,236,196,${-s})`; g.fillRect(cx - w, r, w * 2, 1); }
            }
        }

        function drawLid(g, angle) {
            const N = 22, pts = [], ca = Math.cos(angle), sa = Math.sin(angle);
            for (let i = 0; i <= N; i++) {
                const a = i / N * Math.PI, dz = -DEEP / 2 - DEEP / 2 * Math.cos(a), dy = DOME * Math.sin(a);
                const z = DEEP + dz * ca + dy * sa, y = BODY + dy * ca - dz * sa, [h, s] = project(y, z);
                pts.push({ h, w: (HALF + 1.5) * s, z: z * cos - y * sin });
            }
            const X = p => (LEFT + p) * U, Y = p => (UP - p) * U, rim = pts[0], hinge = pts[N];
            const mouth = () => { g.beginPath(); g.moveTo(X(-rim.w), Y(rim.h)); g.lineTo(X(rim.w), Y(rim.h)); g.lineTo(X(hinge.w), Y(hinge.h)); g.lineTo(X(-hinge.w), Y(hinge.h)); g.closePath(); };
            const inside = rim.h > hinge.h;                                  // tutup sudah cukup tegak, bagian dalamnya terlihat
            if (inside) { mouth(); g.fillStyle = '#3a1410'; g.fill(); }
            pts.slice(0, N).map((p, i) => [p, pts[i + 1], i]).sort((a, b) => b[0].z + b[1].z - a[0].z - a[1].z).forEach(([p, q, i]) => {
                if (q.h >= p.h) face(g, lid, 1 - (i + 1) / N, 1 - i / N, [q.h, q.w], [p.h, p.w], 0.5 - 0.62 * Math.sin(clamp(i / N * Math.PI + angle + 0.45, 0, Math.PI)));
                else if (inside) face(g, lining, i / N, (i + 1) / N, [p.h, p.w - 3], [q.h, q.w - 3], 0.1 + 0.4 * i / N);
            });
            if (inside) {                                                    // bingkai besi di bibir tutup
                mouth(); g.lineJoin = 'round';
                g.strokeStyle = '#211d20'; g.lineWidth = 5 * U; g.stroke(); g.strokeStyle = '#6d6867'; g.lineWidth = 3 * U; g.stroke();
                g.strokeStyle = 'rgba(214,204,188,.6)'; g.lineWidth = 0.8 * U; g.beginPath(); g.moveTo(X(-rim.w), Y(rim.h + 0.9)); g.lineTo(X(rim.w), Y(rim.h + 0.9)); g.stroke();
            }
        }


        // Isi peti: buku mantra </>, pena bulu, lembar CV bersegel lilin, dan koin. (0, 0) = permukaan isi, y ke bawah
        function drawLoot(g, h, sway) {
            const ink = '#3b2a1c', edge = 'rgba(50,28,8,.85)';
            const item = (x, y, turn, draw) => {
                g.save(); g.translate(x, y); g.rotate(turn); g.shadowColor = 'rgba(20,8,0,.55)'; g.shadowBlur = 4 * U; g.shadowOffsetX = 1.2 * U; g.shadowOffsetY = 1 * U;
                draw(); g.restore();
            };
            const flat = () => { g.shadowColor = 'transparent'; };
            g.lineJoin = g.lineCap = 'round';

            item(-27, 8, -0.3 + sway * 0.05, () => {                         // pena bulu
                g.translate(0, -5 * h);
                const f = g.createLinearGradient(-7, 0, 7, 0); f.addColorStop(0, '#fbf5e4'); f.addColorStop(0.5, '#e6d9b8'); f.addColorStop(1, '#a98d5a');
                g.fillStyle = f; g.strokeStyle = edge; g.lineWidth = 0.9;
                g.beginPath(); g.moveTo(0, -8); g.bezierCurveTo(-10, -18, -9, -36, 3, -49); g.bezierCurveTo(9, -38, 9, -22, 5.5, -17); g.lineTo(6, -14); g.lineTo(3, -13); g.closePath(); g.fill(); flat(); g.stroke();
                g.beginPath(); g.moveTo(0, 6); g.quadraticCurveTo(-2, -22, 2.5, -45); g.stroke();
            });
            item(27, 10, 0.2 + sway * 0.03, () => {                          // buku mantra: kemampuan ngoding
                g.translate(0, -5 * h);
                const c = g.createLinearGradient(-13, -34, 13, 0); c.addColorStop(0, '#4f6470'); c.addColorStop(1, '#1f2b33');
                g.fillStyle = '#e6d9b8'; g.strokeStyle = edge; g.lineWidth = 0.9; g.beginPath(); g.rect(-11, -35, 26, 36); g.fill(); flat(); g.stroke();
                g.fillStyle = c; g.beginPath(); g.roundRect(-14, -36, 26, 38, 1.5); g.fill(); g.stroke();
                g.strokeStyle = g.fillStyle = '#e9c565'; g.lineWidth = 0.9; g.strokeRect(-11, -33, 20, 32);
                g.lineWidth = 2; g.beginPath(); g.moveTo(-5, -24); g.lineTo(-8.5, -19.5); g.lineTo(-5, -15); g.moveTo(3, -24); g.lineTo(6.5, -19.5); g.lineTo(3, -15); g.moveTo(0.6, -25); g.lineTo(-2.6, -14); g.stroke();
            });
            item(-1, 12, -0.05 - sway * 0.04, () => {                        // lembar CV
                g.translate(0, -8 * h);
                const p = g.createLinearGradient(-16, -52, 16, 0); p.addColorStop(0, '#f6efda'); p.addColorStop(0.6, '#e8dcbc'); p.addColorStop(1, '#c4ab78');
                g.fillStyle = p; g.strokeStyle = 'rgba(92,64,30,.9)'; g.lineWidth = 0.9;
                g.beginPath(); g.moveTo(-17, 2);
                for (let i = 0; i <= 12; i++) g.lineTo(-17 + T[i + 60] * 1.6, 2 - i * 4.5);
                for (let i = 0; i <= 8; i++) g.lineTo(-16 + i * 4, -52 + T[i + 80] * 1.6);
                for (let i = 12; i >= 0; i--) g.lineTo(17 - T[i + 100] * 1.6, 2 - i * 4.5);
                g.closePath(); g.fill(); flat(); g.stroke();
                g.fillStyle = ink; g.font = 'bold 19px Macondo, cursive'; g.textAlign = 'center'; g.fillText('CV', 0, -33);
                g.strokeStyle = 'rgba(59,42,28,.65)'; g.lineWidth = 1.3; g.beginPath();
                for (const [y, w] of [[-27, 11], [-22.5, 8], [-18, 10]]) { g.moveTo(-11, y); g.lineTo(w, y); }
                g.stroke();
                const wax = g.createRadialGradient(7.5, -20.5, 0.5, 9, -19, 5); wax.addColorStop(0, '#e0604f'); wax.addColorStop(0.5, '#b3261e'); wax.addColorStop(1, '#6f120c');
                g.fillStyle = wax; g.beginPath();
                for (let i = 0; i < 12; i++) { const a = i / 6 * Math.PI, r = 4.2 + T[i + 140]; g.lineTo(9 + Math.cos(a) * r, -19 + Math.sin(a) * r); }
                g.closePath(); g.fill();
            });

            for (let i = 0; i < 17; i++) {                                   // koin
                const x = (i % 9 - 4) * 10.4 + (i > 8 ? 5 : 0) + (T[i + 20] - 0.5) * 4, y = (i > 8 ? 6 : 2.5) + T[i + 40] * 2 - (x * x < 200 ? 0 : 1.5);
                coin(g, x, y, 6, 3.1);
            }
        }

        // Pelat kunci kuningan; lubang kuncinya berbentuk orang, penanda bahwa isinya profil
        function drawLock(g) {
            g.fillStyle = 'rgba(20,8,0,.5)'; g.beginPath(); g.roundRect(-11.2, -35.4, 24, 26.5, 4); g.fill();
            g.fillStyle = brass(g, -12, -37, 12, -11); g.strokeStyle = '#4a300c'; g.lineWidth = 1.1; g.beginPath(); g.roundRect(-12, -37, 24, 26.5, 4); g.fill(); g.stroke();
            g.fillStyle = '#21140a'; g.beginPath(); g.arc(0, -28, 4.3, 0, 7); g.fill();
            g.beginPath(); g.moveTo(-8, -14); g.bezierCurveTo(-8, -20.5, -4.5, -22.4, 0, -22.4); g.bezierCurveTo(4.5, -22.4, 8, -20.5, 8, -14); g.closePath(); g.fill();
        }

        const X = p => (LEFT + p) * U, Y = p => (UP - p) * U;
        const [fy, fs] = project(BODY, 0), [by, bs] = project(BODY, DEEP), [gy, gs] = project(0, 0);

        // Dinding belakang, dinding samping, dan lantai; makin ke dalam makin gelap
        function drawInside(g) {
            const FLOOR = 5, [dy, ds] = project(FLOOR, DEEP), [ey, es] = project(FLOOR, 0);
            const floor = g.createLinearGradient(0, Y(dy), 0, Y(ey)); floor.addColorStop(0, '#24130a'); floor.addColorStop(1, '#0c0603');
            g.fillStyle = floor; g.fillRect(0, Y(dy), g.canvas.width, Y(ey) - Y(dy));
            face(g, bare, 0, 1, [by, HALF * bs], [dy, HALF * ds], f => 0.3 + 0.5 * f);
            for (const side of [-1, 1]) {
                const wall = g.createLinearGradient(0, Y(by), 0, Y(ey)); wall.addColorStop(0, '#6b4526'); wall.addColorStop(0.6, '#2c190c'); wall.addColorStop(1, '#0c0603');
                g.fillStyle = wall; g.beginPath(); g.moveTo(X(side * HALF * fs), Y(fy)); g.lineTo(X(side * HALF * bs), Y(by)); g.lineTo(X(side * HALF * ds), Y(dy)); g.lineTo(X(side * HALF * es), Y(ey)); g.closePath(); g.fill();
                g.strokeStyle = 'rgba(12,5,1,.7)'; g.lineWidth = 0.6 * U; g.beginPath();
                for (const y of [BODY * 0.75, BODY * 0.5, BODY * 0.25]) { const [a, as] = project(y, 0), [b, bbs] = project(y, DEEP); g.moveTo(X(side * HALF * as), Y(a)); g.lineTo(X(side * HALF * bbs), Y(b)); }
                g.moveTo(X(side * HALF * bs), Y(by)); g.lineTo(X(side * HALF * ds), Y(dy)); g.stroke();
            }
        }
        // Semua yang ada di belakang isi peti: tutup, rongga, cahaya, isi. sunk = seberapa dalam isinya masih terbenam (satuan)
        function back(g, { angle, lit = 0, sunk = 0, h = 0, sway = 0 }) {
            const w = g.canvas.width, hh = g.canvas.height;
            g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, hh);
            if (angle > 0) {                                                 // rongga peti
                const lip = () => { g.beginPath(); g.moveTo(X(-HALF * fs), Y(fy)); g.lineTo(X(-HALF * bs), Y(by)); g.lineTo(X(HALF * bs), Y(by)); g.lineTo(X(HALF * fs), Y(fy)); };
                lip(); g.fillStyle = '#2a120a'; g.fill();
                if (hollow) { g.save(); g.clip(); drawInside(g); g.restore(); lip(); g.lineJoin = 'round'; g.strokeStyle = '#211d20'; g.lineWidth = 5 * U; g.stroke(); g.strokeStyle = '#6d6867'; g.lineWidth = 3 * U; g.stroke(); }
            }
            drawLid(g, angle);
            if (lit > 0 && angle > 0.9) {
                const glow = g.createRadialGradient(X(0), Y(by), 0, X(0), Y(by), 62 * U);    // cahaya hangat dari dalam
                glow.addColorStop(0, `rgba(255,206,110,${0.85 * lit})`); glow.addColorStop(0.5, `rgba(236,140,50,${0.4 * lit})`); glow.addColorStop(1, 'rgba(236,140,50,0)');
                g.globalCompositeOperation = 'source-atop'; g.fillStyle = glow; g.fillRect(0, 0, w, hh); g.globalCompositeOperation = 'source-over';
                g.save(); g.beginPath(); g.rect(0, 0, w, Y(fy - 28)); g.clip();
                g.setTransform(U, 0, 0, U, X(0), Y(lerp(fy, by, 0.45)) + sunk * U);
                drawLoot(g, h, sway); g.restore();
            }
        }
        // Dinding depan dan kuncinya; menutupi isi yang masih di dalam
        function front(g) {
            g.setTransform(1, 0, 0, 1, 0, 0);
            face(g, wall, 0, 1, [fy, HALF * fs], [gy, HALF * gs * 0.94], f => 0.02 + 0.3 * f * f);
            g.strokeStyle = 'rgba(33,18,8,.9)'; g.lineWidth = 1.1 * U; g.lineJoin = 'round';
            g.beginPath(); g.moveTo(X(-HALF * fs), Y(fy)); g.lineTo(X(HALF * fs), Y(fy)); g.lineTo(X(HALF * gs * 0.94), Y(gy)); g.lineTo(X(-HALF * gs * 0.94), Y(gy)); g.closePath(); g.stroke();
            if (hollow) {                                                    // bibir depan paling dekat ke kita, jadi paling tebal
                const w = HALF * fs + 2.5, bar = (color, grow, y = 0, h = 7) => { g.fillStyle = color; g.beginPath(); g.roundRect(X(-w - grow), Y(fy + 2.5 - y + grow), (w + grow) * 2 * U, (h + grow * 2) * U, 1.2 * U); g.fill(); };
                bar('#211d20', 0); bar('#6d6867', -1); bar('rgba(214,204,188,.55)', -1, 0, 2.8); bar('rgba(20,16,18,.35)', -1, 3.6, 3.4);
            }
            g.setTransform(U, 0, 0, U, X(0), Y(fy - (hollow ? 42 : 39.3))); drawLock(g);   // selalu sedikit di bawah bibir peti
        }
        return { back, front, rim: fy };
    }

    function mapButton(button) {
        const LEFT = 100, UP = 230, VW = 200, VH = 255, U = 1.25 * Math.min(2, window.devicePixelRatio || 1);
        const { back, front } = forge(U, LEFT, UP), whole = mk(VW * U, VH * U);
        const canvas = button.querySelector('canvas'), g = canvas.getContext('2d');
        canvas.width = whole.width; canvas.height = whole.height;
        const still = matchMedia('(prefers-reduced-motion: reduce)').matches, DONE = OPEN + 1.8;
        let t = still ? DONE : 0, h = 0, v = 0, goal = 0, raf = 0, last = 0;

        function draw() {
            let z = 0, a = 0;                                            // tinggi di atas peta dan kemiringan, seperti gulungan
            if (t < FALL) { const f = t / FALL; z = 1 - f * f; a = lerp(9, 2, f); }
            else if (t < FALL + HOP) { const f = (t - FALL) / HOP; z = 0.09 * 4 * f * (1 - f); a = lerp(2, 0, f); }
            const hit = Math.max(0, t - FALL), squash = hit ? 0.07 * Math.exp(-hit * 11) * Math.cos(hit * 26) : 0;
            const swing = spring(t - OPEN, 9, 0.42), w = whole.getContext('2d');
            back(w, { angle: Math.max(0, swing * (WIDE + 5 * h) * Math.PI / 180), lit: clamp(swing) * (0.62 + 0.38 * h), sunk: (1 - spring(t - OPEN - 0.14, 9, 0.6)) * 62, h, sway: v * 0.12 });
            front(w);
            g.setTransform(U, 0, 0, U, LEFT * U, UP * U); g.clearRect(-LEFT, -UP, VW, VH);
            if (t <= 0) return;
            g.save(); g.translate(3 + 14 * z, 0); g.scale(1, 0.17);      // bayangan di tanah
            const r = lerp(60, 74, z), sh = g.createRadialGradient(0, 0, r * 0.45, 0, 0, r);
            sh.addColorStop(0, `rgba(20,10,2,${lerp(0.7, 0.12, z)})`); sh.addColorStop(1, 'rgba(20,10,2,0)');
            g.fillStyle = sh; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.restore();
            g.save(); g.globalAlpha = clamp(t / 0.12);
            g.translate(0, -100 * z); g.rotate(a * Math.PI / 180); g.scale((1 + squash) * (1 + 0.45 * z), (1 - squash) * (1 + 0.45 * z));
            g.shadowColor = 'rgba(20,10,2,.45)'; g.shadowBlur = U * (4 + 8 * z); g.shadowOffsetX = U * (2 + 12 * z); g.shadowOffsetY = U * (2 + 12 * z);
            g.drawImage(whole, -LEFT, -UP, VW, VH); g.restore();
            for (const side of [-1, 1]) dust(g, side * 44, 0, t - FALL, 4, side + 3);
        }
        function tick(now) {
            const dt = Math.min(0.04, (now - last) / 1000); last = now;
            t = Math.min(DONE, t + dt);
            v += ((goal - h) * 170 - v * 15) * dt; h += v * dt;          // pegas: bisa dibalik di tengah jalan
            const rest = t >= DONE && Math.abs(goal - h) < 0.002 && Math.abs(v) < 0.02;
            if (rest) { h = goal; v = 0; }
            draw();
            raf = rest ? 0 : requestAnimationFrame(tick);
        }
        function wake() {
            if (still) { h = goal; draw(); return; }
            if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
        }
        const aim = () => { goal = +button.matches(':hover, :focus-visible'); wake(); };
        for (const type of ['pointerenter', 'pointerleave', 'focus', 'blur']) button.addEventListener(type, aim);
        document.fonts.load('bold 19px Macondo').then(wake, () => {});   // tulisan CV digambar ulang setelah hurufnya siap
        wake();
    }
    return Object.assign(mapButton, { forge, WIDE: WIDE * Math.PI / 180 });
})();
