/**
 * Saves a trip as a file:
 * node scripts/import.ts <album link> <map link> <Timeline.json> <data/trips/name.json>
 */
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { importTrip } from '#lib/trip/import.ts';

const [album, map, timeline, file] = process.argv.slice(2);
if (existsSync(file)) throw new Error(`${file} is already there, maybe with your corrections`);

const { trip, unseen } = await importTrip(album, map, await readFile(timeline, 'utf8'));
await mkdir(dirname(file), { recursive: true });
await writeFile(file, JSON.stringify(trip));

console.log(`${trip.name}: ${trip.steps.length} steps saved.`);
if (unseen.length > 0) console.log(`On the map but not in the Timeline: ${unseen.join(', ')}`);
