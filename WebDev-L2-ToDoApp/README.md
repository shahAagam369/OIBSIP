# Daybook — To-Do Web App

Oasis Infobyte · Web Development and Designing · Level 2, Task 3

Open index.html in a browser or run `python -m http.server 8000` in this folder and visit http://localhost:8000. The app uses HTML, CSS and vanilla JavaScript without dependencies.

- Type a task and press Enter or Add Task. Empty entries are rejected.
- Check a task to complete it. Uncheck it to reopen it.
- Use the pencil to edit either list. Enter saves and Escape cancels.
- The trash button permanently deletes the task.
- The counts and progress bar update immediately. Pending items show when they were added and completed items show when they were finished.

Tasks are stored in localStorage for the current browser profile and site. They do not sync across devices. Use the local server for consistent storage. If storage is blocked, the app displays a warning and keeps changes in memory.

## Verification

Chromium checks covered keyboard editing, touch toggles, reload persistence, deletion from both lists, blank input, 240-character wrapping and horizontal overflow at 11 viewport sizes from 320×568 to 2560×1440.

[Phone](screen390.jpg) · [Tablet](screen768.jpg) · [Desktop](screen1440.jpg) · [Walkthrough](walkthrough.mp4)

[MDN localStorage reference](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
