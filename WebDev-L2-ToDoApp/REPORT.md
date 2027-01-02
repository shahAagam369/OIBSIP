# To-Do Web App — Implementation report

OIBSIP_WebDevelopment_6 · Level 2 / Task 3

Manage pending and completed tasks and retain changes after a page refresh.

## User flow

### A clean start

Both lists start empty in a new browser profile. The progress indicator counts finished tasks against the total number of tasks.

### Creating tasks

A new task appears at the top of Pending. Each item carries a timestamp, so the user can see when it was added.

### Inline editing

Selecting the pencil replaces the task text with an editor in the same row. Enter saves the change and Escape cancels it.

### Complete and refresh

Checking the edited task moves it to Completed. This screen was captured after refresh, showing that the updated text and status survived.

## Implementation notes

### Reading storage

The app loads saved tasks from the current browser. If storage cannot be read, it shows a warning so the user knows changes may be temporary.

[View app.js](app.js#L13)

### Blank entries

Trimming whitespace before saving prevents a row that looks empty. A validation message directs the user back to the input.

[View app.js](app.js#L31)

### Editing state

The editor keeps a draft separate from the saved title. Cancelling discards the draft and restores keyboard focus to the edit button.

[View app.js](app.js#L51)

### Rendering lists

Each task gets a row with its own controls. The completion timestamp decides which list receives it and whether the checkbox is selected.

[View app.js](app.js#L78)

## Result and limitations

Tasks and timestamps persist in the same browser when storage is available. There is no cross-device sync.

[View the project notes](README.md)
