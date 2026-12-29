// A small in-memory cache for Notion responses. Every page of a build uses the same answer, so they always agree.
// While developing it lasts ten seconds, so a change in Notion shows after a reload.

const TTL = import.meta.env.PROD ? Infinity : 10_000;

type Slot = { value?: unknown; at: number; pending?: Promise<unknown> };
const slots = new Map<string, Slot>();

export function cached<T>(key: string, load: () => Promise<T>): Promise<T> {
	const slot = slots.get(key) ?? { at: 0 };
	slots.set(key, slot);

	if (slot.value !== undefined && Date.now() - slot.at < TTL) return Promise.resolve(slot.value as T);
	if (slot.pending) return slot.pending as Promise<T>;

	slot.pending = load()
		.then((value) => {
			slot.value = value;
			slot.at = Date.now();
			return value;
		})
		.catch((error) => {
			if (slot.value === undefined) throw error;
			console.error(`Notion request failed, serving the last good copy of "${key}".`, error);
			return slot.value as T;
		})
		.finally(() => {
			slot.pending = undefined;
		});
	return slot.pending as Promise<T>;
}
