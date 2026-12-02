# Lugas

A minimalist, zero-dependency blogging theme for Hugo.

![Screenshot of the Lugas theme](https://raw.githubusercontent.com/mrizkimaulidan/lugas/main/images/screenshot.png)

## Features

- **Zero external frameworks & requests:** Pure HTML, CSS, and vanilla JavaScript—CSS is bundled, minified, and inlined directly into `<head>`, while JS is minified and fingerprinted via Hugo Pipes
- **Instant SPA-like navigation:** Built-in vanilla JavaScript router swaps main page content without full reloads, backed by an in-memory HTML cache and a `spa:navigate` lifecycle event
- **Automatic dark & light mode:** Respects system color scheme (`prefers-color-scheme`) with a persistent manual toggle and zero-flicker loading
- **Adaptive syntax highlighting:** Built-in Chroma color scheme that switches automatically between GitHub Light and GitHub Dark palettes, paired with a one-click copy button
- **Build-time LaTeX math (MathML):** Renders LaTeX equations into native MathML at build time using Hugo's `transform.ToMath`—no client-side JavaScript or external fonts required
- **Clean editorial typography:** Consistent `580px` single-column layout, responsive full-width tables, and subtle scrollbars
- **SEO & RSS ready:** Built-in canonical URLs, Open Graph tags, and RSS auto-discovery
- **Custom 404 page:** Clean not-found page tailored to the theme

## Requirements

- **Hugo** `v0.170.1` or later (required for build-time MathML rendering via `transform.ToMath`)

## Installation

### Option 1: Add as a Git submodule (recommended)

```bash
git submodule add [https://github.com/mrizkimaulidan/lugas.git](https://github.com/mrizkimaulidan/lugas.git) themes/lugas
```

### Option 2: Clone the repository

```bash
git clone [https://github.com/mrizkimaulidan/lugas.git](https://github.com/mrizkimaulidan/lugas.git) themes/lugas
```

## Configuration

Add the theme, Chroma highlight settings, and Goldmark math passthrough configuration to your site's `hugo.toml`:

```toml
theme = "lugas"

[params]
  author = "Your Name"
  description = "Your site description"
  favicon = "favicon/favicon.svg" # Optional, relative to static/

[markup]
  [markup.highlight]
    noClasses = false
  [markup.goldmark]
    [markup.goldmark.renderer]
      unsafe = true
    [markup.goldmark.extensions]
      [markup.goldmark.extensions.passthrough]
        enable = true
        [markup.goldmark.extensions.passthrough.delimiters]
          block = [['\[', '\]'], ['$$', '$$']]
          inline = [['\(', '\)'], ['$', '$']]
```

## Content Structure

Lugas expects the following content layout inside your site's `content/` directory:

- `content/_about.md` — Introduction section displayed at the top of the home page
- `content/_contact.md` — Footer/contact section displayed at the bottom of the home page
- `content/posts/` — Blog posts

To prevent Hugo from publishing `_about.md` and `_contact.md` as standalone pages or including them in your sitemap, add the `build` options to their front matter:

```yaml
---
build:
  render: never
  list: never
---

Your content here.
```

## Post Front Matter

```yaml
---
title: "Your Post Title"
date: 2026-01-15
draft: false
description: "A brief description of your post"
---
```

Optional front matter parameters:

- `originalYear: 2024` — Overrides the publication year displayed on the home page index

## Math Support

Mathematical expressions written in LaTeX syntax are converted directly into native **MathML** at build time via `layouts/_markup/render-passthrough.html` (`transform.ToMath`), resulting in zero client-side JavaScript overhead:

- **Inline math:** `$E = mc^2$` or `\(E = mc^2\)`
- **Block math:**

```latex
$$
f(x) = \int_{-\infty}^{\infty} \hat{f}(\xi) e^{2 \pi i \xi x} d\xi
$$
```

## Adding Images

Add images using standard Markdown:

```markdown
![Alt text](/images/your-image.png)
```

Images in posts are automatically centered and responsive. Add a caption by placing italicized text immediately below the image:

```markdown
![Alt text](/images/your-image.png)
*This is an image caption centered below the image*
```

## Adding Posts

```bash
hugo new posts/<post-name>.md
```

## Credits & Differences from Ritzy

Lugas is inspired by and adapted from [Ritzy](https://github.com/ddritzenhoff/ritzy) by Dominik Ritzenhoff (MIT License), sharing a minimalist editorial spirit while introducing distinct technical features for Hugo `v0.170.1+`:

- **Zero-dependency SPA navigation:** Intercepts internal links to swap `#app-main` content instantaneously without full page reloads, using a capped in-memory cache and graceful fallback to standard navigation.
- **Build-time MathML (`transform.ToMath`):** Converts LaTeX expressions into native MathML during Hugo build via a custom passthrough render hook without client-side math libraries.
- **Zero-flicker dark/light toggle & adaptive Chroma:** Pairs system theme detection and persistent toggle state with automatic GitHub Light/Dark code highlighting and a copy button.
- **Hugo Pipes asset pipeline & custom markup hooks:** Bundles, minifies, and inlines CSS while minifying/fingerprinting JS, alongside custom render hooks (`render-passthrough.html`, `render-table.html`) and template structure.

## License

Released under the MIT License. See [LICENSE](LICENSE) for details.