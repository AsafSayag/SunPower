import type { Img } from "@/lib/site";

/* Testimonials supplied by the client on 2.12.2026, shown after the four from the old site (in
   site.json). Their logos are the wide ones of the client-logo carousel (/media/clients), drawn a
   little inside the round frame (.quote-logo--wide); Inter Electric's card shows the InterPlus logo,
   as the client asked (02.12.2026). A card with no logo would show `initials` in the same frame. */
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
    quote: "\"אינטר אלקטריק מבצעת פרויקטים בתחומי החשמל והאנרגיה, ובהם מערכות סולאריות בהיקפים משמעותיים. באתרים מסוג זה אנו מקפידים במיוחד על בטיחות, סדר ועמידה בלוחות זמנים. Sun Power מבצעת עבורנו שטיפות מערכות, והצוותים שלה פועלים בהתאם לנהלים, בצורה מסודרת ומקצועית. שיתוף הפעולה מתנהל ברמה גבוהה, ואני רואה בהם ספק אמין.\"",
    name: "אלכס",
    role: "אינטר אלקטריק",
    image: logo("interplus", "אינטר פלוס"),
  },
  {
    quote: "\"נקסטקום עובדת עם סאן פאוור בשטיפת מערכות סולאריות ועבודות תחזוקה מגוונות במגוון אתרים ברחבי הארץ. בפעילות בהיקף כזה נדרש ספק שיודע לעבוד לפי תוכנית, לעמוד בלוחות זמנים ולספק תמונת מצב ברורה, ו-Sun Power עומדת בכל אלה. כל שטיפה מלווה בתיעוד מסודר, מה שמאפשר לנו לעקוב אחר הביצוע ולדווח ללקוחותינו בשקיפות מלאה. הצוות זמין, קשוב לצרכים ופועל באחריות. אני רואה בהם שותף מקצועי לטווח ארוך.\"",
    name: "ליאור לוחי",
    role: "מנהל תפעול נכסים, נקסטקום",
    image: logo("nextcom", "נקסטקום"),
  },
];
