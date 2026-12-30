# Rent Exhibits USA — redesigned site (WordPress export, all pages)

Static HTML for every page of rentexhibitsusa.com in the approved redesign (Movora direction, E&E orange), generated
from the live pages' own content. Plain HTML + one CSS file + one JS file — no React, no framework, nothing to build.
Every heading, paragraph, link and image of the current pages is kept verbatim (SEO); the design layer only adds the
menu grouping, eyebrow labels, share-button labels and the "Load More" control.

## What is in the package

| Path | Purpose |
| --- | --- |
| `index.html` | The home page (the export delivered on Oct 27, rebuilt with the shared assets). |
| `pages/<path>.html` | One complete document per page, named after the live URL: `/about-us.htm` → `pages/about-us.htm`, `/blog-post.html` → `pages/blog-post.html`, `/newsletter/april-2014/` → `pages/newsletter/april-2014.html`, `/led-display-wall-rentals` → `pages/led-display-wall-rentals.html`. |
| `bodies/<path>.html` | The same pages as body-only fragments (one `<div class="rx-home">…</div>` preceded by the asset tags: fonts, `site.css`, `site.js`) — for the page template or an HTML widget. |
| `assets/site.css` | All styles, scoped under `.rx-home` so a theme cannot bleed in. |
| `assets/site.js` | Navigation panels, mobile drawer, search, accordion, product thumbnails, LED slider, Load More, lightbox, click-to-play video, scroll reveal. Vanilla JS. |
| `assets/favicon.ico` | Favicon (same as the live site). |
| `wordpress/front-page.php` | Standalone WordPress front-page template converted from `index.html`. |
| `wordpress/page-rentexhibits-site.php` | One page template that prints `bodies/<current URL>.html` — route A. |
| `wordpress/media-to-upload/ABCKids26_0004a.jpg` | The one new photo (contact band in the footer). Upload to the media library first. |
| `build-report.json` | Machine-readable list: every page with its live path, file, body fragment, template and whether its CTA was folded into the footer band. |

Pages: 433 live URLs (home, 305 pages, 84 blog posts, 43 newsletters) plus two **additions** that do not exist on the live
domain today: `pages/blog.html` (blog index) and `pages/newsletter.html` (newsletter index). Create those two pages in
WordPress only if you want them; nothing links to them except the footer's existing Blog/Newsletter links, which still
point to the live URLs (`https://www.exhibitsusa.com/blog/` and `/newsletter`).

## Asset paths — the one thing to adjust

The full documents reference the assets with an absolute path, `/wp-content/themes/exhibitstheme/rentexhibits-site/assets/…`
(`exhibitstheme` is the live theme folder). Copy the export's `assets/` and `bodies/` folders into
`wp-content/themes/exhibitstheme/rentexhibits-site/` and they resolve as-is. If you use a child theme or another folder,
search-replace that prefix once across the package, e.g.

```
grep -rl '/wp-content/themes/exhibitstheme/rentexhibits-site/' . | xargs sed -i 's#/wp-content/themes/exhibitstheme/rentexhibits-site/#/wp-content/themes/<your-theme>/rentexhibits-site/#g'
```

Images are site-relative (`/wp-content/uploads/...`, `/wp-content/themes/exhibitstheme/library/images/...`), exactly the
files the live site serves today, so nothing has to be re-uploaded. External images (YouTube thumbnails, partner logos)
keep their external URLs. The new contact-band photo is referenced as the placeholder `/wp-content/uploads/2026/10/ABCKids26_0004a.jpg`;
replace it with the URL the media library gives you (one occurrence per page, in the footer band — a search-replace).

## Route A — page template (recommended)

