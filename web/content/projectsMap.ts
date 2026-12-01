/* The points on the home page's map (ProjectsMap): one per system the company built or looks after.
   Hovering a point on a computer, or tapping it on a phone, opens a card with the photo, the name,
   the place and the short text.

   PLACEHOLDERS: every point below is an example, spread over the country so the map can be seen
   working. Replace each one with a real system (or delete it) before launch:
     name   the system's name as it should appear on the card
     place  the town or area, shown under the name
     lon, lat  its position (decimal degrees, e.g. from Google Maps: right-click > the numbers)
     text   one or two short sentences
     photo  a photo in /public/media: the name before "-960.webp" (or "-960.jpg", with `jpg: true`) */

export type MapProject = {
  name: string;
  place: string;
  lon: number;
  lat: number;
  text: string;
  photo: string;
  jpg?: boolean;
};

const EXAMPLE_TEXT = "כאן יופיע תיאור קצר של המערכת: סוג ההתקנה, ההספק והעבודות שסאן פאוור מבצעת בה.";

export const mapProjects: MapProject[] = [
  { name: "מערכת לדוגמה", place: "הגליל העליון", lon: 35.56, lat: 33.06, text: EXAMPLE_TEXT, photo: "roof-wide" },
  { name: "מערכת לדוגמה", place: "ירכא", lon: 35.21, lat: 32.95, text: EXAMPLE_TEXT, photo: "roof-team" },
  { name: "מערכת לדוגמה", place: "עמק יזרעאל", lon: 35.3, lat: 32.6, text: EXAMPLE_TEXT, photo: "reservoir-horizon" },
  { name: "מערכת לדוגמה", place: "חדרה", lon: 34.95, lat: 32.43, text: EXAMPLE_TEXT, photo: "panels-close" },
  { name: "מערכת לדוגמה", place: "כפר סבא", lon: 34.92, lat: 32.18, text: EXAMPLE_TEXT, photo: "crew-rooftop", jpg: true },
  { name: "מערכת לדוגמה", place: "משמר איילון", lon: 34.97, lat: 31.88, text: EXAMPLE_TEXT, photo: "reservoir-grid" },
  { name: "מערכת לדוגמה", place: "באר טוביה", lon: 34.74, lat: 31.73, text: EXAMPLE_TEXT, photo: "crew-washing", jpg: true },
  { name: "מערכת לדוגמה", place: "באר שבע", lon: 34.8, lat: 31.25, text: EXAMPLE_TEXT, photo: "roof-long", jpg: true },
  { name: "מערכת לדוגמה", place: "דימונה", lon: 35.05, lat: 31.07, text: EXAMPLE_TEXT, photo: "reservoir-wide" },
  { name: "מערכת לדוגמה", place: "מצפה רמון", lon: 34.82, lat: 30.62, text: EXAMPLE_TEXT, photo: "reservoir-sunny" },
  { name: "מערכת לדוגמה", place: "הערבה", lon: 35.13, lat: 30.25, text: EXAMPLE_TEXT, photo: "roof-team" },
  { name: "מערכת לדוגמה", place: "אילת", lon: 34.95, lat: 29.62, text: EXAMPLE_TEXT, photo: "reservoir-float", jpg: true },
];
