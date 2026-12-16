# M3: Momentous Montreal Meet-up 2027

**Website: https://mcgillmrl.github.io/montreal-robotics-2027/** (working draft)

Event website. Static, built with [Astro](https://astro.build). Needs Node 22.23.4 or newer.

```sh
npm install
npm run dev      # local site with live reload, http://localhost:4321
npm run build    # checks types and content, writes dist/
npm run preview  # serves dist/
```

## Editing content

Everything that changes often is in `src/content/`. The build fails with an error if a file is malformed.

| File | What it holds |
|---|---|
| `event.json` | Name, date, venue and map link, contact, registration link and deadline, which sections are visible |
| `program.json` | Days and their sessions. Each day is a collapsible block. Times are 24-hour `HH:MM`, `type` is `session` or `break` |
| `speakers.json` | Keynotes and presenters. `"name": null` shows "To be announced", `"keynote": true` puts the person in the dark keynote band, which fits any number of people |
| `sponsors.json` | Sponsors, shown in a moving row of logos. Empty list shows placeholder images |
| `related-events.json` | Other events, listed at the bottom of the page. Empty list hides the block |

Example keynote, with the photo saved as `public/speakers/jane-doe.webp`. Write names without titles such as "Dr.". Presenters use the same fields, without `keynote` and `position`; their photo is cropped to a circle.

```json
{
  "name": "Jane Doe",
  "keynote": true,
  "position": "Professor of Robotics",
  "affiliations": [
    { "name": "Example Lab", "url": "https://example.com/lab" },
    { "name": "Example University" }
  ],
  "url": "https://example.com",
  "photo": "jane-doe.webp"
}
```

Example talk inside a day in `program.json`. The day itself can have a `"date"`, such as `"Tuesday, May 4"`:

```json
{
  "start": "11:00",
  "end": "11:45",
  "title": "Research talk",
  "speaker": "Jane Doe (Example University)",
  "talk": "Title of the talk",
  "note": "joint with John Roe",
  "type": "session"
}
```

Example sponsor, with the logo saved as `public/sponsors/example.svg`:

```json
{ "name": "Example Robotics", "url": "https://example.com", "logo": "example.svg" }
```

Longer texts (About, Take part) are in the matching file in `src/components/`.

## Before going public

- Replace the Latin filler text in `src/content/`. The build refuses to go public while "lorem", "ipsum" or "example.com" remain there.
- Only list people, companies and logos that have agreed to appear.
- Set `"tentative": false` in `program.json` once the program is final.
- Set `"draft": false` in `event.json`. This removes the draft banner and lets search engines index the site.

## Publishing

Every push to `main` builds the site and publishes it to GitHub Pages (`.github/workflows/deploy.yml`). Pull requests are built but not published. To move the site elsewhere, change `SITE_URL` and `BASE_PATH` in that file.

## The relief

The grey relief stands in for missing photos and logos. `src/lib/mount-royal.ts` holds real elevation samples of Mount Royal from [Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md), and `src/lib/terrain.ts` draws the contour lines at build time. Keep the credit link in the footer while it is in use.

## Photos

| File in `src/assets/` | Source |
|---|---|
| `montreal-skyline.webp` | [Downtown Montreal skyline](https://commons.wikimedia.org/wiki/File:Downtown_Montreal_skyline_(Unsplash).jpg) by Andrew Welch, CC0, cropped to leave out company logos |
| `venue-large.webp` | [Downtown Montreal skyline over Old Montreal at sunset 01](https://commons.wikimedia.org/wiki/File:Downtown_Montreal_skyline_over_Old_Montreal_at_sunset_01.jpg) by Wilfredo Rodríguez, CC0 |
| `venue-small-1.webp` | [Aerial view of Olympic Stadium of Montreal](https://commons.wikimedia.org/wiki/File:Aerial_view_of_Olympic_Stadium_of_Montreal.jpg) by Wilfredo Rodríguez, CC0 |
| `venue-small-2.webp` | [Platform of Beaudry station](https://commons.wikimedia.org/wiki/File:Platform_of_Beaudry_station,_Montreal,_Sep_02_2022.jpg) by D. Benjamin Miller, CC0 |

Once the venue is set, replace the three `venue-` photos with pictures of the real place, and update their `alt` text and credits in `src/components/Venue.astro`. The credit for the top photo is in `src/components/Footer.astro`.
