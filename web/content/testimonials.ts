import type { Img } from "@/lib/site";

/* Testimonials supplied by the client on 2.12.2026, shown after the four from the old site (in
   site.json). Their logos are the wide ones of the client-logo carousel (/media/clients), drawn a
   little inside the round frame (.quote-logo--wide); Inter Electric's card shows the InterPlus logo,
   as the client asked (02.12.2026). A card with no logo would show `initials` in the same frame.
   Alex's and Lior's reviews are shortened to the length of Hezi's (03.12.2026), so all the cards
   can be one small, even size. */
export type Testimonial = { quote: string; name: string; role: string; image?: Img; initials?: string };

const logo = (file: string, alt: string): Img => ({ src: `/media/clients/${file}.png`, alt, width: 480, height: 240, srcset: "" });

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