1. Copy `wordpress/page-rentexhibits-site.php` into the active (child) theme folder.
2. Copy `assets/` and `bodies/` into `<theme>/rentexhibits-site/`.
3. Pages: Edit → Template → **Rent Exhibits Redesign (all pages)** → Update (Quick Edit / bulk edit also works).
   Posts and newsletters: the template declares `Template Post Type: page, post, newsletter`, so it can be assigned the same way
   where the editor shows the Template box. To switch all posts and newsletters at once without editing each one, add to the
   child theme's `functions.php`:

   ```php
   add_filter( 'template_include', function ( $template ) {
       if ( is_singular( array( 'post', 'newsletter' ) ) ) {
           $t = locate_template( 'page-rentexhibits-site.php' );
           if ( $t ) { return $t; }
       }
       return $template;
   } );
   ```
4. The template keeps `wp_head()` / `wp_footer()`, so Yoast/Rank Math (title, description, canonical, Open Graph, JSON-LD),
   analytics, caching and cookie plugins work unchanged. If a body file is missing for a URL, the template falls back to the page's
   normal content.

The template resolves the body file from the request path, so permalinks must stay as they are (they are — every file is named after the live URL).

### Dedicated homepage template

For a standalone homepage instead of the shared body-file template, copy
`wordpress/front-page.php` to the active (child) theme root and copy `assets/` to
`<theme>/rentexhibits-site/assets/`. WordPress automatically uses `front-page.php`
for the site's front page; no page-template assignment is needed. The template
contains the homepage markup from `index.html`, uses `wp_head()` and `wp_footer()`,
and keeps title and SEO metadata under WordPress/SEO-plugin control. Other pages can
continue using `page-rentexhibits-site.php`.

The PHP templates pass `php -l` but have not been run on a WordPress install as part of this export; review them on staging first.

## Route B — Elementor HTML widget / Custom HTML block (no theme files)

1. Media Library → upload `wordpress/media-to-upload/ABCKids26_0004a.jpg`, copy its URL.
2. Open the page's `bodies/<path>.html`, replace the placeholder image URL (footer band) with that URL.
3. Edit the page with Elementor → Page Settings → Page Layout **Elementor Canvas** (the body brings its own header, footer and menu,
   so the theme's must not render too). Drag one **HTML** widget onto the page and paste the whole file. Paste while logged in as an
   Administrator — the file contains `<link>`/`<script>` tags, which WordPress strips for other roles.
4. Each body file starts with the asset tags (Google Fonts preconnect + stylesheet, `site.css`, `site.js`); they must be present once per
   page (they are, because every body carries them — WordPress and browsers tolerate `<link>` in the body).

Route B is page-by-page; Route A is the one to use for 433 pages.

## Forms

The live contact forms are Contact Form 7. The export carries the same fields as static HTML (same labels, order and required marks),
posting to the live form's action (`/contact-us#wpcf7-f3731-p1486-o1` on the contact page, `/custom-trade-show-booth-rentals#wpcf7-f5510-o1`
on the PPC landing page). In WordPress, replace each static `<form class="rx-form …">` with the CF7 shortcode (`[contact-form-7 id="3731" …]`
and `[contact-form-7 id="5510" …]`) so submissions, spam protection and the mail templates work exactly as today; the `.rx-home` stylesheet
styles CF7's inputs, textarea and submit button through the same classes. The header search form submits `GET /?s=…`, the WordPress default.

## Navigation

The header, Booth Rentals mega menu, Service Areas panel, footer columns and the sidebar "Select a Type" list are static markup copied from the
live menu (same labels and URLs), so the current navigation backend is untouched. If the WordPress menu changes later, update the links here
or replace the lists with `wp_nav_menu()` output.

## SEO — what is kept, verified automatically

For every page the generator compared the rendered document with the live page and found no differences in: all text nodes (word for word,
both directions), all links (targets), all images (`src`, plus the full-size files behind thumbnails and galleries), YouTube embeds, heading
texts and levels, `<title>`, meta description, canonical and robots. Alt texts are the live ones (also where they are empty).
The two archive additions carry `index, follow`; the 433 live URLs keep their own live robots directive (`noindex` where the live page says so).

What changed on purpose (design layer only):

