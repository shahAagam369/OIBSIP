# Degrees — Temperature Converter

**OIBSIP_WebDevelopment_3** · Web Development and Designing · Level 1, Task 3

[Open site](https://oibsip-degrees-as369.vercel.app) · [Implementation report](REPORT.md) · [Short preview](walkthrough.mp4)

## Objective

Convert temperatures between Celsius, Fahrenheit and Kelvin while rejecting invalid values.

## Steps performed

1. Created a labelled numeric entry with unit selection and a sign toggle.
2. Validated the original scale before conversion and calculated through Celsius.
3. Checked empty input, negative values, decimal commas and all three absolute-zero limits.

## Tools used

HTML5, CSS, vanilla JavaScript, Constraint Validation API.

## Outcome

The tool shows all three scales to two decimals and clears stale results when input changes.

## Project notes

Aagam Shah · Oasis Infobyte · Web Development and Designing · Level 1, Task 3

Open index.html in a browser. The app runs offline with HTML, CSS and vanilla JavaScript.

Enter a number, choose Celsius, Fahrenheit or Kelvin and press Convert or Enter. The sign button supports mobile keyboards without a minus key. A decimal point or comma is accepted. Editing the input clears old results immediately.

## Calculation

The app normalizes the input to Celsius before computing Fahrenheit (C × 1.8 + 32) and Kelvin (C + 273.15). Only the displayed values are rounded. The input unit determines the lower bound so the exact limit is accepted before conversion.

## Browser checks

| Input | Celsius | Fahrenheit | Kelvin |
| --- | ---: | ---: | ---: |
| 0 °C | 0.00 | 32.00 | 273.15 |
| 212 °F | 100.00 | 212.00 | 373.15 |
| −40 °C | −40.00 | −40.00 | 233.15 |
| 0 K | −273.15 | −459.67 | 0.00 |

Chromium checks covered 11 viewport sizes, Enter submission, sign changes, decimal commas, invalid text, empty input and values at and below absolute zero in each scale.

[Phone](screen390.jpg) · [Tablet](screen768.jpg) · [Desktop](screen1440.jpg) · [Demo](walkthrough.mp4)

## Learning references

- [MDN — Client-side form validation](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/Form_validation)
- [Temperature Converter in JavaScript](https://www.youtube.com/watch?v=LWoGu5tSeig)
