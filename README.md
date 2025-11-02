# Taskify – Your To-Do List

Simple, offline‑first to‑do app built with plain HTML, CSS, and JavaScript.

## Screenshots

<p align="center">
	<img src="./screenshots/taskify-dark-empty.png" alt="Taskify – dark mode empty state" width="900" />
	<br/>
	<em>Dark mode – empty state</em>
	<br/><br/>
	<img src="./screenshots/taskify-light-list.png" alt="Taskify – light mode with tasks" width="900" />
	<br/>
	<em>Light mode – task list</em>
	<br/><br/>
	<img src="./screenshots/taskify-light-completed.png" alt="Taskify – light mode completed filter" width="900" />
	<br/>
	<em>Light mode – Completed filter</em>
</p>

## Features

- Add, toggle complete, and delete tasks
- Filters: All / Active / Completed
- Saved in `localStorage`
- Dark/Light mode
- Inline edit (double‑click)
- Drag‑and‑drop reordering (in the “All” filter)
- Clear Completed

## Quick start

Open the app directly:

```powershell
start .\index.html
```

Optional (for PWA install/offline caching):

```powershell
# Python
py -m http.server 8080; start http://localhost:8080/

# or Node.js
npx serve . -p 8080; start http://localhost:8080/
```

## Files

- `index.html`, `style.css`, `script.js`
- `manifest.webmanifest`, `sw.js`
- `icons/favicon.svg`, `screenshots/*` (place `taskify-dark-empty.png`, `taskify-light-list.png`, `taskify-light-completed.png` here)

## Keyboard

- Enter: add task
- Double‑click: edit task (Enter to save, Esc to cancel)

## License

MIT
