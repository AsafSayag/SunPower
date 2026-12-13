/* Pages made for paid campaigns. They are not part of the site's menu, sitemap or search results;
   visitors reach them only from an ad. Their forms go to the same place as every site form
   (app/api/lead), marked with the name here. */
export const CAMPAIGN_2027 = {
  path: "/lp/2027/",
  /** The page name the form sends, shown in the lead's notes ("עמוד באתר"). */
  page: "קמפיין-2027",
};

/** Page names a form may send besides the site's own pages. */
export const CAMPAIGN_PAGES = [CAMPAIGN_2027.page];
