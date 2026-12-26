/* Modal profil: peti selebar layar naik dari bawah, terbuka, lalu mengeluarkan setumpuk kartu yang menyebar seperti kipas.
   Menutup = urutan yang sama, terbalik. Tiap kartu ditarik pegas ke tempatnya; urutan animasi hanya mengganti tujuannya. */
$(document).ready(function () {
    const { clamp, sheet, AGED, T } = Paper;
    const modal = document.getElementById('profileModal'), $modal = $(modal);
    const [back, front] = ['back', 'front'].map(n => modal.querySelector('.loot-' + n));
    const els = [...modal.querySelectorAll('.loot-card')], N = els.length, MID = (N - 1) / 2;
    const cards = els.map(() => ({ x: 0, y: 0, r: 0, s: 1, vx: 0, vy: 0, vr: 0, vs: 0, out: false }));
    const still = matchMedia('(prefers-reduced-motion: reduce)');

    // detik. Buka: naik, tutup terangkat, kartu keluar, menyebar. Tutup: kebalikannya
    const RISE = 0.3, LID = 0.26, OUT = 0.44, FAN = 0.82, READY = 1.1;
    const SLAM = 0.42, SINK = 0.72, GONE = 1;
    const PITCH = 0.58, TOP = 112, BELOW = 0, SEEN = 21;                  // satuan peti: atas canvas, cadangan bawah, dinding depan yang terlihat
    const CARD = 270;                                                    // lebar rancangan kartu; ukuran di layar = CARD * L.k
    let L = null, chest, phase = 'closed', t = 0, active = 0, raf = 0, last = 0, pose = { y: 0, angle: 0 }, from = pose;

    function layout() {
        const vw = modal.clientWidth, vh = modal.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
        if (L && L.vw === vw && L.vh === vh) return;
        const deck = vw < 1100;                                          // terlalu sempit untuk enam kartu menyebar
        const u = Math.min(5.2, Math.max(2.6, vh / 185)), margin = Math.max(8, vw * 0.015);
        const HALF = (vw / 2 - margin) / u / 1.1;                        // 1.1: bibir depan lebih dekat ke kamera
        const top = 58, space = vh - 39 * u - top;
        const w = Math.min(space * 0.68, deck ? Math.min(420, vw * 0.8) : (vw - 70) / 4.3), h = Math.min(space, w * 1.6), k = w / CARD;
        L = { vw, vh, deck, u, w, h, k, cx: vw / 2, cy: top + space / 2 };

        const height = TOP + BELOW;
        chest = createChest.forge(u * dpr, vw / 2 / u, TOP, { HALF, pitch: PITCH, hollow: true });
        L.rim = vh - SEEN * u;
        for (const c of [back, front]) {
            c.width = vw * dpr; c.height = height * u * dpr;
            c.style.cssText = `left:0;top:${L.rim + (chest.rim - TOP) * u}px;width:${vw}px;height:${height * u}px`;
        }
        chest.front(front.getContext('2d'));
        els.forEach((el, i) => {
            el.style.width = CARD + 'px'; el.style.height = h / k + 'px';
            const c = el.querySelector('.loot-paper'), paper = sheet(CARD, dpr * k, i * 611, i * 611 + h / k, ...AGED, 0.55);
            c.width = paper.width; c.height = paper.height; c.getContext('2d').drawImage(paper, 0, 0);
        });
    }

    /* ---- tempat tujuan kartu ---- */
    const inside = () => ({ x: L.cx, y: L.rim + 6 * L.u + L.h * 0.25, r: 0, s: 0.5, z: 1 });
    const stacked = i => ({ x: L.cx + (i - MID) * 3, y: L.cy + (i - MID) * -2, r: (T[i + 9] - 0.5) * 9, s: 0.92, z: i });
    function slot(i) {
        if (L.deck) {                                                    // tumpukan: kartu aktif di depan, sisanya mengintip di belakang
            const d = (i - active + N + 2) % N - 2;
            return { x: L.cx + d * Math.min(L.w * 0.55, (L.vw - L.w) / 6.5), y: L.cy + Math.abs(d) * 5, r: d * 6, s: 1 - Math.abs(d) * 0.04, z: 10 - Math.abs(d) };
        }
        const o = i - MID, d = i - active, x = L.cx + o * L.w * 0.655;
        if (d === 0) return { x, y: L.cy - 6, r: 0, s: 1.05, z: 20 };
        return { x: x + (active < 0 ? 0 : Math.sign(d) * 22 / Math.abs(d)), y: L.cy + (o * o - 2.5) * 4, r: o * 2.4, s: 1, z: i };
    }
    function goal(i) {
        const c = cards[i];
        if (phase === 'opening') {
            if (t < OUT + (N - 1 - i) * 0.025) return null;
            if (!c.out) Object.assign(c, inside(), { vx: 0, vy: 0, vr: 0, vs: 0, out: true });
            return t < FAN ? { ...stacked(i), k: 260, c: 30 } : { ...slot(i), k: 170, c: 25 };
        }
        if (phase === 'closing') return t < 0.13 + i * 0.025 ? { ...stacked(i), k: 420, c: 34 } : { ...inside(), k: 520, c: 40 };
        return { ...slot(i), k: 200, c: 25 };
    }

    /* ---- satu langkah ---- */
    function moveChest() {
        const hidden = 64 * L.u;
        let y = 0, angle = createChest.WIDE;
        if (phase === 'opening') {
            y = hidden * (1 - clamp(t / RISE)) ** 2;
            angle *= 1 - (1 - clamp((t - LID) / 0.34)) ** 2;
        } else if (phase === 'closing') {
            const f = clamp((t - SLAM + 0.2) / 0.2), p = t - SLAM;
            angle = p < 0 ? from.angle * (1 - f * f) : Math.abs(Math.sin(p * 26)) * 0.1 * Math.exp(-12 * p);
            y = from.y * (1 - clamp(t / 0.2)) + (p > 0 ? Math.exp(-14 * p) * Math.sin(p * 34) * 2 * L.u : 0) + hidden * clamp((t - SINK) / (GONE - SINK)) ** 2;
        }
        if (angle !== pose.angle || !pose.drawn) chest.back(back.getContext('2d'), { angle });
        for (const c of [back, front]) c.style.transform = `translateY(${y}px)`;
        pose = { y, angle, drawn: true };
    }

    function moveCards(dt) {
        let busy = false;
        cards.forEach((c, i) => {
            const to = goal(i), el = els[i];
            if (!to) { el.style.visibility = 'hidden'; return; }
            if (dt === Infinity) Object.assign(c, { x: to.x, y: to.y, r: to.r, s: to.s, vx: 0, vy: 0, vr: 0, vs: 0, out: true });
            else for (let n = 0; n < 2; n++) for (const [p, v] of [['x', 'vx'], ['y', 'vy'], ['r', 'vr'], ['s', 'vs']]) {
                c[v] += ((to[p] - c[p]) * to.k - c[v] * to.c) * dt / 2; c[p] += c[v] * dt / 2;
            }
            if (Math.abs(to.x - c.x) + Math.abs(to.y - c.y) + Math.abs(to.r - c.r) + Math.abs(c.vx) + Math.abs(c.vy) > 0.4 || Math.abs(to.s - c.s) > 0.001) busy = true;
            const gone = phase === 'closing' && (!c.out || c.y - L.h * c.s / 2 > L.rim);   // sudah masuk peti
            el.style.visibility = gone ? 'hidden' : 'visible';
            el.style.zIndex = to.z;
            el.style.transform = `translate(${c.x - CARD / 2}px,${c.y - L.h / L.k / 2}px) rotate(${c.r}deg) scale(${c.s * L.k})`;
            el.classList.toggle('is-active', phase === 'open' && i === active);
        });
        return busy;
    }

    function step(dt) {
        t += dt;
        if (phase !== 'open') moveChest();
        if (phase === 'opening' && t >= READY) phase = 'open';
        const busy = moveCards(dt);
        if (phase === 'closing' && t >= GONE) { hide(); return false; }
        return busy || phase !== 'open';
    }
    function tick(now) {
        const dt = Math.min(0.034, (now - last) / 1000); last = now;
        raf = step(dt) ? requestAnimationFrame(tick) : 0;
        if (!raf) for (const el of els) el.style.willChange = '';         // tulisan kembali tajam setelah diam
    }
    function wake() {
        if (phase === 'closed') return;
        if (still.matches) { moveCards(Infinity); return; }
        if (raf) return;
        for (const el of els) el.style.willChange = 'transform';
        last = performance.now(); raf = requestAnimationFrame(tick);
    }

    /* ---- buka, tutup, pilih kartu ---- */
    function openProfile() {
        if (phase !== 'closed') return;
        layout();
        $modal.attr('aria-hidden', 'false');
        $('body').addClass('overflow-hidden');
        $('#profileClose').trigger('focus');
        t = 0; active = L.deck ? 0 : -1; pose = { y: 0, angle: 0 };
        for (const c of cards) c.out = false;
        phase = still.matches ? 'open' : 'opening';
        if (still.matches) moveChest();
        drawTrail(modal.querySelector('.loot-trail'));
        wake();
    }
    function hide() {
        phase = 'closed'; raf = 0;
        $modal.attr('aria-hidden', 'true');
        $('body').removeClass('overflow-hidden');
        document.getElementById('openProfile').focus({ preventScroll: true });
    }
    function closeProfile() {
        if (phase === 'closed' || phase === 'closing') return;
        if (still.matches) { hide(); return; }
        from = pose; phase = 'closing'; t = 0;
        wake();
    }
    function select(i) {
        if (phase !== 'open' || i === active) return;
        active = i;
        wake();
    }
    const turn = by => select(active < 0 ? (by > 0 ? 0 : N - 1) : (active + by + N) % N);

    $('#openProfile').on('click', openProfile);
    $('#profileClose').on('click', closeProfile);
    els.forEach((el, i) => {
        el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !L.deck) select(i); });
        el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !L.deck) select(-1); });
        el.addEventListener('focusin', () => select(i));
    });

    let grab = null, swiped = false;
    modal.addEventListener('dragstart', e => e.preventDefault());         // seret bawaan foto/tautan membatalkan geseran
    modal.addEventListener('pointerdown', e => { grab = e.clientX; swiped = false; });
    modal.addEventListener('pointerup', e => {
        if (grab === null || !L.deck) return;
        const dx = e.clientX - grab; grab = null;
        if (Math.abs(dx) > 40) { swiped = true; turn(dx < 0 ? 1 : -1); }
    });
    $modal.on('click', function (e) {
        if (swiped) { swiped = false; e.preventDefault(); return; }
        const card = e.target.closest('.loot-card');
        if (card) select(els.indexOf(card));
        else if (!e.target.closest('button')) closeProfile();
    });

    $(document).on('keydown', function (e) {
        if (phase === 'closed') return;
        if (e.key === 'Escape') closeProfile();
        if (e.key === 'ArrowLeft') turn(-1);
        if (e.key === 'ArrowRight') turn(1);
    });

    let wait;
    addEventListener('resize', () => {
        clearTimeout(wait);
        wait = setTimeout(() => {
            if (phase === 'closed') return;
            layout();
            if (L.deck && active < 0) active = 0;
            pose.drawn = false; moveChest();
            wake();
        }, 150);
    });
    setTimeout(layout, 5500);                                            // siapkan gambar setelah peta selesai beranimasi, supaya klik pertama tidak tersendat
});
