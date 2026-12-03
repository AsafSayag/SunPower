/* The points on the coverage map (ProjectsMap, on the home page and in the knowledge centre): one per
   system the company looks after, from the client's list "אתרי סאן פאוור צפון לדרום" (02.12.2026).
   Pointing at a point on a computer, or tapping it on a phone, opens a card with the system's photo,
   its place and its size.
     place  the town or kibbutz, as in the list
     kw     the system's size in kilowatts
     lon, lat  its position, from the list's map link (decimal degrees)
     photo  the photo's file in /public/media/sites, without ".jpg"
     focus  optional: which part of the photo the card shows (CSS object-position), for a tall photo */

export type MapProject = {
  place: string;
  kw: number;
  lon: number;
  lat: number;
  photo: string;
  focus?: string;
};

export const mapProjects: MapProject[] = [
  { place: "רמת הגולן", kw: 21193, lat: 33.135, lon: 35.773, photo: "golan" },
  { place: "מעלות-תרשיחא", kw: 262.44, lat: 33.013, lon: 35.262, photo: "maalot" },
  { place: "קיבוץ שמרת", kw: 282.94, lat: 32.952, lon: 35.097, photo: "shomrat" },
  { place: "קיבוץ חוקוק", kw: 427.5, lat: 32.884, lon: 35.487, photo: "hukuk" },
  { place: "חיפה", kw: 545.7, lat: 32.79, lon: 35.019, photo: "haifa" },
  { place: "קיבוץ יגור", kw: 1306.08, lat: 32.743, lon: 35.077, photo: "yagur" },
  { place: "קיבוץ יפעת", kw: 483.39, lat: 32.675, lon: 35.235, photo: "yifat" },
  { place: "קיבוץ עין השופט", kw: 637.44, lat: 32.6, lon: 35.098, photo: "ein-hashofet" },
  { place: "קיבוץ בית השיטה", kw: 628.4, lat: 32.553, lon: 35.44, photo: "beit-hashita" },
  { place: "קיסריה", kw: 852.93, lat: 32.488, lon: 34.92, photo: "caesarea" },
  { place: "קיבוץ עין שמר", kw: 814.4, lat: 32.468, lon: 35.008, photo: "ein-shemer" },
  { place: "קיבוץ טירת צבי", kw: 159.6, lat: 32.422, lon: 35.524, photo: "tirat-zvi" },
  { place: "נתניה", kw: 159.5, lat: 32.276, lon: 34.847, photo: "netanya" },
  { place: "רמת גן", kw: 561, lat: 32.1, lon: 34.826, photo: "ramat-gan" },
  { place: "נמל התעופה בן גוריון", kw: 1452.7, lat: 32.003, lon: 34.88, photo: "ben-gurion" },
  { place: "רחובות", kw: 2956.8, lat: 31.906, lon: 34.809, photo: "rehovot" },
  { place: "בית שמש", kw: 699.87, lat: 31.758, lon: 34.996, photo: "beit-shemesh" },
  { place: "רהט", kw: 1417, lat: 31.375, lon: 34.76, photo: "rahat" },
  { place: "באר שבע", kw: 570, lat: 31.24, lon: 34.79, photo: "beer-sheva" },
  { place: "דימונה", kw: 200.56, lat: 31.068, lon: 35.032, photo: "dimona", focus: "50% 68%" },
];
