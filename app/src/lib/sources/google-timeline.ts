/** Reads the Timeline of Google Maps, a file the phone exports itself. */
import { z } from 'zod';
import { localTime, Position, Time, Vehicle } from '#lib/trip/trip.ts';

const MINUTE = 60 * 1000;

/** You may be on your way before the first photo and after the last. */
const AROUND_PHOTOS = 2 * 24 * 60 * MINUTE;

const VEHICLES: Record<string, Vehicle> = {
	FLYING: 'plane',
	IN_BUS: 'bus',
	IN_PASSENGER_VEHICLE: 'car',
	IN_TAXI: 'car',
	IN_VEHICLE: 'car',
	IN_TRAIN: 'train',
	IN_TRAM: 'tram',
	IN_SUBWAY: 'metro',
	IN_FERRY: 'ferry',
	CYCLING: 'bike',
	MOTORCYCLING: 'motorbike'
};

/** Being at a place at a moment. */
const Sighting = z.object({ time: Time, position: Position });
export type Sighting = z.infer<typeof Sighting>;

export const Period = z.object({
	type: z.enum(['visit', 'walk', ...Vehicle.options]),
	path: z.array(Sighting).min(2)
});
export type Period = z.infer<typeof Period>;

const LatLng = z.string().transform((text): Position => {
	const [latitude, longitude] = text.split(',').map(parseFloat);
	return [longitude, latitude];
});
const Place = z.object({ latLng: LatLng });

const Timeline = z.object({
	semanticSegments: z.array(
		z.object({
			startTime: Time,
			startTimeTimezoneUtcOffsetMinutes: z.number().optional(),
			endTime: Time,
			endTimeTimezoneUtcOffsetMinutes: z.number().optional(),
			visit: z
				.object({
					hierarchyLevel: z.number().default(0),
					topCandidate: z.object({ placeLocation: Place })
				})
				.optional(),
			activity: z
				.object({ start: Place, end: Place, topCandidate: z.object({ type: z.string() }) })
				.optional(),
			timelinePath: z.array(z.object({ point: LatLng, time: Time })).default([])
		})
	)
});

/** Only what happened around the photos of an album, because a Timeline holds years. */
export function readTimeline(text: string, firstPhoto: string, lastPhoto: string): Period[] {
	const from = Date.parse(firstPhoto) - AROUND_PHOTOS;
	const until = Date.parse(lastPhoto) + AROUND_PHOTOS;
	const segments = Timeline.parse(JSON.parse(text)).semanticSegments.filter(
		({ startTime, endTime }) => Date.parse(endTime) > from && Date.parse(startTime) < until
	);
	const points = segments.flatMap(({ timelinePath }) => timelinePath);

	return segments.flatMap(({ visit, activity, ...segment }): Period[] => {
		const { startTimeTimezoneUtcOffsetMinutes: offset } = segment;
		const startTime = timeThere(segment.startTime, offset);
		const endTime = timeThere(segment.endTime, segment.endTimeTimezoneUtcOffsetMinutes);

		if (visit?.hierarchyLevel === 0) {
			const position = visit.topCandidate.placeLocation.latLng;
			return [
				{
					type: 'visit',
					path: [
						{ time: startTime, position },
						{ time: endTime, position }
					]
				}
			];
		}
		if (activity) {
			return [
				{
					type: VEHICLES[activity.topCandidate.type] ?? 'walk',
					path: [
						{ time: startTime, position: activity.start.latLng },
						...points
							.filter(({ time }) => isBetween(time, startTime, endTime))
							.map(({ time, point }) => ({ time: timeThere(time, offset), position: point })),
						{ time: endTime, position: activity.end.latLng }
					]
				}
			];
		}
		return [];
	});
}

/** Every time is written as the phone's own clock tells it once you are home again. */
function timeThere(time: string, offset?: number) {
	return offset === undefined ? time : localTime(Date.parse(time), offset * MINUTE);
}

function isBetween(time: string, from: string, until: string) {
	return Date.parse(time) > Date.parse(from) && Date.parse(time) < Date.parse(until);
}
