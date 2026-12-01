import type { Img } from "@/lib/site";

/* Clients' logos for the home page carousel. The first eight came from the old site (their
   originals stay in /wp-content/uploads/2025/03); the rest were supplied by the client on 1.12.2026.
   Every file in /media/clients is a PNG on the same 480x240 transparent canvas, trimmed and scaled
   to a similar visual weight, so the cards look even. The carousel shows the first half in the top
   row and the second half in the bottom row, so no logo appears in both rows. */
const logo = (file: string, alt: string): Img => ({ src: `/media/clients/${file}.png`, alt, width: 480, height: 240, srcset: "" });

export const clientLogos: Img[] = [
  logo("nextcom", "לוגו נקסטקום"),
  logo("ariel-university", "לוגו אוניברסיטת אריאל"),
  logo("triple-s", "לוגו טריפל S"),
  logo("golan-solar", "לוגו גולן סולאר"),
  logo("shiny", "לוגו שייני"),
  logo("state-of-israel", "סמל מדינת ישראל"),
  logo("amarel", "לוגו אמרל"),
  logo("interplus", "לוגו אינטרפלוס"),
  logo("mishan", "לוגו משען"),
  logo("raanana", "לוגו עיריית רעננה"),
  logo("avia-storage", "לוגו אביה אחסנה"),
  logo("electra", "לוגו אלקטרה"),
  logo("rehovot", "לוגו עיריית רחובות"),
  logo("doral", "לוגו דוראל"),
  logo("greenpanel", "לוגו גרין פאנל"),
  logo("rst", "לוגו RST"),
  logo("kibbutz-yakum", "לוגו קיבוץ יקום"),
  logo("wingate", "לוגו המכון הלאומי למצוינות בספורט"),
  logo("el-mor", "לוגו אל-מור"),
  logo("miluot", "לוגו מילואות"),
  logo("gvim", "לוגו גבים"),
  logo("yifat", "לוגו יפעת"),
];
