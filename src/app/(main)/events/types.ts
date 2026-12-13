/** What the Events page sends to the browser for each card (everything is already worked out). */
export type CardItem = {
  id: string;
  title: string;
  imageUrl?: string;
  // Shown instead of a flyer when the program has none.
  placeholder?: { top: string; main: string; word?: boolean };
  timeLine: string; // the date and time (or "Every Sunday · 9:00 AM EST" for a repeating program)
  nextLine?: string; // repeating programs: "Next: Sunday, November 15"
  formatLabel: string;
  state: "live" | "soon" | "later";
  theme?: string;
  description?: string;
  place?: { name?: string; address?: string; mapUrl?: string };
  online?: { live: boolean; platforms: { key: string; name: string; url?: string }[] };
  calendarUrl: string;
};

export type CardGroup = { title: string; items: CardItem[] };
