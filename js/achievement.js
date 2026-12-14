$(document).ready(function() {
    const achievements = [
        {
            issuer: 'Dicoding',
            logo: 'https://www.google.com/s2/favicons?domain=dicoding.com&sz=128',
            color: '#2d3e50',
            count: 11,
            unit: 'Courses',
            imgs: [11, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
            titles: [
                'Front End Web & React - Dicoding X Kampus Merdeka Batch 3',
                'Pengenalan ke Logika Pemrograman',
                'Memulai Dasar Pemrograman untuk Menjadi Pengembang Software',
                'Belajar Dasar Git dengan GitHub',
                'Dasar Pemrograman Web',
                'Membuat Front-End Web untuk Pemula',
                'Fundamental FE Web Development',
                'Membuat Aplikasi Web dengan React',
                'Fundamental Aplikasi Web dengan React',
                'Front-End Web Developer Expert',
                'Meniti Karier sebagai Software Developer',
            ],
        },
        {
            issuer: 'MySkill',
            logo: 'https://www.google.com/s2/favicons?domain=myskill.id&sz=128',
            color: '#1fb5c1',
            count: 5,
            unit: 'Courses',
            imgs: [13, 14, 15, 16, 17],
            titles: [
                'Front End - HTML',
                'Front End - CSS',
                'Website Development Fundamental',
                'Git and Github',
                'Troubleshooting & Debugging',
            ],
        },
        {
            // TODO: add certificate file to img/achievement/ and fill imgs/titles
            issuer: 'Apple Developer Academy',
            logo: 'https://cdn.simpleicons.org/apple/e3e1d4',
            wordmark: ['Developer', 'Academy'], // Academy mark = Apple glyph over this text
            color: '#86868b',
            count: 7,
            unit: 'Challenges',
            imgs: [],
            titles: [],
        },
    ];

    let achievementHtml = "";
    achievements.forEach((a) => {
        const group = `achievement-${a.issuer.toLowerCase().replace(/\W+/g, '-')}`;
        const label = `${a.issuer}: ${a.count} ${a.unit}`;
        // first certificate is the badge link; the rest are hidden but join its Fancybox gallery
        const [first, ...rest] = a.imgs.map((n, i) => ({ href: `img/achievement/${n}.jpg`, caption: `${a.issuer} - ${a.titles[i]}` }));
        const open = first
            ? `<a class="block outline-hidden" href="${first.href}" data-fancybox="${group}" data-caption="${first.caption}" aria-label="${label}, view certificates">`
            : `<div class="block outline-hidden" tabindex="0" aria-label="${label}">`;
        const close = first ? '</a>' : '</div>';
        const hidden = rest.map(r => `<a class="hidden" href="${r.href}" data-fancybox="${group}" data-caption="${r.caption}"></a>`).join('');

        achievementHtml += `
            <div class="w-40 flex flex-col items-center gap-3 text-center group" style="--c:${a.color}">
                ${open}
                <svg class="w-28 cursor-pointer overflow-visible transition-all
                    group-hover:-translate-y-2 group-focus-within:-translate-y-2
                    group-hover:drop-shadow-[0_0_10px_var(--c)] group-focus-within:drop-shadow-[0_0_10px_var(--c)]"
                    viewBox="0 0 100 120" aria-hidden="true">
                    <path class="fill-cst-black stroke-cst-cream transition-colors group-hover:[stroke:var(--c)] group-focus-within:[stroke:var(--c)]"
                        stroke-width="4" stroke-linejoin="round"
                        d="M50 4 L94 18 V58 C94 88 72 106 50 116 C28 106 6 88 6 58 V18 Z"/>
                    <path class="fill-none stroke-cst-cream/30" stroke-width="1.5"
                        d="M50 13 L85 24 V58 C85 83 67 98 50 106 C33 98 15 83 15 58 V24 Z"/>
                    <g class="grayscale opacity-60 transition-all group-hover:grayscale-0 group-hover:opacity-100 group-focus-within:grayscale-0 group-focus-within:opacity-100">
                        ${a.wordmark ? `
                        <image href="${a.logo}" x="37" y="24" width="26" height="26"/>
                        <text class="fill-cst-cream" x="50" y="64" text-anchor="middle" font-size="11"
                            font-family="-apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif">
                            ${a.wordmark.map((w, i) => `<tspan x="50" dy="${i ? '1.1em' : 0}">${w}</tspan>`).join('')}
                        </text>` : `
                        <image href="${a.logo}" x="28" y="30" width="44" height="44" clip-path="inset(0 round 10px)"/>`}
                    </g>
                </svg>
                ${close}
                ${hidden}
                <p class="min-h-[2.5em] flex items-end justify-center font-semibold leading-tight">${a.issuer}</p>
                <p class="-mt-2 text-sm uppercase tracking-widest opacity-70 transition-all group-hover:opacity-100 group-focus-within:opacity-100">
                    <span class="text-2xl font-bold">${a.count}</span> ${a.unit}</p>
            </div>
        `;
    });

    $("#achievementContainer").append(achievementHtml);

    Fancybox.bind('[data-fancybox^="achievement-"]', {});
});
