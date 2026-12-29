# Summa 01 — Calculator

Aagam Shah · Oasis Infobyte · Web Development and Designing · Level 2, Task 1

Open index.html directly in any modern browser. No installation or network connection is required.

## Controls

Use the keypad or type digits, a decimal point and +, -, * or /. Press Enter or = for the result. Use ± to change the sign of the current number, Backspace or Delete to edit, and C or Escape to start over. After division by zero, press Backspace and enter a new divisor.

The receipt keeps up to 30 successful calculations in memory. Clear history or reload the page to discard them.

## Implementation

HTML buttons use JavaScript event listeners and a four-column CSS grid. The calculator accumulates signed terms, handling multiplication and division before addition and subtraction. It never executes input as code. Inputs accept up to 12 digits. Results use JavaScript floating-point arithmetic rounded to 12 significant digits.

## Checks

| Keys | Expected |
| --- | --- |
| 5 + 3 × 2 = | 11 |
| 0.1 + 0.2 = | 0.3 |
| 12 ÷ 3 ÷ 2 = | 2 |
| 2 + 3 = × 4 = | 20 |
| 1 ÷ 0 = | Cannot divide by 0 |

Tested in Chromium with simulated touch, keyboard entry and 11 viewport sizes from 320×568 to 2560×1440. The receipt moves below the keypad on narrow screens.

[Phone](screen390.jpg) · [Tablet](screen768.jpg) · [Desktop](screen1440.jpg) · [Walkthrough](walkthrough.mp4)
