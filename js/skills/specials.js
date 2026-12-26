$(document).ready(function() {
    let specials = [
        {
            tag: "laravel",
            hex: "FF2D20",
            title: "Laravel",
            level: "8",
            description: "Frienemies on Web Dev Journey"
        },
        {
            tag: "tailwindcss",
            hex: "06B6D4",
            title: "Tailwind CSS",
            level: "9",
            description: "Easier way to Centering Divs"
        },
        {
            tag: "react",
            hex: "61DAFB",
            title: "React",
            level: "7",
            description: "React makes Dynamic"
        },
        {
            tag: "jquery",
            hex: "0769AD",
            title: "JQuery",
            level: "8",
            description: "Easier way to Manipulate DOM"
        },
        {
            tag: "spring",
            hex: "6DB33F",
            title: "Spring Boot",
            level: "7",
            description: "Hate to Love with Java"
        },
    ];

    $('#special').append(specials.map(skillRow));
});
