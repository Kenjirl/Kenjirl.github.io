$(document).ready(function() {
    let basics = [
        {
            tag: "html5",
            hex: "E34F26",
            title: "HTML",
            level: "9",
            description: "Semantic is Enchantic"
        },
        {
            tag: "css",
            hex: "00A9FF",
            title: "CSS",
            level: "9",
            description: "Master of Centering Divs"
        },
        {
            tag: "javascript",
            hex: "F7DF1E",
            title: "JavaScript",
            level: "8",
            description: "Manipulation makes Animation"
        },
        {
            tag: "php",
            hex: "777BB4",
            title: "PHP",
            level: "6",
            description: "Proficient in Fundamentals"
        },
        {
            tag: "mysql",
            hex: "4479A1",
            title: "MySQL",
            level: "9",
            description: "DON'T DELETE * from tb_name;"
        },
    ];

    $('#basic').append(basics.map(skillRow));
});
