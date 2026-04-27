import * as Comlink from 'https://unpkg.com/comlink@4.4.1/dist/esm/comlink.mjs';

const worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });

// GC hammer. Requires Chrome launched with --js-flags="--expose-gc".
if (typeof globalThis.gc !== 'function') {
	console.error('gc() not available — relaunch Chrome with --js-flags="--expose-gc"');
} else {
	console.log('gc() is available, hammering every 100ms');
	setInterval(() => globalThis.gc(), 100);
}

// Memory pressure to provoke major GC cycles.
const garbage = [];
setInterval(() => {
	garbage.push(new Uint8Array(2_000_000));
	if (garbage.length > 20) garbage.length = 0;
}, 50);

async function callOnce(i) {
	// No long-lived ref to the proxy — both root proxy and the .slow sub-proxy
	// are transient and become GC-eligible the moment this async fn suspends.
	const result = await Comlink.wrap(worker).slow();
	console.log(`call ${i}: got ${result}`);
}

(async () => {
	for (let i = 0; i < 50; i++) {
		console.log(`call ${i}: starting...`);
		const t = setTimeout(() => console.error(`call ${i}: HANG — no reply after 10s`), 10000);
		await callOnce(i);
		clearTimeout(t);
	}
	console.log('all calls completed without hang');
})();
