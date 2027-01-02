# Pizza Delivery Full-Stack Application — Implementation report

OIBSIP_WebDevelopment_8 · Level 3 / Task 1

Connect customer ordering, staff fulfilment and ingredient inventory in one pizza delivery application.

## User flow

### The menu

The demo shows four house pizzas. Choosing a preset fills the builder with a starting recipe, which can still be changed before checkout.

### Customisation

The builder separates the base, sauce, cheese and vegetables. The final step accepts multiple toppings and updates the price as options change.

### Review before payment

The customer can check the recipe, price and delivery address before confirming. This walkthrough uses a simulated payment with no charge.

### Kitchen view

Staff can move an order from received to preparation and then dispatch. The preview stores sample orders locally. The server version uses MongoDB.

## Implementation notes

### Server pricing

The server checks the customer role and delivery address. It calculates the price from the ingredient list instead of trusting a total from the browser.

[View server.js](server.js#L282)

### Stock reservation

Each ingredient needs an available unit. A MongoDB transaction groups the reservations so one missing ingredient can stop the entire order.

[View server.js](server.js#L301)

### Payment confirmation

The server looks up the customer’s reservation and checks whether it was already paid. The connected test flow also verifies Razorpay payment details.

[View server.js](server.js#L328)

### Inventory alerts

The scheduled job compares counts against the configured thresholds. The local integration test writes the alert to a file mailbox. External email and Razorpay remain unverified.

[View server.js](server.js#L388)

## Result and limitations

The local test confirmed one stock deduction per order and a low-stock alert. The public preview is browser-only. SMTP delivery and Razorpay test checkout still need external verification.

[View the project notes](README.md)