- Section labels ("Booth Rentals", "Service Areas", "Blog", …) above page titles come from the menu's section names.
- Share buttons are labelled chips (Facebook, Mastodon, Email, Share) instead of icon-only buttons.
- The "Contact Us to Get Started / Get in Touch" call-to-action that every page ends with is rendered once, as the footer's contact band
  (same text, same link), instead of a separate block above the footer. Pages where the text differs keep their own block.
- Share chips and the two shared YouTube videos sit at the end of the main column.
- Portfolio galleries show 15 projects first with a "Load More" button; all items are in the HTML (no JavaScript needed to index them).
- Product pages: the alternate views become thumbnails under the main image; LED wall pages get a slider. Same images, same order.
- Broken/invisible things the live pages carry are kept in the markup but not shown: images whose host no longer answers (list below),
  1-pixel e-mail spacer images in the newsletters, and content the live theme hides (`display:none`) which is kept as `<div hidden>`.
- Not carried over: the live theme's parallax background images, the Visual Portfolio preloader logo, a stray text fragment
  `p class="nocomments">Comments are closed.</p` that appears as visible text on 177 product pages (a theme bug), and the empty `<h1>` on
  the `euro1033` product page (the page has no title; nothing else was removed).

## Images that no longer load on the live site

These image URLs are referenced by the live pages but their hosts no longer serve them (checked on 2026-11-09). The export keeps the
`<img>` markup (same `src`, alt, width, height) so nothing is lost, and hides the figure so there is no broken-image icon. If you have the
files, re-upload them to the media library and point these `src` values at the new URLs.

67 image URLs:

