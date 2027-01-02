---
source_url: https://supabase.com/docs/guides/auth/server-side
fetched_at: 2027-01-02T13:08:51+00:00
---

For AI agents: the documentation index is at [llms.txt](https://supabase.com/docs/llms.txt). Guide pages have a markdown version at the same path with .md appended, before any query string or fragment.

[Skip to content](https://supabase.com/docs/guides/auth/server-side#docs-content-container)

Updated Dec 23, 2026

# Server-Side Rendering

How SSR works with Supabase Auth.

SSR frameworks move rendering and data fetches to the server, to reduce client bundle size and execution time.

Supabase Auth is fully compatible with SSR. You need to make a few changes to the configuration of your [Supabase client](https://supabase.com/docs/reference/javascript/introduction), to store the user session in cookies instead of local storage. After setting up your Supabase client, follow the instructions for any flow in the How-To guides.

Make sure to use the PKCE flow instructions where those differ from the implicit flow instructions. If no difference is mentioned, don't worry about this.

## `@supabase/ssr`

Use the [`@supabase/ssr`](https://www.npmjs.com/package/@supabase/ssr) package to set up the Supabase client. Any release of the package earlier than version 1.0 might include breaking changes.

The package's source code is in the [`supabase/ssr`](https://github.com/supabase/ssr) GitHub repository. Each version's changes are listed in the repository's [GitHub releases](https://github.com/supabase/ssr/releases) and [changelog](https://github.com/supabase/ssr/blob/main/CHANGELOG.md). Neither labels breaking changes separately. Before you upgrade, read the entries for every version from the one you use up to the one you install.

## Framework quickstarts

![](https://supabase.com/docs/img/icons/nextjs-icon.svg)

Next.js

Automatically configure Supabase in Next.js to use cookies, making your user and their session available on the client and server.

![](https://supabase.com/docs/img/icons/svelte-icon.svg)

SvelteKit

Automatically configure Supabase in SvelteKit to use cookies, making your user and their session available on the client and server.