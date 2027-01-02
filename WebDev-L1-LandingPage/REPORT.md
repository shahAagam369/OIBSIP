# Landing Page — Implementation report

OIBSIP_WebDevelopment_1 · Level 1 / Task 1

Help first-time pottery students compare weekend workshops and enquire about a seat.

## User flow

### First impression

The first screen tells a beginner what they can make and where the studio is. The workshop button moves straight to the class list.

### Compare classes

Both options show a time, technique and fee. Someone choosing a Sunday class can see that it involves hand building rather than a wheel.

### After the class

The studio section explains why the piece stays behind. Open the collection question to find out when the finished pot will be ready.

### Enquiries

The footer gives a neighbourhood and visiting hours. The example address opens an email draft. A confirmed booking would require a separate service.

## Implementation notes

### Navigation

Each link uses a fragment identifier. The browser finds the matching section, so the links still work without JavaScript.

[View index.html](index.html#L13)

### Class selection

The class links use different email subjects. This small detail carries the visitor’s choice into the enquiry and saves them a step.

[View index.html](index.html#L28)

### Common questions

A summary works like a button inside a details element. The browser manages the open state and keyboard interaction for each question.

[View index.html](index.html#L43)

### Small screens

The media query replaces the side-by-side layout with a single column. Class information and the enquiry link stay in reading order.

[View style.css](style.css#L42)

## Result and limitations

Visitors can compare fees and times and open a prefilled email. The studio and email address are fictional.

[View the project notes](README.md)