| Image URL | Status | Used on |
| --- | --- | --- |
| `http://107.180.45.80/wp-content/uploads/2014/02/BS11-01.jpg` | host unreachable | `/six-reasons-not-to-buy-cheap-banner-stands.html` |
| `http://107.180.45.80/wp-content/uploads/2014/02/Bs12-04.jpg` | host unreachable | `/how-trade-show-events-provide-sales-growth.html` |
| `http://107.180.45.80/wp-content/uploads/2014/03/AL2221-03T-300x225.jpg` | host unreachable | `/ee-aids-advertising-agencies-with-trade-show-marketing.html` |
| `http://107.180.45.80/wp-content/uploads/2014/03/Add1-03.jpg` | host unreachable | `/intouch-touchscreen-table-changes-trade-show-conversation.html` |
| `http://107.180.45.80/wp-content/uploads/2014/03/IS10-03.jpg` | host unreachable | `/3-myths-about-renting-a-trade-show-booth.html` |
| `http://107.180.45.80/wp-content/uploads/2014/03/Portfolio-101-300x199.jpg` | host unreachable | `/should-you-buy-or-rent-your-trade-show-display.html` |
| `http://107.180.45.80/wp-content/uploads/2014/03/Portfolio-19.jpg` | host unreachable | `/planning-your-trade-show-participation.html` |
| `http://107.180.45.80/wp-content/uploads/2014/03/aboutus-banner.jpg` | host unreachable | `/how-to-handle-just-looking-prospects.html` |
| `http://107.180.45.80/wp-content/uploads/2014/03/customdesign-banner.jpg` | host unreachable | `/newsletter/june-2014` |
| `http://107.180.45.80/wp-content/uploads/2014/03/slide03.jpg` | host unreachable | `/be-a-hit-at-the-show-with-a-memorable-custom-exhibit-rental.html` |
| `http://107.180.45.80/wp-content/uploads/2015/08/Pulse-of-the-city-th.jpg` | host unreachable | `/ee-exhibit-solutions-receives-2015-star-award.html` |
| `http://107.180.45.80/wp-content/uploads/2016/01/IMG_6730-300x225.jpg` | host unreachable | `/the-hidden-costs-of-cheap-online-pop-up-displays.html` |
| `http://107.180.45.80/wp-content/uploads/2016/01/do-it-now.jpg` | host unreachable | `/key-ways-to-successfully-follow-up-after-a-trade-show.html` |
| `http://107.180.45.80/wp-content/uploads/2016/01/event-management.jpg` | host unreachable | `/manage-your-events-from-the-comfort-of-your-office.html` |
| `http://107.180.45.80/wp-content/uploads/2016/01/form.jpg` | host unreachable | `/how-to-navigate-your-exhibitor-manual-to-find-and-complete-5-essential-trade-show-forms.html` |
| `http://107.180.45.80/wp-content/uploads/2016/01/ipad-app.jpg` | host unreachable | `/6-ways-sales-app-for-ipads-saves-money-and-grows-business.html` |
| `http://107.180.45.80/wp-content/uploads/2016/01/sales-growth.jpg` | host unreachable | `/how-trade-shows-provide-sales-growth-opportunities.html` |
| `http://107.180.45.80/wp-content/uploads/2016/04/47158232_s.jpg` | host unreachable | `/why-do-people-go-to-trade-shows.html` |
| `http://107.180.45.80/wp-content/uploads/2016/04/DSC_1044-405x1024.jpg` | host unreachable | `/how-the-u-s-air-force-uses-custom-kiosks.html` |
| `http://107.180.45.80/wp-content/uploads/2016/04/IMG_5239-1-Copy.jpg` | host unreachable | `/7-elements-of-a-best-in-show-trade-show-booth.html` |
| `http://107.180.45.80/wp-content/uploads/2016/04/ipad-app.jpg` | host unreachable | `/how-to-make-a-trade-show-profitable.html` |
| `http://107.180.45.80/wp-content/uploads/2016/04/money-down-the-drain.jpg` | host unreachable | `/what-are-some-hidden-trade-show-costs.html` |
| `http://107.180.45.80/wp-content/uploads/2016/04/networking.jpg` | host unreachable | `/3-people-you-encounter-at-a-trade-show.html` |
| `http://107.180.45.80/wp-content/uploads/2016/04/newspaper-with-reading-glasses.jpg` | host unreachable | `/5-cs-for-more-press-at-your-next-trade-show.html` |
| `http://107.180.45.80/wp-content/uploads/2016/04/strategy-and-other-business-terms.jpg` | host unreachable | `/trade-show-follow-up-before-the-event.html` |
| `http://107.180.45.80/wp-content/uploads/2016/04/trade-show-2015.jpg` | host unreachable | `/the-number-one-trade-show-expense.html` |
| `http://107.180.45.80/wp-content/uploads/2016/08/trade-show-2015-300x225.jpg` | host unreachable | `/number-one-way-increase-roi-trade-show-participation.html` |
| `http://107.180.45.80/wp-content/uploads/2016/09/Before_After-EE-Exhibit-Press-Release-9-15-16-300x204.jpg` | host unreachable | `/trade-show-rental-displays-inventory-adds-powder-coating.html` |
| `http://107.180.45.80/wp-content/uploads/2017/05/17050653_s-300x300.jpg` | host unreachable | `/business-lessons-latest-exercise-trends.html` |
| `https://assets.nydailynews.com/polopoly_fs/1.1708565!/img/httpImage/image.jpg_gen/derivatives/article_970/selfie3f-1-web.jpg` | host unreachable | `/newsletter/december-2014` |
| `https://blog.greengeeks.com/wp-content/uploads/2013/08/logo_Inc5000_color.gif` | answers with an HTML page | `/newsletter/april-2014`, `/newsletter/may-2014` |
| `https://carsfamily.com/wp-content/uploads/2014/10/Amazing-Bright-Green-Wrapped-Ferrari-458-Spider-is-Eye-Catching-2014-2.jpg` | 404 | `/newsletter/july-2015` |
| `https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTuBGg1dFkJfC0nq4lx1Ou5-Lf6ojL_sFV9Pitavn5_nnXXo5l6` | 404 | `/newsletter/april-2014`, `/newsletter/april-2015`, `/newsletter/august-2014`, `/newsletter/august-2015` (+15 more) |
| `https://farm3.staticflickr.com/2829/11178482286_94e38e4f6b_z.jpg` | 403 | `/how-will-you-connect-with-the-rising-number-of-trade-show-attendees.html`, `/newsletter/december-2013` |
| `https://ih.constantcontact.com/fs082/1011090082370/img/11.jpg?a=1111081751979` | 404 | `/5-reasons-stretch-tension-fabric-displays-are-right-for-your-company.html` |
| `https://ih.constantcontact.com/fs082/1011090082370/img/3.jpg?a=1110342615706` | 404 | `/3-ways-to-customize-a-tradeshow-exhibit-rental.html`, `/newsletter/june-2012` |
| `https://ih.constantcontact.com/fs082/1011090082370/img/9.jpg?a=1111081751979` | 404 | `/5-reasons-stretch-tension-fabric-displays-are-right-for-your-company.html`, `/newsletter/august-2012`, `/newsletter/september-2012` |
| `https://ih.constantcontact.com/fs108/1011090082370/img/15.jpg?a=1112746648902` | 404 | `/newsletter/april-2013` |
| `https://ih.constantcontact.com/fs108/1011090082370/img/15.jpg?a=1113053370528` | 404 | `/newsletter/may-2013` |
| `https://ih.constantcontact.com/fs108/1011090082370/img/15.jpg?a=1114670485621` | 404 | `/newsletter/september-2013` |
| `https://ih.constantcontact.com/fs108/1011090082370/img/30.jpg?a=1118887194839` | 404 | `/newsletter/october-2014` |
| `https://lh4.googleusercontent.com/-eVY1YO53vNE/VF0hm8DqPEI/AAAAAAAAAb4/rdseFofPU1s/w800-h600-no/dd%2B1.jpg` | 404 | `/newsletter/november-2014` |
| `https://scontent-a-ord.xx.fbcdn.net/hphotos-ash3/1013362_615916538460793_2136253707_n.jpg` | 403 | `/how-the-u-s-air-force-uses-custom-kiosks.html` |
| `https://sphotos-b.xx.fbcdn.net/hphotos-ash3/922737_530692843649830_390685764_n.jpg` | host unreachable | `/3-myths-about-renting-a-trade-show-booth.html` |
| `https://wdtinc.com/wp-content/uploads/2013/09/FiveTimeHonoreeLogo.jpg` | host unreachable | `/newsletter/august-2015` |
| `https://www.careercast.com/sites/default/files/images/reporter-600x400.jpg` | 404 | `/newsletter/june-2014` |
| `https://www.cms2cms.com/wp-content/uploads/2013/10/pros-and-cons_6354749_lrg.jpg` | 404 | `/newsletter/july-2014` |
| `https://www.dancingspirithc.com/wp-content/uploads/2011/10/Lone-Tulip.jpg` | host unreachable | `/newsletter/november-2014` |
| `https://www.exhibitsusa.com/images/newsletter/ee-new-site.jpg` | 404 | `/newsletter/january-2011` |
| `https://www.exhibitsusa.com/images/newsletter/michael-hannan.jpg` | 404 | `/newsletter/march-2012` |
| `https://www.exhibitsusa.com/images/newsletter/pop-up-display-acc.jpg` | 404 | `/newsletter/february-2011` |
| `https://www.exhibitsusa.com/images/newsletter/roll-up-banners.jpg` | 404 | `/other-uses-for-banner-stands.html` |
| `https://www.exhibitsusa.com/images/newsletter/show-forms-wp-sm.jpg` | 404 | `/newsletter/may-2012` |
| `https://www.exhibitsusa.com/themes/eetheme/images/socialicons/bbb.png` | 404 | `/newsletter/february-2011`, `/newsletter/january-2011`, `/newsletter/january-2012`, `/newsletter/june-2011` (+3 more) |
| `https://www.exhibitsusa.com/themes/eetheme/images/socialicons/fb.png` | 404 | `/newsletter/february-2011`, `/newsletter/january-2011`, `/newsletter/january-2012`, `/newsletter/june-2011` (+3 more) |
| `https://www.exhibitsusa.com/themes/eetheme/images/socialicons/inc5000.png` | 404 | `/newsletter/february-2011`, `/newsletter/january-2011`, `/newsletter/january-2012`, `/newsletter/june-2011` (+3 more) |
| `https://www.exhibitsusa.com/themes/eetheme/images/socialicons/li.png` | 404 | `/newsletter/march-2012`, `/newsletter/may-2012` |
| `https://www.exhibitsusa.com/themes/eetheme/images/socialicons/rss.png` | 404 | `/newsletter/february-2011`, `/newsletter/january-2011`, `/newsletter/january-2012`, `/newsletter/june-2011` (+3 more) |
| `https://www.exhibitsusa.com/themes/eetheme/images/socialicons/yt.png` | 404 | `/newsletter/february-2011`, `/newsletter/january-2011`, `/newsletter/january-2012`, `/newsletter/june-2011` (+3 more) |
| `https://www.exoticaquarium.com/images/_site/twitter_logo.png` | answers with an HTML page | `/newsletter/july-2012`, `/social-media-twitter-four-square-and-youtube.html` |
| `https://www.humanconcepts.co.uk/sites/humanconcepts.co.uk/files/images/partners/press-coverage.jpg` | host unreachable | `/5-cs-for-more-press-at-your-next-trade-show.html` |
| `https://www.thesocialmediaroadmap.com/wp-content/uploads/2013/06/Search-Events-TSNN-Trade-Show-News.png` | host unreachable | `/newsletter/july-2013` |
| `https://www.usacustomgraphics.com/wp-content/uploads/2013/09/brand-environments2.1.jpg` | host unreachable | `/make-your-vision-a-reality-with-a-custom-branded-environment.html`, `/newsletter/october-2013` |
| `https://www.usacustomgraphics.com/wp-content/uploads/2013/09/brand-environments3.1.jpg` | host unreachable | `/make-your-vision-a-reality-with-a-custom-branded-environment.html`, `/newsletter/october-2013` |
| `https://www.usacustomgraphics.com/wp-content/uploads/2013/09/brand-environments4.1.jpg` | host unreachable | `/make-your-vision-a-reality-with-a-custom-branded-environment.html`, `/newsletter/october-2013` |
| `https://www.vimm.com/wp-content/uploads/2012/01/foursquare.jpg` | 404 | `/newsletter/july-2012`, `/social-media-twitter-four-square-and-youtube.html` |
| `https://www.volacci.com/sites/default/files/styles/w300/public/falling-off-the-chart1.jpg?itok=cZ-PnaPx` | 404 | `/the-phrase-that-kills-a-sales-presentation.html` |

