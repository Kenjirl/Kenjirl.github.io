$(document).ready(function() {
    let additionals = [
        {
            description: "Responsive is Impressive",
        },
        {
            description: "Imperfect, yet Perfectionist",
        },
        {
            description: "Minimalist is Elegist",
        },
        {
            description: "Model, View, & Controller Fan!",
        },
        {
            description: "Adaptive to new Techs",
        },
    ];

    $('#additional').append(additionals.map((skill, i) => `
        <li class="flex items-center gap-2.5 py-1.5 border-t border-dashed border-cst-black/40 leading-tight">
            <span class="w-6 text-center text-xl font-bold">0${i + 1}</span>
            <div class="flex-1 min-w-0">
                <p>Lv. --/--</p>
                <p class="text-sm">${skill.description}</p>
            </div>
        </li>`));
});
