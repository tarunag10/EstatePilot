---
source_url: https://supabase.com/docs/guides/auth
project: EstatePilot
category: docs-to-code
fetched_at: 2027-01-02T13:08:28+00:00
engine: local-fetch
---

For AI agents: the documentation index is at [llms.txt](https://supabase.com/docs/llms.txt). Guide pages have a markdown version at the same path with .md appended, before any query string or fragment.

[Skip to content](https://supabase.com/docs/guides/auth#docs-content-container)

Updated Nov 11, 2026

# Auth

Use Supabase to authenticate and authorize your users.

Supabase Auth makes it easy to implement authentication and authorization in your app. We provide client SDKs, API endpoints, and [pre-built web UI components](https://supabase.com/library?category=Authentication) to help you create and manage users.

Your users can use many popular Auth methods, including [password](https://supabase.com/docs/guides/auth/passwords), [magic link](https://supabase.com/docs/guides/auth/auth-email-passwordless#with-magic-link), [one-time password (OTP)](https://supabase.com/docs/guides/auth/auth-email-passwordless#with-otp), [social sign-in](https://supabase.com/docs/guides/auth/social-sign-in), and [single sign-on (SSO)](https://supabase.com/docs/guides/auth/enterprise-sso).

## About authentication and authorization

Authentication and authorization are the core responsibilities of any Auth system.

- **Authentication** means checking that a user is who they say they are.
- **Authorization** means checking what resources a user is allowed to access.

Supabase Auth uses [JSON Web Tokens (JWTs)](https://supabase.com/docs/guides/auth/jwts) for authentication. For a complete reference of all JWT fields, see the [JWT Fields Reference](https://supabase.com/docs/guides/auth/jwt-fields). Auth integrates with Supabase's database features, making it easy to use [Row Level Security (RLS)](https://supabase.com/docs/guides/database/postgres/row-level-security) for authorization.

## The Supabase ecosystem

You can use Supabase Auth as a standalone product, but it's also built to integrate with the Supabase ecosystem.

Auth uses your project's Postgres database under the hood, storing user data and other Auth information in a special schema. You can connect this data to your own tables using triggers and foreign key references.

Auth also enables access control to your database's automatically generated [REST API](https://supabase.com/docs/guides/api). When using Supabase SDKs, your data requests are automatically sent with the user's Auth Token. The Auth Token scopes database access on a row-by-row level when used along with [RLS policies](https://supabase.com/docs/guides/database/postgres/row-level-security).

## Get started

Start here if you're new to Supabase Auth:

- Auth with email and password

  Sign up and sign in users with email and password.
- Server-side rendering

  Create a Supabase client for SSR frameworks like Next.js and SvelteKit.
- Which package to use

  supabase-js vs @supabase/ssr vs @supabase/server — which to use on the server.
- Row Level Security

  Use RLS policies to authorize data access from the client.

## Providers

Supabase Auth works with many popular Auth methods, including social sign-in and phone sign-in with third-party providers. See the following sections for a list of supported third-party providers.

### Social sign-in

- ![](https://supabase.com/docs/img/icons/apple-icon.svg)

  Apple
- ![](https://supabase.com/docs/img/icons/microsoft-icon.svg)

  Azure (Microsoft)
- ![](https://supabase.com/docs/img/icons/bitbucket-icon.svg)

  Bitbucket
- ![](https://supabase.com/docs/img/icons/discord-icon.svg)

  Discord
- ![](https://supabase.com/docs/img/icons/facebook-icon.svg)

  Facebook
- ![](https://supabase.com/docs/img/icons/figma-icon.svg)

  Figma
- ![](https://supabase.com/docs/img/icons/github-icon-light.svg)![](https://supabase.com/docs/img/icons/github-icon.svg)

  GitHub
- ![](https://supabase.com/docs/img/icons/gitlab-icon.svg)

  GitLab
- ![](https://supabase.com/docs/img/icons/google-icon.svg)

  Google
- ![](https://supabase.com/docs/img/icons/kakao-icon.svg)

  Kakao
- ![](https://supabase.com/docs/img/icons/keycloak-icon.svg)

  Keycloak
- ![](https://supabase.com/docs/img/icons/linkedin-icon.svg)

  LinkedIn
- ![](https://supabase.com/docs/img/icons/notion-icon.svg)

  Notion
- ![](https://supabase.com/docs/img/icons/slack-icon.svg)

  Slack
- ![](https://supabase.com/docs/img/icons/spotify-icon.svg)

  Spotify
- ![](https://supabase.com/docs/img/icons/twitter-icon-light.svg)![](https://supabase.com/docs/img/icons/twitter-icon.svg)

  Twitter
- ![](https://supabase.com/docs/img/icons/twitch-icon.svg)

  Twitch
- ![](https://supabase.com/docs/img/icons/workos-icon.svg)

  WorkOS
- ![](https://supabase.com/docs/img/icons/zoom-icon.svg)

  Zoom

To add a provider that isn't listed, use [Custom OAuth/OIDC Providers](https://supabase.com/docs/guides/auth/custom-oauth-providers). It works with any OAuth2 or OIDC-compatible identity provider.

### Phone sign-in

- ![](https://supabase.com/docs/img/icons/messagebird-icon.svg)

  MessageBird
- ![](https://supabase.com/docs/img/icons/twilio-icon.svg)

  Twilio
- ![](https://supabase.com/docs/img/icons/vonage-icon-light.svg)![](https://supabase.com/docs/img/icons/vonage-icon.svg)

  Vonage

## Pricing

Charges apply to Monthly Active Users (MAU), Monthly Active Third-Party Users (Third-Party MAU), and Monthly Active SSO Users (SSO MAU) and Advanced MFA Add-ons. For a detailed breakdown of how these charges are calculated, refer to the following pages.

- [**Pricing MAU**: How MAU usage is measured and billed.](https://supabase.com/docs/guides/platform/manage-your-usage/monthly-active-users)
- [**Pricing Third-Party MAU**: How third-party auth MAU is measured and billed.](https://supabase.com/docs/guides/platform/manage-your-usage/monthly-active-users-third-party)
- [**Pricing SSO MAU**: How SSO MAU usage is measured and billed.](https://supabase.com/docs/guides/platform/manage-your-usage/monthly-active-users-sso)
- [**Advanced MFA - Phone**: How Advanced MFA Phone add-on usage is measured and billed.](https://supabase.com/docs/guides/platform/manage-your-usage/advanced-mfa-phone)

## Next steps

Once you've covered the basics, these guides help with other use cases and features:

- Email (Magic link or OTP)

  Sign up and sign in users with a Magic Link or email OTP instead of a password.
- Enterprise SSO

  Add Single Sign-On for enterprise applications with SAML 2.0.
- User sessions

  Control session lifetime, refresh tokens, and multi-device sign-in behavior.
- Third-party auth

  Use Clerk, Auth0, Firebase Auth, Cognito, or WorkOS JWTs with Supabase APIs.
- Multi-factor authentication

  Add a second factor to user sign-in with TOTP or phone.
- JWTs

  Understand how Supabase Auth issues and validates JWTs.
- Auth Hooks

  Customize Auth behavior with Postgres functions at key lifecycle points.