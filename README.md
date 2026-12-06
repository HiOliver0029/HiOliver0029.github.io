# Oliver Lin (林席葦) — Personal Portfolio

Interactive bilingual (Traditional Chinese / English) self-introduction and portfolio web app for **Si-Wei (Oliver) Lin**, M.S. in Computer Science at National Taiwan University (NTU).

## Features
- **Bilingual (繁體中文 / English)** instant switch persisted in `localStorage`
- **Light / Dark mode** toggle
- **Interactive Role Lens**: Tailor the view for AI/Medical Vision, Systems/HPC/Testing, or Quant/Optimization/Product tracks
- **Filterable & Searchable Projects** with architectural pipeline diagrams, load-test screenshots, and detailed Case Study modals
- **Zero-build static architecture** (`index.html`, `styles.css`, `data.js`, `app.js`) for instant loading and effortless updates

## Local Preview
```bash
python3 -m http.server 8765
```
Then open `http://localhost:8765`.

## Updating Content
Edit `data.js` to add or revise experiences, projects, links, or awards. Replace `assets/cv-zh.pdf`, `assets/cv-en.pdf`, or `assets/avatar.jpg` anytime.
