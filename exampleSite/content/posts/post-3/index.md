---
title: "Visual Notes: Page Bundles and Responsive Images"
date: 2026-11-25T08:15:00+08:00
draft: false
tags: ["photography", "hugo", "typography"]
---

Organizing posts as Hugo **Page Bundles** keeps article text and local assets self-contained inside a single directory. Instead of scattering images across a global static folder, each post owns its media directly.

![Sandstone hoodoos at Bryce Canyon under clear daylight](bryce-canyon.jpg "Bryce Canyon National Park — Local Page Bundle Asset")

## Why Page Bundles Work Well for Archival Blogs

- **Portability:** Moving or archiving a post requires moving only one folder.
- **Relative paths:** Images can be referenced directly by filename (`bryce-canyon.jpg`) without hardcoded `/images/...` prefixes.
- **Clean repositories:** Unused assets are easy to spot and remove when editing a draft.

### Recommended Bundle Layout

```text
content/posts/post-3/
├── bryce-canyon.jpg
└── index.md
```

When rendered in **Lugas**, images scale cleanly within the reading column while preserving aspect ratio and comfortable vertical spacing in both light and dark modes.