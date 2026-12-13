$(document).ready(function() {
	const difficulties = [
		{ 'Novice': { exp: 200, color: 'text-green-500' } }, 
		{ 'Easy': { exp: 400, color: 'text-blue-500' } }, 
		{ 'Medium': { exp: 600, color: 'text-yellow-500' } }, 
		{ 'Hard': { exp: 800, color: 'text-red-500' } }, 
		{ 'Expert': { exp: 1000, color: 'text-purple-500' } }
	];

	const quests = [
		{
			title: 'Ruteng',
			detail: 'My Final Project is to create a website as a graduation requirement for the "Basic JavaScript Programming" class at Dicoding. I have chosen a topic about my hometown.',
			missions: [
				'Creating a website by applying semantic concepts.',
				'Displaying personal identity using float in the aside section.'
			],
			exp: 100,
			lastSaved: 2022,
			url: 'https://kenjirl.github.io/halaman-profil-Ruteng/',
			tech: ['HTML, CSS, JavaScript']
		},
		{
			title: 'Bookshelf App',
			detail: 'A Data Management Application Using DOM and Web Storage as a graduation requirement for the "Beginner Front-End Web Development" class at Dicoding. This application is designed to record books that are currently being read or will be read.',
			missions: [
				'Add new books',
				'Have two bookshelves (unfinished and finished books)',
				'Move books between shelves',
				'Delete books'
			],
			exp: 300,
			lastSaved: 2022,
			url: 'https://kenjirl.github.io/bookshelf-app/',
			tech: ['HTML, CSS, JavaScript']
		},
		{
			title: 'The Movie DB',
			detail: 'A Web Application utilizing ES6, Custom Elements, NPM, Module Bundler, and AJAX as a graduation requirement for the "Fundamental Front-End Web Development" class at Dicoding. This application aims to display a list of movies registered in The Movie DB API.',
			missions: [
				'Implement ES6 standards',
				'Use at least one custom element',
				'Utilize Webpack',
				'Fetch data using AJAX'
			],
			exp: 700,
			lastSaved: 2022,
			url: 'https://kenjirl.github.io/the-movie-db/',
			tech: ['HTML, CSS, JavaScript, AJAX, NodeJS, API']
		},
		{
			title: 'Personal Note',
			detail: 'Building an SPA with API, Context, and Hooks as a graduation requirement for the "Fundamental Web Application Development with React" class at Dicoding. This application allows users to store notes, where there are active and archived notes, and each user can only access their own notes (using authentication).',
			missions: [
				'Display, add, and delete notes',
				'Use a Restful API as a data source',
				'Implement user registration and authentication',
				'Allow users to switch themes'
			],
			exp: 800,
			lastSaved: 2022,
			url: 'https://kenjirl.github.io/personal-note-2/',
			tech: ['HTML, CSS, JavaScript, ReactJS, API']
		},
		{
			title: 'Better Me',
			detail: 'SIB Cycle 3 Capstone Project as a graduation requirement for SIB at Dicoding. This application utilizes the Spoonacular API to display food recipes based on calorie needs or user searches.',
			missions: [
				'Display a list & details of food recipes',
				'Include a search filter feature',
				'Allow users to save recipes on their devices'
			],
			exp: 1000,
			lastSaved: 2022,
			url: 'https://better-me-242.netlify.app',
			tech: ['HTML, CSS, JavaScript, ReactJS, API']
		},
		{
			title: 'Timer App',
			detail: 'As the name suggests, this application is a countdown timer that runs based on the user\'s input.',
			missions: [
				'Add timer duration',
				'Perform countdown'
			],
			exp: 200,
			lastSaved: 2022,
			url: 'https://2001kevin.github.io',
			tech: ['HTML, CSS, JavaScript']
		},
		{
			title: 'Digital Wedding Invitation',
			detail: 'This project was the first paid job I received. It was created to generate digital wedding invitations that can be shared with guests. Guest management can be handled from the admin side.',
			missions: [
				'Design wedding invitations',
				'Develop a back-end system for managing guest invitations'
			],
			exp: 1000,
			lastSaved: 2023,
			url: 'https://github.com/Kenjirl/wedding-invitation-app-backend',
			tech: ['HTML, CSS, JavaScript, PHP, MySQL, Laravel']
		},
		{
			title: 'Profil Negari',
			detail: 'This is actually part of a bigger project, but I just wanna show off how I made the navbar because I find it sooo interesting.',
			missions: [
				'Display a few profile of Negari'
			],
			exp: 200,
			lastSaved: 2024,
			url: 'https://kenjirl.github.io/profil-negari/',
			tech: ['HTML, CSS, TailwindCSS, JavaScript']
		},
		{
			title: 'Random Rates',
			detail: 'A personal rating system. I created this to keep track of my ratings for products I have tried.',
			missions: [
				'Display ratings for reviewed products'
			],
			exp: 500,
			lastSaved: 2024,
			url: 'https://kenjirl.github.io/random-rate/',
			tech: ['HTML, CSS, TailwindCSS, JavaScript, ReactJS']
		},
		{
			title: 'Endless Tic-Tac-Toe',
			detail: 'An endless Tic-Tac-Toe game! Keep playing until a winner is determined.',
			missions: [
				'Classic Tic-Tac-Toe gameplay',
				'Endless mode (until a winner is found)',
				'Keyboard input support'
			],
			exp: 200,
			lastSaved: 2024,
			url: 'https://kenjirl.github.io/endless-tic-tac-toe/',
			tech: ['HTML, CSS, TailwindCSS, Javascript']
		},
		{
			title: 'Wedding Marketplace',
			detail: 'As the name suggests, this application is a specialized marketplace for wedding-related needs. Users can take on the role of either a couple planning their wedding or a service provider offering wedding-related services.',
			missions: [
				'Search for and book the most suitable wedding service providers.',
				'Make payments directly within the app and leave reviews.',
				'Create digital wedding invitations with a variety of available templates.'
			],
			exp: 1000,
			lastSaved: 2024,
			url: 'https://github.com/Kenjirl/wedding-marketplace/',
			tech: ['HTML, CSS, TailwindCSS, JavaScript, PHP, MySQL, Laravel, Midtrans Payment Gateway']
		},
		{
			title: 'GreenTech Solution Group Company Profile',
			detail: 'This is a Company Profile for GreenTech Solution as my Nusacodes Bootcamp 1st Assignment.',
			missions: [
				'Make a Company Profile.',
				'Need to have Homepage, About Us, Services, and Contact Us.'
			],
			exp: 100,
			lastSaved: 2025,
			url: 'https://kenjirl.github.io/greentech-solution-company-profile/index.html',
			tech: ['HTML, CSS, TailwindCSS, JavaScript']
		},
		{
			title: 'Point of Sales',
			detail: 'This is a simple POS application for managing product stock and transactions efficiently. It streamlines sales processes, tracks inventory, and ensures seamless payment integration.',
			missions: [
				'Manage new Roles and new User.',
				'CRUD for data around retail like suppliers, customers, categories, etc.',
				'Payment system for sales using payment gateways.',
				'Export transaction and opname report data.'
			],
			exp: 700,
			lastSaved: 2025,
			url: 'https://github.com/Kenjirl/kodemastery-pos/',
			tech: ['HTML, CSS, TailwindCSS, JavaScript, PHP, MySQL, Inertia.js, ReactJS, Laravel, Midtrans Payment Gateway']
		},
		{
			title: 'Warm Log Residence',
			detail: 'Just a fun website that promotes houses on snowy place.',
			missions: [
				'Have Four Horsemen page for company page (landing page, about us, services, & contact).',
				'A few list of houses to sell.',
				'Have a blog for each house type.',
			],
			exp: 150,
			lastSaved: 2025,
			url: 'https://kenjirl.github.io/warm-log-residence/',
			tech: ['HTML, CSS, TailwindCSS, JavaScript']
		},
		{
			title: 'Shipment App',
			detail: "My first ever web based app using Java. It's a simple app to manage product shipment to customers.",
			missions: [
				'Using 4 Models, Merchant, Product, Shipment, and Customer',
				'Simple CRUD', 
				'Planning to add some auth', 
				"That's all :D", 
			],
			exp: 500,
			lastSaved: 2025,
			url: 'https://github.com/Kenjirl/shipment-app/',
			tech: ['HTML, CSS, TailwindCSS, Java, Spring Boot']
		},
		{
			title: 'Cloneflix',
			detail: "Clone of Netflix (Not quite but yeah). Only for film review and recommendation, not a streaming platform.",
			missions: [
				'Using TMDB API',
				'Had simple search and detail page',
			],
			exp: 300,
			lastSaved: 2025,
			url: 'https://kenjirl.github.io/cloneflix/',
			tech: ['HTML, CSS, TailwindCSS, JavaScript']
		},
		{
			title: 'Rapid Serial Visual Presentation',
			detail: "Rapid Serial Visual Presentation (RSVP) is a speed reading technique that presents words in rapid succession at a fixed focal point. This project is a web-based RSVP application that allows users to read text quickly by displaying one word at a time in a controlled manner.",
			missions: [
				'Different pause between words based on punctuation',
				'Settings for comfortable reading, with speed, pause, and resume control, and reading progress',
				'Several font options',
				'Sample text for testing',
				'Option to read novel like story, where the dialog can be colored differently',
				'OCR from upload image',
			],
			exp: 500,
			lastSaved: 2026,
			url: 'https://kenjirl.github.io/rapid-serial-visual-presentation/',
			tech: ['HTML, CSS, TailwindCSS, JavaScript', 'Tesseract.js']
		},
		{
			title: 'Portfolio during Academy',
			detail: "A portfolio site for the apps I built as a learner at Apple Developer Academy in 2026. I made a separate portfolio for this because it's mostly ios apps. ",
			missions: [
				'Work individually and with team to complete Challenges',
				'Each Challenge has different requirements, objectives, and constraints',
			],
			exp: 1000,
			lastSaved: 2026,
			url: 'https://kenjirl.github.io/apple-academy/',
			tech: ['Astro, TailwindCSS, TypeScript']
		},
		{
			title: 'Endless Tic-Tac-Toe Multiplayer',
			detail: 'The same Endless Tic-Tac-Toe game, but its online now.',
			missions: [
				'Classic Tic-Tac-Toe gameplay',
				'Endless mode (until a winner is found)',
				'Online multiplayer with room codes',
				'Keyboard input support'
			],
			exp: 800,
			lastSaved: 2026,
			url: 'https://endless-tic-tac-toe-multiplayer.kencong.workers.dev/',
			tech: ['HTML, CSS, TailwindCSS, TypeScript, Vite, Cloudflare Workers, Durable Objects, WebSocket']
		},
		{
			title: 'Family Tree',
			detail: 'An in-browser family tree builder. We can create, view, and manage our family tree as an interactive graph.',
			missions: [
				'Add people and relations (parents, spouses, siblings), other relatives are calculated automatically',
				'Click someone to highlight their side of the family',
				'Export and re-import as Excel, CSV, JSON, or PNG',
				'No server, no account, and our data never leaves the browser'
			],
			exp: 600,
			lastSaved: 2026,
			url: 'https://kenjirl.github.io/family-tree/',
			tech: ['HTML, CSS, TailwindCSS, TypeScript, Vite, Cytoscape.js, SheetJS']
		},
		{
			title: 'SIKEP - Village Population Registry',
			detail: 'I made this just to explore on how to create a web that can export data with a certain document format. Although I might went a little overboard with the features. Overall it turns out to be a very good project.',
			missions: [
				'Data table with complete search, filter, and sort residents',
				'Export document with certain civilian data',
				'Add more .docx templates by upload',
			],
			exp: 600,
			lastSaved: 2026,
			url: 'https://population-registration-with-docs.vercel.app',
			tech: ['Next.js, React, TypeScript, TailwindCSS', 'Vercel, Supabase', 'Docxtemplater']
		},
		{
			title: 'Ruteng',
			detail: 'I stumbled upon some post on Instagram about Songke motif, that is when the idea hits me. I want to make a profile website with that pattern as a theme. So I just remake the Ruteng Profile site I have made long ago, when I only start to learn web dev.',
			missions: [
				'Profile site with Songke motif as a theme',
				'Songke patterns, caci, coffee, and all sorts of content',
			],
			exp: 500,
			lastSaved: 2026,
			url: 'https://kenjirl.github.io/profil-ruteng/',
			tech: ['HTML, CSS, JavaScript']
		},
		{
			title: 'Cetak Massal - Bulk Document Generator',
			detail: 'I feel like wanna build this after SIKEP. I want a more flex document generator from a template. ',
			missions: [
				'Upload any .docx template and detect its tags automatically',
				'Import a spreadsheet and match columns to tags',
				'Preview the first pages before generating',
				'Download one document, a ZIP of hundreds, or print them all'
			],
			exp: 600,
			lastSaved: 2026,
			url: 'https://cetak-massal.vercel.app',
			tech: ['Next.js, React, TypeScript, TailwindCSS', 'Vercel', 'Docxtemplater, SheetJS']
		},
	];

	quests.reverse().forEach(function(quest, index) {
		let questDifficulty = '';
		let questColor = '';

		for (let i = 0; i < difficulties.length; i++) {
			let difficulty = Object.keys(difficulties[i])[0];
			let expRequirement = difficulties[i][difficulty].exp;
			if (quest.exp <= expRequirement) {
				questDifficulty = difficulty;
				questColor = difficulties[i][difficulty].color;
				break;
			}
		}

		$('#questButtonsContainer').append(`
			<div>
				<button class="relative w-full flex items-center justify-center gap-2 mx-auto rounded bg-cst-cream border-2 border-cst-black text-cst-black shadow-up-cream outline-hidden brightness-75
					hover:brightness-100 focus:brightness-100
					active:shadow-down-cream active:translate-y-2 
					transition-all group quest-button"
					type="button" id="questButton-${index}">
						<img class="w-[100px] aspect-video rounded-l-sm"
							src="../img/portfolio/${quests.length-index}.jpg" alt="Image Button ${index}">
						<div class="w-full">
							<p class="text-start">${quest.title}</p>
						</div>
						<div>
							<span class="${questColor}">${questDifficulty}</span>
						</div>
						<div class="w-[75px] play-btn">
							<i class="fa-solid fa-circle-play"></i>
						</div>
				</button>
			</div>
		`);
	});

	function toggleQuestContainerStatus(status) {
		if (status === 'open') {
			$('#questListContainer')
				.removeClass(['-right-full'])
				.addClass(['right-0']);
		} else {
			$('#questListContainer')
				.removeClass(['right-0'])
				.addClass(['-right-full']);
		}
	};

	$('#closeQuestButtonsContainer').click(function () { 
		toggleQuestContainerStatus('close');
	});

	$('#openQuestButtonsContainer').click(function () { 
		toggleQuestContainerStatus('open')
	});

	const questImage = document.getElementById('questImage');
	const questImagePlaceholder = document.getElementById('questImagePlaceholder');

	function revealQuestImage() {
		if (questImage.naturalWidth > 0) questImage.classList.add('opacity-100');
	}
	questImage.addEventListener('load', revealQuestImage);

	function showQuestImage(num, title) {
		const src = `./img/portfolio/${num}.jpg`;
		questImagePlaceholder.style.backgroundImage = `url('./img/portfolio/small/${num}.jpg')`;
		questImage.classList.remove('opacity-100');
		questImage.alt = `Screenshot of ${title}`;
		questImage.src = src;
		if (questImage.complete) revealQuestImage();
	}

	$('.quest-button').click(function () {
		let id = parseInt($(this).attr('id').replace('questButton-', ''));
		let quest = quests[id];

		$('.quest-button')
			.removeClass('translate-y-2 bg-cst-black text-cst-cream border-cst-cream shadow-down-cream brightness-100')
            .addClass('bg-cst-cream text-cst-black border-cst-black shadow-up-cream brightness-75');

		$(this)
			.addClass('translate-y-2 bg-cst-black text-cst-cream border-cst-cream shadow-down-cream brightness-100')
			.removeClass('bg-cst-cream text-cst-black border-cst-black shadow-up-cream brightness-75');

		showQuestImage(quests.length - id, quest.title);
		$('#questTitle').text(quest.title);
		$('#questStory').text(quest.detail);
		$('#questNumber').text(`#${id+1}`);

		let questDifficulty = '';
		let questColor = '';

		for (let i = 0; i < difficulties.length; i++) {
			let difficulty = Object.keys(difficulties[i])[0];
			let expRequirement = difficulties[i][difficulty].exp;
			if (quest.exp <= expRequirement) {
				questDifficulty = difficulty;
				questColor = difficulties[i][difficulty].color;
				break;
			}
		}

		$('#questDifficulty').text(questDifficulty).removeClass().addClass(questColor);

		$('#questExp').text(quest.exp);
		$('#questLastSaved').text(quest.lastSaved);
		$('#questUrl').attr('href', quest.url);

		let missionList = '';
		quest.missions.forEach(function(mission) {
			missionList += '<li>' + mission + '</li>';
		});
		$('#questMission').html(missionList);

		let techList = '';
		quest.tech.forEach(function(tech) {
			techList += '<li>' + tech + '</li>';
		});
		$('#questTechnology').html(techList);

		toggleQuestContainerStatus('close');

		let idPrev = id-1;
		let idNext = id+1;
		if (idPrev < 0) {
			idPrev = quests.length-1;
		}
		if (idNext >= quests.length) {
			idNext = 0;
		}
		$('#questPrevButton').data('id', idPrev);
		$('#questNextButton').data('id', idNext);
	});

	$('#questPrevButton').data('id', quests.length-1);

	$('#questPrevButton').click(function () {
		let id = parseInt($(this).data('id'));
		$('#questButton-' + id).click();
	});

	$('#questNextButton').click(function () {
		let id = parseInt($(this).data('id'));
		$('#questButton-' + id).click();
	});

	$('#questButton-0').trigger('click');
});