## Fonts

Stack Sans Notch 700 (display) and Stack Sans Text 400/600/700 (text), both open-source on Google Fonts; each page loads them with one `<link>`
(`https://fonts.googleapis.com/css2?family=Stack+Sans+Notch:wght@700&family=Stack+Sans+Text:wght@400;600;700&display=swap`). To self-host
instead, download the two families from fonts.google.com, add `@font-face` rules to `site.css` and drop the `<link>`.

## If the theme's CSS still shows through

Every rule in `site.css` is scoped under `.rx-home` and resets the element defaults, so ordinary theme styles cannot change the pages. Only
theme rules written with `!important` or very high specificity could; in that case dequeue the theme stylesheet for this template only, from the
child theme's `functions.php`:

```php
add_action( 'wp_enqueue_scripts', function () {
    if ( is_page_template( 'page-rentexhibits-site.php' ) ) {
        wp_dequeue_style( 'the-theme-style-handle' ); // handle of the theme's main stylesheet
    }
}, 100 );
```

## Notes

- Everything works without JavaScript (all gallery images, thumbnails and accordion bodies are in the HTML; JS only hides/reveals).
- The lightbox is a native `<dialog>`; gallery items are real links to the full-size files, so they work without JS too.
- The PPC landing page (`/custom-trade-show-booth-rentals`) has no site navigation or footer on the live site, and none here either.
- `search.html` (`/search`) is empty on the live site (a search-results page without a query) and is exported as such.
