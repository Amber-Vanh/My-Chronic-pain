// Which Notion properties the site reads. Names are matched case-insensitively; the first one that exists wins.
// Renamed something in Notion? Add the new name here. `npm run notion:inspect` shows what the site finds.

export const PROPERTIES = {
	blog: {
		title: ['Title', 'Name'],
		date: ['Publish date', 'Date'],
		summary: ['Summary', 'Description'],
		pillar: ['Pillar'],
		phase: ['Phase'],
		tags: ['Tags'],
		cover: ['Cover'],
		// Optional. As soon as this checkbox exists in Notion, only checked posts are shown.
		published: ['Published', 'On website'],
	},
	planning: {
		title: ['Task', 'Name'],
		date: ['Date', 'Due'],
		status: ['Status'],
		priority: ['Priority'],
		criteria: ['Success criteria'],
		olr: ['OLR'],
	},
	time: {
		title: ['Session', 'Name'],
		date: ['Date'],
		hours: ['Hours'],
		activity: ['Activity'],
		notes: ['Notes'],
	},
} as const;
