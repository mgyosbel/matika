/** A Parent PIN as kept on the device: a salted SHA-256 hash, never the digits. */
export type StoredPin = { salt: string; hash: string };

export const isValidPin = (pin: string) => /^\d{4}$/.test(pin);

const hex = (bytes: ArrayBuffer | Uint8Array) =>
	[...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');

async function hashPin(pin: string, salt: string): Promise<string> {
	return hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${salt}:${pin}`)));
}

export async function makePin(pin: string, salt = hex(crypto.getRandomValues(new Uint8Array(16)))): Promise<StoredPin> {
	return { salt, hash: await hashPin(pin, salt) };
}

export async function checkPin(pin: string, stored: StoredPin): Promise<boolean> {
	return (await hashPin(pin, stored.salt)) === stored.hash;
}
