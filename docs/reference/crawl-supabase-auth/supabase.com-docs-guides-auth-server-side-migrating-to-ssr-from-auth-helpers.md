---
source_url: https://supabase.com/docs/guides/auth/server-side/migrating-to-ssr-from-auth-helpers
fetched_at: 2027-01-02T13:08:51+00:00
---

For AI agents: the documentation index is at [llms.txt](https://supabase.com/docs/llms.txt). Guide pages have a markdown version at the same path with .md appended, before any query string or fragment.

[Skip to content](https://supabase.com/docs/guides/auth/server-side/migrating-to-ssr-from-auth-helpers#docs-content-container)

Updated Dec 23, 2026

# Migrate from Auth Helpers to SSR

The `@supabase/ssr` package takes the core concepts of the Auth Helpers and makes them available to any JavaScript framework. This page shows how to migrate from the Auth Helpers packages to `@supabase/ssr`.

## Replace the Supabase packages

Next.jsSvelteKitRemix

```
1npm uninstall @supabase/auth-helpers-nextjs
```

```
1npm uninstall @supabase/auth-helpers-sveltekit
```

```
1npm uninstall @supabase/auth-helpers-remix
```

```
1npm install @supabase/ssr
```

## Create a client

The `@supabase/ssr` package exports two functions for creating a [Supabase client](https://supabase.com/docs/reference/javascript/introduction). Use `createBrowserClient` in code that runs in the browser, and `createServerClient` in code that runs on the server.

For examples in your framework, see [Create a Supabase client for SSR](https://supabase.com/docs/guides/auth/server-side/creating-a-client). For more migration steps in Next.js, see [How to migrate from Supabase Auth Helpers to the SSR package](https://supabase.com/kb/troubleshooting/how-to-migrate-from-supabase-auth-helpers-to-ssr-package-5NRunM).

## Next steps

After you migrate, add a sign-in method or read how the session flows:

- [Password-based Auth](https://supabase.com/docs/guides/auth/passwords): sign users up and in with an email or phone number and a password.
- [Social sign-in](https://supabase.com/docs/guides/auth/social-sign-in): sign users in with an OAuth provider, such as Google or GitHub.
- [Advanced guide](https://supabase.com/docs/guides/auth/server-side/advanced-guide): learn how `@supabase/ssr` keeps the session in cookies, and how to cache responses safely behind a CDN.