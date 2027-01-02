---
source_url: https://docs.stripe.com/payments/checkout
project: EstatePilot
category: docs-to-code
fetched_at: 2027-01-02T13:08:28+00:00
engine: local-fetch
---

[Skip to content](https://docs.stripe.com/payments/checkout#main-content)

[Overview](https://docs.stripe.com/payments)[Accept a payment](https://docs.stripe.com/payments/accept-a-payment)

Online payments

[Overview](https://docs.stripe.com/payments/online-payments)[Find your use case](https://docs.stripe.com/payments/use-cases/get-started)

[Use Payment Links](https://docs.stripe.com/payment-links)

Build a payments page

[Build an in-app integration](https://docs.stripe.com/payments/mobile)

[Use Managed Payments](https://docs.stripe.com/payments/managed-payments)

[Recurring payments](https://docs.stripe.com/recurring-payments)

[Process off-session payments](https://docs.stripe.com/payments/off-session-payments)

[Migrate legacy integrations](https://docs.stripe.com/payments/migrations)

In-person payments

[Overview](https://docs.stripe.com/terminal)[How Terminal works](https://docs.stripe.com/terminal/overview)[Availability](https://docs.stripe.com/terminal/payments/collect-card-payment/supported-card-brands)

[Readers](https://docs.stripe.com/terminal/payments/setup-reader)

[Encryption](https://docs.stripe.com/terminal/encryption)

[Ready-made apps](https://docs.stripe.com/terminal/payments/ready-made-apps)

[Custom integration](https://docs.stripe.com/terminal/designing-integration)

Payment methods

[Add payment methods](https://docs.stripe.com/payments/payment-methods/overview)

[Manage payment methods](https://docs.stripe.com/payments/payment-methods/payment-method-support)

[Faster checkout with Link](https://docs.stripe.com/payments/link)

Payment operations

[Analytics](https://docs.stripe.com/payments/analytics)

[Balances and settlement time](https://docs.stripe.com/payments/balances)

[Compliance and security](https://docs.stripe.com/payments/compliance-and-security)

[Currencies](https://docs.stripe.com/currencies)

[Declines](https://docs.stripe.com/declines)

[Disputes](https://docs.stripe.com/disputes)

[Settlement and Payouts](https://docs.stripe.com/payouts)

[Receipts](https://docs.stripe.com/receipts)[Refunds and cancellations](https://docs.stripe.com/refunds)

Advanced integrations

[Elements with Payment Intents](https://docs.stripe.com/payments/advanced)

[Custom payment flows](https://docs.stripe.com/payments/more-payment-scenarios)

[Flexible acquiring](https://docs.stripe.com/payments/flexible-payments)

[Multiprocessor orchestration](https://docs.stripe.com/payments/orchestration)

Beyond payments

[Incorporate your company](https://docs.stripe.com/atlas)

Fundraising

[Agentic commerce](https://docs.stripe.com/agentic-commerce)

[Financial Connections](https://docs.stripe.com/financial-connections)

[Climate](https://docs.stripe.com/climate)

France

English (United States)

# Build a payments page

## Create a payments page with a full page, an embedded form, or Elements using the Checkout Sessions API.

Ask about this page

Copy for LLM

View as Markdown

Set up agent

Accept payments on your website

Accept one-time and subscription payments from more than 125 local payment methods.

[Start building your checkout integration](https://docs.stripe.com/checkout/quickstart)

![](https://b.stripecdn.com/docs-statics-srv/assets/checkout-ui-breakdown.c80c7d5de0ab96ef9ad7e3d6f160f237.png)

## Stripe Checkout

Stripe Checkout integrations use the Checkout Sessions API with one of three payment UIs: full page, embedded form, or Elements. The following images highlight which parts of the checkout UI Stripe hosts for each option.

To build and manage these integrations, use [Checkout studio](https://docs.stripe.com/payments/checkout-studio).

![Full page](https://b.stripecdn.com/docs-statics-srv/assets/checkout-hosted-hover.6ee5a154986ffc216c034a47b7b0d65e.png)

[Full page](https://docs.stripe.com/checkout/quickstart): Customers enter their payment details in a fully-featured payment page, either embedded on your site or via a redirect to a Stripe-hosted page.

![Embedded form](https://b.stripecdn.com/docs-statics-srv/assets/checkout-form-hover.31c41716c4857e5e01f77978530fc573.png)

[Embedded form](https://docs.stripe.com/checkout/form/quickstart): Customers enter their payment details in an embedded form on your site without redirection.

![Elements](https://b.stripecdn.com/docs-statics-srv/assets/checkout-elements-hover.28148f5be39600e85ef4784ab9e873e7.png)

[Elements](https://docs.stripe.com/payments/quickstart): Build a fully customized payment page using Stripe Elements UI components.

|  | [FULL PAGE](https://docs.stripe.com/payments/accept-a-payment?payment-ui=checkout&ui=stripe-hosted) Recommended | [EMBEDDED FORM](https://docs.stripe.com/payments/checkout/how-checkout-works?payment-ui=checkout-form) | [ELEMENTS](https://docs.stripe.com/payments/quickstart) |
| --- | --- | --- | --- |
| **API** | [Checkout Sessions](https://docs.stripe.com/api/checkout/sessions) | [Checkout Sessions](https://docs.stripe.com/api/checkout/sessions) | [Checkout Sessions](https://docs.stripe.com/api/checkout/sessions) |
| **Feature list** | Built-in UI support for Billing, Tax, Adaptive Pricing, Stripe Managed Payments, Link, dynamic payment methods, Surcharging, Split-tender | Built-in UI support for Billing, Tax, Adaptive Pricing, Stripe Managed Payments, Link, dynamic payment methods, Surcharging | Built-in UI support for Adaptive Pricing, Link, dynamic payment methods |
| **Order summary** | Includes full order summary with subtotals (including tax and shipping costs), cross-sells & upsells, free trials, discounts and promo codes | Limited order summary with subtotals (including tax and shipping costs), discounts and promo codes | No order summary |
| **Ongoing maintenance required** | Low | Some | Most |
| **Hosting** | Hosted or Embedded | Embedded | Embedded |
| **Complexity** | Low | Some | Most |
| **Customization** | 15 configurable settings via brand settings | 70 configurable settings via the Appearance API | Full CSS customization via the Appearance API |

To build a custom payment flow with Elements and the Payment Intents API instead, see [Elements with Payment Intents](https://docs.stripe.com/payments/advanced). To decide which API fits your integration, [compare the Checkout Sessions and Payment Intents APIs](https://docs.stripe.com/payments/checkout-sessions-and-payment-intents-comparison).

## Customize checkout

Customize the look and feel

Customize the appearance and behavior of the checkout flow.

Collect additional information

Collect shipping details and other customer information during checkout.

Collect taxes

Collect taxes for one-time payments in Stripe Checkout.

Dynamically update checkout

Make updates while your customer checks out.

Extend checkout with custom components

Add custom components to your payment form.

Add trials, discounts, and upsells

Add promotions, such as trials, discounts, and optional items.

## Change when and how you collect payment

Set up subscriptions

Create a subscription with recurring payments for your customers.

Set up future payments

Save your customers’ payment details to charge them later.

Save payment details during payment

Accept a payment and save your customer’s payment details for future purchases.

Let customers pay in their local currency

Use Adaptive Pricing to allow customers to pay in their local currency.

Set up Managed Payments

Let Stripe handle sales tax and VAT compliance in more than 80 countries, including customer support, and help with fraud and disputes.

## Manage your business

Manage your product catalog

Handle your inventory and fulfillment with Checkout.

Migrate payment methods to the Dashboard

Migrate the management of your payment methods to the Dashboard.

After the payment

Customize the post-payment checkout process.