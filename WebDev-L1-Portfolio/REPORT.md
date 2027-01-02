# Personal Portfolio — Implementation report

OIBSIP_WebDevelopment_2 · Level 1 / Task 2

Present projects, skills and contact information in a five-page portfolio.

## User flow

### Home

The home page answers three questions quickly. Who is this, what do they do, and where can I see the work?

### Work

Two public repositories sit behind the project previews. The descriptions give context before a visitor chooses to inspect the source.

### About

A warmer background separates the biography from the project gallery. The avatar is an illustration and the text explains the connection between development and security.

### Skills

The first group is open by default. Visitors can expand the other groups individually to see how each tool fits into a project.

## Implementation notes

### Shared navigation

Each destination is a real HTML page. The current page is identified with aria-current so the navigation also makes sense to a screen reader.

[View index.html](index.html#L10)

### Project links

The preview and heading share one link. This gives visitors a larger target and avoids a second stop when navigating with the keyboard.

[View work.html](work.html#L14)

### Responsive grid

The project gallery and biography stack on small screens. Navigation stays visible so visitors can switch pages without opening a menu.

[View style.css](style.css#L55)

### Motion preferences

The browser can animate changes between pages. The motion rules respect the visitor’s preference for reduced motion.

[View style.css](style.css#L73)

## Result and limitations

Visitors can explore two projects and expand skill groups. The avatar is illustrative and the contact email is a placeholder.

[View the project notes](README.md)
