# Greivulis — portfolio

A static, responsive website adapted from the supplied Framer desktop and mobile code. It retains the artwork, GIF previews, Space Grotesk, original logo, white/grey palette, Latvian/English text, six case studies, email address, and Riga clock.

There is no Framer dependency, React runtime, npm dependency, or build step.

## Preview in VS Code

1. Extract the ZIP and open the `greivulis-portfolio` folder in VS Code.
2. Open `index.html` in your browser. The gallery, project routes, language switcher and local artwork work directly from the file.
3. For automatic updates as you edit, use the VS Code **Live Server** extension (right-click `index.html` → Open with Live Server), or run this in the VS Code terminal from the folder:

   ```sh
   python -m http.server 5500
   ```

   Open http://localhost:5500. On some systems, use `python3` instead of `python`. Use a local server for the most reliable Vimeo behavior.

## Edit the design

| File | What to edit |
| --- | --- |
| `index.html` | HTML frame, name, email, page metadata |
| `styles.css` | Typography, colors, spacing, gallery height and responsive breakpoints |
| `projects.js` | Project ordering, cover GIFs, descriptions, categories, sections, artwork, and videos |
| `app.js` | UI labels in both languages, project routing, gallery/index behavior, clock |
| `assets/previews/` | Your six animated GIFs and their matching still images |
| `assets/images/` | All original project artwork supplied by Framer URLs |
| `assets/fonts/` | Space Grotesk, locally hosted with the SIL Open Font License |
| `assets/logo.svg` | Original logo SVG |

The main CSS variables are at the top of `styles.css`. For example, change `--frame` to adjust the desktop content width, `--gallery-height` to adjust the tall image strips, and `--ink` / `--muted` for text contrast.

## Edit or add a project

The project objects in `projects.js` are ordered as they appear on the home page. Every entry has:

- `id`: a unique URL-safe slug (e.g. `bikernieki`). This creates a link like `#bikernieki`.
- `lv` and `en`: title, year and full description.
- `category`: short bilingual category used in the index.
- `preview`: path to an animated GIF.
- `poster`: still preview used in the index and when animations are paused.
- `blocks`: the image, section heading, video and resource-link entries, in order.

Add a section by inserting:

```js
{ type: "text", content: { lv: "SADAĻA", en: "SECTION" } },
```

Add an image (replace the example path and dimensions with your own):

```js
{
  type: "image",
  src: "assets/images/my-image.jpg",
  width: 1920,
  height: 1080,
  alt: { lv: "Attēla apraksts", en: "Image description" }
},
```

Add a Vimeo embed by copying the player URL:

```js
{ type: "video", src: "https://player.vimeo.com/video/YOUR_VIDEO_ID" },
```

The guide automatically generates section navigation when a project has multiple named sections. Fill in specific bilingual `alt` values for images when possible; otherwise the site uses the project and section names.

## Publish with GitHub Pages

1. Make a GitHub repository for your website (public for the free GitHub Pages option).
2. Upload the **contents** of this folder, not the outer folder, to your main branch. `index.html` should be in the repository root next to `styles.css` and `assets/`. Include `.nojekyll` if possible.
3. In the repository settings, open **Pages**. Choose **Deploy from a branch**, select `main` and `/(root)`, and save.
4. Open the GitHub Pages URL GitHub provides and verify the site on your desktop and phone before switching your domain.

### Connect greivulis.com

Keep the Framer site live until the GitHub Pages version has been tested. When ready, follow [GitHub's custom-domain documentation](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) to verify ownership, add `greivulis.com` as the Pages custom domain, change the relevant DNS records at your domain's DNS provider, and enable HTTPS once available. The exact DNS values depend on the chosen host / domain setup; do not remove your mail-related DNS records. No domain or DNS changes have been made by this project.

[GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Migration notes

- The six GIFs and all 28 gallery JPEGs were downloaded from the original URLs embedded in your source and are bundled locally. Font files and your SVG logo are local too. Original URLs are retained in the data for reference.
- Videos remain Vimeo embeds. The source/Processing links remain external. Confirm Vimeo's embed privacy and external download availability on the new GitHub Pages domain; local file previews can have browser restrictions on embeds. Videos now play on request with controls rather than automatically.
- The Metamorfoze desktop and mobile components had different first showcase Vimeo videos. Both are retained here, in sequence; remove one from `projects.js` if it is an alternate cut.
- Added categories, persistent view/language/animation preferences, permanent captions, a text index, section links, project navigation and hash URLs. The original hover-expanding strips are retained on wide, pointer-driven screens with a gentler expansion. On mobile the strips scroll naturally and remain tappable.
- Existing portfolio links use hash-based routing, so this works with GitHub Pages' static hosting without a server-side router. Each project can be shared as an individual hash URL. Browser Back/Forward navigation is supported.
- The site honors reduced motion by default; the pause button switches GIFs to still frames. The original custom cursor was removed to keep standard keyboard/mouse navigation usable.

Artwork and project copy belong to the supplied portfolio. Space Grotesk is licensed under the SIL OFL (included).
