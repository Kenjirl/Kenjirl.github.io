async function loadComponents() {
    const slots = document.querySelectorAll('[data-component]');

    await Promise.all([...slots].map(async (slot) => {
        const url = slot.dataset.component;
        const res = await fetch(url);
        if (!res.ok) throw new Error(`Gagal memuat ${url} (${res.status})`);
        slot.outerHTML = await res.text();
    }));
}

// Ulang animasi "menggambar" jalur di dalam el (lihat .trail-reveal di input.css)
function drawTrail(el) {
    el.classList.remove('is-drawn');
    void el.getBoundingClientRect(); // paksa reflow supaya transisi mulai dari awal
    el.classList.add('is-drawn');
}

// Satu baris kemampuan di kartu profil; ikon berwarna saat kartunya diangkat
function skillRow({ tag, hex, title, level, description }) {
    const icon = (color, cls) => `<img class="w-6 h-6 ${cls}" width="24" height="24" alt="" src="https://cdn.simpleicons.org/${tag}/${color}">`;
    return `
        <li class="flex items-center gap-2.5 py-1.5 border-t border-dashed border-cst-black/40 leading-tight">
            ${icon('3b383e', 'group-[.is-active]/card:hidden')}${icon(hex, 'hidden group-[.is-active]/card:block')}
            <div class="flex-1 min-w-0">
                <p class="flex justify-between gap-2 font-bold"><span>${title}</span><span class="font-normal whitespace-nowrap">Lv. ${level}/10</span></p>
                <p class="text-sm">${description}</p>
            </div>
        </li>`;
}
