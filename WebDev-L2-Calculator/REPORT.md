# Calculator — Implementation report

OIBSIP_WebDevelopment_4 · Level 2 / Task 1

Evaluate arithmetic expressions with precedence, keyboard access and a short calculation history.

## User flow

### Two displays

The expression line keeps earlier terms visible. The larger number shows the current input, and the receipt keeps previous results separate.

### Order of operations

For 5 plus 3 times 2, multiplication happens first. The result is 11. This case catches calculators that simply work from left to right.

### Division by zero

A zero divisor triggers a message. It does not add a failed expression to the calculation history or replace the earlier successful result.

### Recovering a calculation

Backspace clears the error, then entering 3 repairs the divisor. The receipt now has the corrected calculation alongside the earlier one.

## Implementation notes

### Signed terms

The evaluator accumulates one term at a time. Addition or subtraction finishes that term, while multiplication and division update it in place.

[View calculator.js](calculator.js#L28)

### Result precision

The calculator checks whether the answer is finite and limits the displayed precision. This keeps familiar decimal inputs readable.

[View calculator.js](calculator.js#L39)

### Receipt history

Each successful result becomes a new list item. The newest entry goes at the top, and the list retains at most 30 entries.

[View calculator.js](calculator.js#L51)

### Keyboard shortcuts

A map translates keyboard characters into keypad labels. Both input methods reach the same event handlers and calculation rules.

[View calculator.js](calculator.js#L113)

## Result and limitations

The calculator returns 11 for 5 + 3 × 2 and keeps up to 30 results until cleared or reloaded.

[View the project notes](README.md)
