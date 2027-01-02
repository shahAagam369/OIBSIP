# Temperature Converter Website — Implementation report

OIBSIP_WebDevelopment_3 · Level 1 / Task 3

Convert temperatures between Celsius, Fahrenheit and Kelvin while rejecting invalid values.

## User flow

### Starting value

The converter opens at 25 degrees Celsius. Showing every scale together makes it easy to compare a result without switching the destination unit.

### Where scales meet

Enter minus 40 and choose Celsius. The Fahrenheit value also reads minus 40, making this a useful test for the arithmetic.

### A physical limit

An input of minus 0.01 Kelvin is below absolute zero. The app explains the limit and clears previous results to prevent confusion.

### Reverse conversion

Changing the source to Fahrenheit changes the meaning of the number. At 212 degrees Fahrenheit, the expected readings are 100 Celsius and 373.15 Kelvin.

## Implementation notes

### Reading the input

The input accepts either a comma or a point as the decimal separator. Validation checks the whole string before allowing a calculation.

[View converter.js](converter.js#L7)

### Feedback

The error message belongs to the input. While the user edits the number, old results disappear until the next valid conversion.

[View converter.js](converter.js#L16)

### One reference scale

The calculation normalises through Celsius. This keeps all three outputs consistent and avoids six separate conversion routines.

[View converter.js](converter.js#L30)

### Keyboard and touch

The form handles Enter and the Convert button through the same event. A separate sign control helps on mobile keyboards without a minus key.

[View converter.js](converter.js#L42)

## Result and limitations

The tool shows all three scales to two decimals and clears stale results when input changes.

[View the project notes](README.md)
