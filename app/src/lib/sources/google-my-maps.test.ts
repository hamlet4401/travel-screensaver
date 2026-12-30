import { expect, test } from 'vitest';
import { toPins } from './google-my-maps.ts';

test('reads each place once, by its own name and without the photos', () => {
	const kml = `
		<kml>
			<Document>
				<Folder>
					<Placemark>
						<name>Directions from Harbour to Lighthouse</name>
						<LineString><coordinates>1,2,0 3,4,0</coordinates></LineString>
					</Placemark>
					<Placemark>
						<name>8FVC+2V Harbour, Atlantis</name>
						<Point><coordinates>1,2,0</coordinates></Point>
					</Placemark>
					<Placemark>
						<name>Lighthouse</name>
						<Point><coordinates>3,4,0</coordinates></Point>
					</Placemark>
				</Folder>
				<Folder>
					<Placemark>
						<name>Cafe</name>
						<description><![CDATA[<img src="photo" /><br><br>]]></description>
						<Point><coordinates>5,6,0</coordinates></Point>
					</Placemark>
					<Placemark>
						<name>Lighthouse</name>
						<Point><coordinates>3.001,4,0</coordinates></Point>
					</Placemark>
					<Placemark>
						<name>Cafe 2</name>
						<Point><coordinates>5,6.1,0</coordinates></Point>
					</Placemark>
					<Placemark>
						<name>Cafe</name>
						<Point><coordinates>3,4.1,0</coordinates></Point>
					</Placemark>
				</Folder>
				<Folder>
					<Placemark>
						<name>15 Harbour Street</name>
						<description><![CDATA[<img src="photo" /><br><br>]]></description>
						<Point><coordinates>7,8,0</coordinates></Point>
					</Placemark>
				</Folder>
				<Folder>
					<Placemark>
						<name>Museum</name>
						<description><![CDATA[<img src="photo" /><br><br>Closed on Monday]]></description>
						<Point><coordinates>9,10,0</coordinates></Point>
					</Placemark>
				</Folder>
			</Document>
		</kml>`;

	expect(toPins(kml)).toEqual([
		{ name: 'Harbour', position: [1, 2], onRoute: true },
		{ name: 'Lighthouse', position: [3, 4], onRoute: true },
		{ name: 'Cafe', position: [5, 6], onRoute: false },
		{ name: 'Cafe 2', position: [5, 6.1], onRoute: false },
		{ name: 'Cafe 3', position: [3, 4.1], onRoute: false },
		{ name: 'Museum', position: [9, 10], onRoute: false }
	]);
});
