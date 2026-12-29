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

// The words from "Eight years of pain: where it all began". `at` is the spot on the figure.
export const PAIN_POST = 'ce149f'; // the end of that post's link
export const PAIN = [
	{ where: 'My neck', words: 'A constricted, stiff pain, like I’ve slept in a bad position.', at: [160, 134] },
	{ where: 'My ribs', words: 'Often a stabbing pain. Sometimes so sensitive that I can’t handle anything touching them, not even fabric.', at: [124, 226] },
	{ where: 'My back', words: 'Stabbing, pressure, or pain that’s just present.', at: [188, 200] },
	{ where: 'My hand', words: 'A numb feeling.', at: [44, 352] },
	{ where: 'My hip', words: 'A stabbing pain.', at: [202, 318] },
	{ where: 'My upper leg', words: 'Stabbing or tingling.', at: [192, 402] },
];

// The journey from "My passion project, explained". `scene` is a drawing from src/components/Scene.astro.
export const JOURNEY = [
	{ title: 'A normal day with pain', scene: 'bed' },
	{ title: 'Preparing for an appointment', scene: 'diary' },
	{ title: 'The appointment itself', scene: 'appointment' },
	{ title: 'What happens after', scene: 'after' },
];
export const WEEK_SCENES = ['search', 'bodymap', 'journey', 'strategy'];

export const ABOUT = {
	who: 'When I’m not studying Devine, I’m a bit of a homebody: give me a good book, a candle, some music and something fresh out of the oven, and I’m happy. But only a few things get me out of my house, right now those are dancing, going to the gym and my boyfriend.',
	project:
		'How can people with chronic pain explain their pain so that it’s truly understood? In this project, I research the journey from daily life to the doctor’s appointment, find where understanding breaks down, and propose three improvements as a future experience strategist.',
	ikigai: 'Designing for people to feel heard, safe and at ease.',
	parts: [
		{ label: 'Love', text: 'making things feel right', icon: 'heart' },
		{ label: 'Good at', text: 'researching & planning', icon: 'leaf' },
		{ label: 'World needs', text: 'people who listen', icon: 'flower' },
		{ label: 'Paid for', text: 'experience strategist', icon: 'star' },
	],
};

export const OLRS: Record<string, string> = {
	'OLR01-I-1': 'De student synthetiseert inzichten omtrent een complexe uitdaging tot een overtuigend digitaal interactief concept',
	'OLR02-T-3': 'De student stelt eigen workflow en gemaakte keuzes kritisch in vraag.',
	'OLR02-I-1': 'De student verantwoordt procesmatige keuzes in relatie tot briefing, strategie en beoogd eindresultaat',
	'OLR03-I-2': 'De student hanteert een holistisch perspectief tijdens het ontwerpen van toepassingen en ervaringen.',
	'OLR05-I-3': 'De student creëert vanuit een inclusieve en empatische mindset in alle fases van een project',
	'OLR07-I-1': 'De student hanteert een persoonlijk ontwikkelingsplan voor toekomstige beroepsambities in een (inter)nationale context.',
	'OLR10-I-1': 'De student bewijst een veerkrachtige houding door uitdagingen om te zetten in groei.',
};

// The four post types in Notion, each with its own colour. A new type gets the colours of Process.
export const PILLARS: Record<string, string> = {
	Preparation: 'mint',
	Process: 'mustard',
	'Own pain diary': 'coral',
	'Milestone update': 'navy',
};
export const pillarColor = (pillar: string) => PILLARS[pillar] ?? 'mustard';
