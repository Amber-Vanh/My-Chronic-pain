// Texts that don't come from a database. The words are from the Passion Project page and posts in Notion.
export const SITE = {
	title: 'More than a number',
	description:
		'The blog of my passion project: how can people with chronic pain explain their pain so that it’s truly understood?',
	author: 'Amber Vanhooren',
	// Keeps the site out of Google. Everyone with the link can still read it. Set to true to be findable.
	searchable: false,
};

export const QUESTION =
	'How might we help people with chronic pain explain their pain so that it’s truly understood, from daily life to the doctor’s appointment?';

// The words from "Eight years of pain: where it all began". `art` is a picture in public/images/art.
export const PAIN_POST = 'ce149f'; // the end of that post's link
export const PAIN = [
	{ where: 'My ribs', words: 'Often a stabbing pain. Sometimes so sensitive that I can’t handle anything touching them, not even fabric.', art: 'ribs' },
	{ where: 'My neck', words: 'A constricted, stiff pain, like I’ve slept in a bad position.', art: 'neck' },
	{ where: 'My back', words: 'Stabbing, pressure, or pain that’s just present.', art: 'back' },
	{ where: 'My hand', words: 'A numb feeling.', art: 'hand' },
	{ where: 'My hip', words: 'A stabbing pain.', art: 'hip' },
	{ where: 'My upper leg', words: 'Stabbing or tingling.', art: 'leg' },
];

// The journey from "My passion project, explained".
export const JOURNEY = [
	{ title: 'A normal day with pain', art: 'night' },
	{ title: 'Preparing for an appointment', art: 'pages' },
	{ title: 'The appointment itself', art: 'listen' },
	{ title: 'What happens after', art: 'gap' },
];
/** The pictures of the four project weeks. */
export const WEEK_ART = ['notes', 'hand', 'layers', 'orbs'];

export const ABOUT = {
	who: 'When I’m not studying Devine, I’m a bit of a homebody: give me a good book, a candle, some music and something fresh out of the oven, and I’m happy. But only a few things get me out of my house, right now those are dancing, going to the gym and my boyfriend.',
	project:
		'How can people with chronic pain explain their pain so that it’s truly understood? In this project, I research the journey from daily life to the doctor’s appointment, find where understanding breaks down, and propose three improvements as a future experience strategist.',
	ikigai: 'Designing for people to feel heard, safe and at ease.',
	parts: [
		{ label: 'Love', text: 'making things feel right' },
		{ label: 'Good at', text: 'researching & planning' },
		{ label: 'World needs', text: 'people who listen' },
		{ label: 'Paid for', text: 'experience strategist' },
	],
};

export const OLRS: Record<string, string> = {
	'OLR01-I-1': 'De student synthetiseert inzichten omtrent een complexe uitdaging tot een overtuigend digitaal interactief concept',
	'OLR02-T-3': 'De student stelt eigen workflow en gemaakte keuzes kritisch in vraag.',
	'OLR02-I-1': 'De student verantwoordt procesmatige keuzes in relatie tot briefing, strategie en beoogd eindresultaat',
	'OLR03-I-2': 'De student hanteert een holistisch perspectief tijdens het ontwerpen van toepassingen en ervaringen.',
	'OLR05-I-3': 'De student creëert vanuit een inclusieve en empathische mindset in alle fases van een project',
	'OLR07-I-1': 'De student hanteert een persoonlijk ontwikkelingsplan voor toekomstige beroepsambities in een (inter)nationale context.',
	'OLR10-I-1': 'De student bewijst een veerkrachtige houding door uitdagingen om te zetten in groei.',
};

// The post types in Notion, in the order of the filters. A new type in Notion is added by itself.
export const PILLARS = ['Preparation', 'Process', 'Own pain diary', 'Milestone update'];
export const PHASES = ['Orientation', 'Week 1 · Explore', 'Week 2 · Collect', 'Week 3 · Analyse', 'Week 4 · Choose', 'Wrap-up'];
