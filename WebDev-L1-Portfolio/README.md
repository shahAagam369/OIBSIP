# Aagam Shah — Personal Portfolio

**OIBSIP_WebDevelopment_2** · Web Development and Designing · Level 1, Task 2

[Open site](https://oibsip-portfolio-as369.vercel.app) · [Implementation report](REPORT.md) · [Short preview](walkthrough.mp4)

## Objective

Present projects, skills and contact information in a five-page portfolio.

## Steps performed

1. Separated the introduction, projects, biography, skills and contact into individual pages.
2. Built shared navigation, different page layouts and links to the project repositories.
3. Checked the responsive grid, keyboard navigation and reduced-motion styling.

## Tools used

HTML5, CSS Grid, View Transitions, native disclosure controls.

## Outcome

Visitors can explore two projects and expand skill groups. The avatar is illustrative and the contact email is a placeholder.

## Project notes

Oasis Infobyte · Web Development and Designing · Level 1 · Task 2

Run `python -m http.server 8000` in this folder and visit http://localhost:8000. No build or dependencies are needed.

| Page | Design | Preview |
| --- | --- | --- |
| Home | Illustrated introduction | [Phone](screen390.jpg) · [Tablet](screen768.jpg) · [Desktop](screen1440.jpg) |
| Work | Alternating project layouts with GitHub links | [Work](work.jpg) |
| About | Portrait and personal background | [About](about.jpg) |
| Skills | Expandable technical disciplines | [Skills](skills.jpg) |
| Contact | GitHub and example email | [Contact](contact.jpg) |

[Watch the walkthrough](walkthrough.mp4)

HTML and CSS handle navigation and disclosure controls. Compatible browsers animate same-origin navigation with the View Transitions API. Other browsers use page entrance animations. Reduced-motion preferences disable movement.

Tested all five pages in Chromium at 11 viewport sizes from 320×568 to 2560×1440, including landscape and both sides of the 760px breakpoint.

The avatar is an illustration. Replace aagam@example.com in contact.html before accepting enquiries. The original typography and grid drew inspiration from [Jack Noel on Framer](https://www.framer.com/marketplace/templates/jack-noel/).
