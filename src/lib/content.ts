// Loads the JSON in src/content and validates it. A mistake in those files
// (missing title, malformed time, bad URL) fails the build with a clear error.
import { z } from "astro/zod";
import eventJson from "../content/event.json";
import programJson from "../content/program.json";
import relatedJson from "../content/related-events.json";
import speakersJson from "../content/speakers.json";
import sponsorsJson from "../content/sponsors.json";

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use 24-hour HH:MM");
const webUrl = z.string().regex(/^https?:\/\//, "Use a full http(s) URL");

export const event = z
  .object({
    draft: z.boolean(),
    shortName: z.string().min(1),
    name: z.string().min(1),
    description: z.string().min(1),
    date: z.string().min(1),
    city: z.string().min(1),
    venue: z.string().min(1).nullable(),
    venueMapUrl: webUrl.nullable(),
    contactEmail: z.string().includes("@").nullable(),
    registrationUrl: webUrl.nullable(),
    registrationDeadline: z.string().min(1).nullable(),
    organizer: z.object({ name: z.string().min(1), url: webUrl, about: z.string().optional() }),
    sections: z.object({
      about: z.boolean(),
      program: z.boolean(),
      speakers: z.boolean(),
      participate: z.boolean(),
      venue: z.boolean(),
      sponsors: z.boolean(),
    }),
  })
  .parse(eventJson);

export const program = z
  .object({
    tentative: z.boolean(),
    days: z
      .array(
        z.object({
          label: z.string().min(1),
          /** "Tuesday, May 4". Left out until the date is set */
          date: z.string().min(1).optional(),
          sessions: z.array(
            z
              .object({
                start: time,
                end: time,
                title: z.string().min(1),
                detail: z.string().optional(),
                /** For talks: who speaks, the title of the talk, and co-authors */
                speaker: z.string().min(1).optional(),
                talk: z.string().min(1).optional(),
                note: z.string().min(1).optional(),
                type: z.enum(["session", "break"]),
              })
              // "HH:MM" strings sort in time order
              .refine((s) => s.end > s.start, "A session must end after it starts"),
          ),
        }),
      )
      .min(1),
  })
  .parse(programJson);

export const speakers = z
  .array(
    z.object({
      name: z.string().min(1).nullable(),
      /** Position, shown for keynotes: "Professor of Robotics" */
      position: z.string().optional(),
      affiliations: z.array(z.object({ name: z.string().min(1), url: webUrl.optional() })).default([]),
      /** Keynotes get the large dark feature above the presenters */
      keynote: z.boolean().default(false),
      url: webUrl.optional(),
      /** File name inside public/speakers/ */
      photo: z.string().optional(),
    }),
  )
  .parse(speakersJson);

export const sponsors = z
  .array(
    z.object({
      name: z.string().min(1),
      url: webUrl,
      /** File name inside public/sponsors/ */
      logo: z.string().min(1),
    }),
  )
  .parse(sponsorsJson);

export const relatedEvents = z
  .array(
    z.object({
      name: z.string().min(1),
      date: z.string().min(1),
      place: z.string().min(1),
      url: webUrl,
    }),
  )
  .parse(relatedJson);

// Filler text is fine in a draft, never on the public site.
const filler = /lorem|ipsum|example\.com/i;
if (!event.draft && filler.test(JSON.stringify([event, program, speakers, sponsors, relatedEvents]))) {
  throw new Error("src/content still has filler text. Replace it, or set \"draft\": true in event.json.");
}

const labels = {
  about: "About",
  speakers: "Speakers",
  program: "Program",
  participate: "Take part",
  venue: "Venue",
  sponsors: "Sponsors",
} as const;

type SectionId = keyof typeof labels;

export const navigation = (Object.keys(labels) as SectionId[])
  .filter((id) => event.sections[id])
  .map((id) => ({ id, label: labels[id] }));

/** Path to a file in public/, correct even when the site lives in a subfolder. */
export const asset = (path: string) => `${import.meta.env.BASE_URL.replace(/\/$/, "")}/${path}`;
