export type Post = {
	id: string;
	title: string;
	summary: string;
	date: Date;
	pillar: string;
	phase: string;
	tags: string[];
	cover?: string;
	/** Set for posts that come from Notion. */
	notionId?: string;
};

export type Task = {
	title: string;
	/** yyyy-mm-dd */
	date?: string;
	/** Lower case: to do, in progress, done, meeting or milestone. */
	status: string;
	priority: string;
	criteria: string[];
	olr: string[];
};

export type Session = { title: string; date: string; hours: number; activity: string; notes: string };

/** The weekly checklist from the Passion Project page. `week` is the number in its heading ("WEEK 01"). */
export type CheckItem = { text: string; done: boolean; items: CheckItem[] };
export type Checklist = { title: string; week: number; items: CheckItem[] };
