import type { Img } from "@/lib/site";

/* Testimonials supplied by the client on 2.12.2026, shown after the four from the old site (in
   site.json). Their logos are the wide ones of the client-logo carousel (/media/clients), each cropped
   to its mark in the card's frame (logoMark, below); Inter Electric's card shows the InterPlus logo,
   as the client asked (02.12.2026). A card with no logo would show `initials` in the same frame.
   Alex's and Lior's reviews are shortened to the length of Hezi's (03.12.2026), so all the cards
   can be one small, even size. */
export type Testimonial = { quote: string; name: string; role: string; image?: Img; initials?: string };

const logo = (file: string, alt: string): Img => ({ src: `/media/clients/${file}.png`, alt, width: 480, height: 240, srcset: "" });

/* Where the mark itself lies inside each logo's file: [left, top, right, bottom] in the file's own
   pixels (measured 08.12.2026). Most of the files carry wide empty margins round the mark, and a
   card's frame shows only this part, so every logo fills its frame. A logo not listed is shown whole. */
export const logoMark: Record<string, [number, number, number, number]> = {
  "/wp-content/uploads/2022/07/לוגו-עיגול.png": [27, 214, 470, 320],
  "/wp-content/uploads/2024/02/לוגו-המלצה.png": [51, 126, 452, 367],
  "/wp-content/uploads/2025/03/אמרל-עיגול.png": [46, 161, 453, 326],
  "/media/clients/kibbutz-yakum.png": [75, 44, 405, 197],
  "/media/clients/greenpanel.png": [30, 84, 450, 157],
  "/media/clients/interplus.png": [55, 52, 426, 188],
  "/media/clients/nextcom.png": [30, 73, 450, 167],
};

/** How a card's frame crops a logo to its mark: the mark's shape, and the file's size and place
    behind it as shares of the mark. */
export function logoCrop(image: Img) {
  let src = image.src;
  try {
    src = decodeURIComponent(src);
  } catch {}
  const [l, t, r, b] = logoMark[src] ?? [0, 0, image.width, image.height];
  const [w, h] = [r - l, b - t];
  const pct = (n: number) => `${(n * 100).toFixed(2)}%`;
  return { ratio: +(w / h).toFixed(3), width: pct(image.width / w), left: pct(-l / w), top: pct(-t / h) };
}

export const moreTestimonials: Testimonial[] = [
  {
    quote: "\"החברה מבצעת את שטיפת המערכות הסולאריות בקיבוץ באופן שוטף. העבודה נעשית במקצועיות ובהקפדה על בטיחות, והתיאום מולם פשוט ונוח. אנו מרוצים מהשירות וממליצים עליו.\"",
    name: "יהונתן",
    role: "מנהל נכסים, קיבוץ יקום",
    image: logo("kibbutz-yakum", "קיבוץ יקום"),
  },
  {
    quote: "\"סאן פאוור מבצעת שטיפות למערכות שהתקנו אצל לקוחותינו. אני מעריכה את היסודיות, את העמידה בזמנים ואת התקשורת השוטפת. השירות שלהם תורם לשמירה על תפוקת המערכות לאורך השנים.\"",
    name: "יסמין",
    role: "גרין פאנל",
    image: logo("greenpanel", "גרין פאנל"),
  },
  {
    quote: "\"באתרים הסולאריים הגדולים של אינטר אלקטריק אנו מקפידים על בטיחות, סדר ולוחות זמנים. צוותי Sun Power שוטפים עבורנו מערכות לפי הנהלים, באופן מסודר ומקצועי. ספק אמין ושיתוף פעולה ברמה גבוהה.\"",
    name: "אלכס",
    role: "אינטר אלקטריק",
    image: logo("interplus", "אינטר פלוס"),
  },
  {
    quote: "\"סאן פאוור שוטפת ומתחזקת עבור נקסטקום מערכות באתרים ברחבי הארץ, לפי תוכנית ובלוחות זמנים. כל שטיפה מתועדת, כך שאנו מדווחים ללקוחותינו בשקיפות. צוות זמין ואחראי, ושותף מקצועי לטווח ארוך.\"",
    name: "ליאור לוחי",
    role: "מנהל תפעול נכסים, נקסטקום",
    image: logo("nextcom", "נקסטקום"),
  },
];
