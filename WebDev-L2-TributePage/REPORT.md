# Tribute Page — Implementation report

OIBSIP_WebDevelopment_5 · Level 2 / Task 2

Tell Marie Curie’s story through a historical portrait, a biography and a timeline.

## User flow

### The opening portrait

An archival image and one sentence introduce Marie Curie. The design uses the photograph as the starting point for the story.

### Reading the biography

The first paragraph asks why a mineral gave an unexpectedly strong reading. The element symbols connect that question to polonium and radium.

### A change of pace

A short quotation breaks up the biography and chronology. Its source reference takes the reader directly to the credits.

### Following the dates

The timeline pairs years with individual milestones. Readers can compare the 1903 physics prize with the 1911 chemistry prize.

## Implementation notes

### Chapter navigation

Section links let readers jump to the biography, chronology or references. The portrait also has a text description and a visible caption.

[View index.html](index.html#L12)

### Elements and text

Atomic numbers and symbols sit beside the narrative. The text stays in the document so it can wrap and scale across devices.

[View index.html](index.html#L28)

### Chronology

An ordered list preserves the sequence of events even without styling. A time element identifies the year associated with each milestone.

[View index.html](index.html#L49)

### Phone layout

The two-column sections stack at smaller widths. The timeline keeps a narrow year column to leave room for longer descriptions.

[View style.css](style.css#L43)

## Result and limitations

The page works offline with a local portrait. The sources section links to the original references.

[View the project notes](README.md)
