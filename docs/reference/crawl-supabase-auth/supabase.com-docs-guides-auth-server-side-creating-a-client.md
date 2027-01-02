---
source_url: https://supabase.com/docs/guides/auth/server-side/creating-a-client
fetched_at: 2027-01-02T13:08:51+00:00
---

For AI agents: the documentation index is at [llms.txt](https://supabase.com/docs/llms.txt). Guide pages have a markdown version at the same path with .md appended, before any query string or fragment.

[Skip to content](https://supabase.com/docs/guides/auth/server-side/creating-a-client#docs-content-container)

Updated Dec 23, 2026

# Create a Supabase client for SSR

Learn how to configure your Supabase client to use cookies. Your app can then render on the server with the user already signed in.

Server-Side Rendering (SSR) with Supabase requires cookie-based session storage. The `@supabase/ssr` package handles this for JavaScript and TypeScript applications.

Use this guide to:

1. [Install the packages](https://supabase.com/docs/guides/auth/server-side/creating-a-client#install).
2. [Set environment variables](https://supabase.com/docs/guides/auth/server-side/creating-a-client#set-environment-variables).
3. [Create a client](https://supabase.com/docs/guides/auth/server-side/creating-a-client#create-a-client) for your framework.

Refer to these reference sections to make better decisions about verifying users and caching responses:

- [Choosing an auth method](https://supabase.com/docs/guides/auth/server-side/creating-a-client#choosing-an-auth-method), before you write code that checks who the user is.
- [Caching considerations](https://supabase.com/docs/guides/auth/server-side/creating-a-client#caching-considerations), if you deploy behind a CDN or use Incremental Static Regeneration (ISR).

## Install

Install the `@supabase/supabase-js` and `@supabase/ssr` packages:

npmyarnpnpm

```
1npm install @supabase/supabase-js @supabase/ssr
```

```
1yarn add @supabase/supabase-js @supabase/ssr
```

```
1pnpm add @supabase/supabase-js @supabase/ssr
```

The examples on this page need `@supabase/ssr` v0.10.0 or later. The Astro, Remix, Nuxt, React Router, and Hono examples call `parseCookieHeader`, and they need v0.12.2 or later to pass type checking. Each `@supabase/ssr` version needs a minimum `@supabase/supabase-js` version: v2.100.1 or later for v0.10.0, and v2.110.5 or later for v0.12.2.

If your project already has these packages, upgrade both together. `@supabase/ssr` releases might include breaking changes, so first read the changes for each version between yours and the one you install, as [Server-Side Rendering](https://supabase.com/docs/guides/auth/server-side#supabasessr) describes. Running the install command again might keep the version range in your `package.json`, so these commands add `@latest`:

npmyarnpnpm

```
1npm install @supabase/supabase-js@latest @supabase/ssr@latest
```

```
1yarn add @supabase/supabase-js@latest @supabase/ssr@latest
```

```
1pnpm add @supabase/supabase-js@latest @supabase/ssr@latest
```

## Set environment variables

Create a `.env.local` file in the project root directory. In the file, set the project's Supabase URL and Key:

### Get API details

To interact with data in database tables, you use the client libraries that wrap [the auto-generated Data API endpoints](https://supabase.com/docs/guides/api), authenticating using the Project URL and key from [the project **Connect** dialog](https://supabase.com/dashboard/project/_?showConnect=true&connectTab=frameworks&framework=nextjs).

Project URL

project: No project found

Publishable key

project: No project found

See [API keys](https://supabase.com/docs/guides/getting-started/api-keys) for a full explanation of all key types, their uses, and where to find them.

Next.jsSvelteKitAstroRemixNuxtReact RouterExpressHonoTanStack Start

.env.local

```
1NEXT_PUBLIC_SUPABASE_URL=supabase_project_url2NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=supabase_publishable_key
```

.env.local

```
1PUBLIC_SUPABASE_URL=supabase_project_url2PUBLIC_SUPABASE_PUBLISHABLE_KEY=supabase_publishable_key
```

.env

```
1PUBLIC_SUPABASE_URL=supabase_project_url2PUBLIC_SUPABASE_PUBLISHABLE_KEY=supabase_publishable_key
```

.env

```
1SUPABASE_URL=supabase_project_url2SUPABASE_PUBLISHABLE_KEY=supabase_publishable_key
```

.env

```
1NUXT_PUBLIC_SUPABASE_URL=supabase_project_url2NUXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=supabase_publishable_key
```

In `nuxt.config.ts`, map these public env vars into runtime config keys used by the examples below:

nuxt.config.ts

```
1export default defineNuxtConfig({2  runtimeConfig: {3    public: {4      // These defaults will be overridden by NUXT_PUBLIC_SUPABASE_URL and5      // NUXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY environment variables at runtime.6      supabaseUrl: '',7      supabasePublishableKey: '',8    },9  },10})
```

.env

```
1SUPABASE_URL=supabase_project_url2SUPABASE_PUBLISHABLE_KEY=supabase_publishable_key
```

.env

```
1SUPABASE_URL=supabase_project_url2SUPABASE_PUBLISHABLE_KEY=supabase_publishable_key
```

Install [dotenv](https://www.npmjs.com/package/dotenv):

npmyarnpnpm

```
1npm install dotenv
```

```
1yarn add dotenv
```

```
1pnpm add dotenv
```

Then load the file before you read any variable from it. Put this on the first line of your entry point, above every other import:

app.js

```
1require('dotenv').config()
```

.env

```
1SUPABASE_URL=supabase_project_url2SUPABASE_PUBLISHABLE_KEY=supabase_publishable_key
```

.env.local

```
1VITE_SUPABASE_URL=supabase_project_url2VITE_SUPABASE_PUBLISHABLE_KEY=supabase_publishable_key
```

## Create a client

You need setup code to configure a Supabase client to use cookies. Once you have the utility code, you can use the `createClient` utility functions to get a properly configured Supabase client.

Use the browser client in code that runs on the browser, and the server client in code that runs on the server.

Before you write code that checks who the user is, see [Choosing an auth method](https://supabase.com/docs/guides/auth/server-side/creating-a-client#choosing-an-auth-method).

Next.jsSvelteKitAstroRemixNuxtReact RouterExpressHonoTanStack Start

### Write utility functions to create Supabase clients

To access Supabase from a Next.js app, you need 2 types of Supabase clients:

1. **Client Component client** - To access Supabase from Client Components, which run in the browser.
2. **Server Component client** - To access Supabase from Server Components, Server Actions, and Route Handlers, which run only on the server.

Since Next.js Server Components can't write cookies, you need a [Proxy](https://nextjs.org/docs/app/getting-started/proxy) to refresh expired Auth tokens and store them.

On Next.js 15 and earlier, a `proxy.ts` file is never called, so sessions never refresh and users get signed out. Next.js renamed this file in version 16. Before that, it's `middleware.ts` and the function is `export async function middleware`. The Supabase code inside it is the same either way.

The Proxy is responsible for:

1. Refreshing the Auth token by calling `supabase.auth.getClaims()`.
2. Passing the refreshed Auth token to Server Components, so they don't attempt to refresh the same token themselves. It is what keeps users signed in. This is accomplished with `request.cookies.set`.
3. Passing the refreshed Auth token to the browser, so it replaces the old token. This is accomplished with `response.cookies.set`.

**What does the `cookies` object do?**

The cookies object lets the Supabase client know how to access the cookies, so it can read and write the user session data. To make `@supabase/ssr` framework-agnostic, the cookies methods aren't hard-coded. These utility functions adapt `@supabase/ssr`'s cookie handling for Next.js.

`setAll` is called whenever the library needs to write cookies, for example after a token refresh. It receives two arguments: the array of cookies to set, and a `headers` object with the cache headers `Cache-Control`, `Expires`, and `Pragma`.

In the Proxy, apply these cache headers to the response. Without them, a CDN might cache the response and leak the session to other users.

Server Components can't write cookies or headers. The `setAll` in `lib/supabase/server.ts` skips the headers and wraps its cookie writes in a try/catch that discards the error. The Proxy runs on every request that its matcher covers. When the Proxy refreshes the session, it writes the new cookies and cache headers to the response.

**Do I need to create a new client for every route?**

Yes. Creating a Supabase client is lightweight:

- On the server, it configures a `fetch` call. Create a new server client for every request to your server, because the client needs the cookies from that request.
- In the browser, `createBrowserClient` uses a singleton pattern, so you create only one instance, no matter how many times you call your `createClient` function.

**Why does refreshing in two places sign users out?**

A refresh token can generally be used only once, with two exceptions. Supabase allows a short window in which the same token can be presented again, which covers the normal SSR round trip. It also returns the active token when the parent of the active token is presented, which covers a client that never received the previous response. A reuse attempt that matches neither exception revokes the whole session.

This is hard to trace, because it looks like users being signed out at random rather than an error in your code.

See [refresh token reuse detection](https://supabase.com/docs/guides/auth/sessions#what-is-refresh-token-reuse-detection-and-what-does-it-protect-from).

Create a `lib/supabase` folder at the root of your project, or inside the `./src` folder if you are using one, with a file for each type of client. Then copy the lib utility functions for each client type.

lib/supabase/client.tslib/supabase/server.ts

```
1import { createBrowserClient } from '@supabase/ssr'23export function createClient() {4  return createBrowserClient(5    process.env.NEXT_PUBLIC_SUPABASE_URL!,6    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!7  )8}
```

[View source](https://github.com/supabase/supabase/blob/462db7f633755ee69a5ea0c7d5f1d2268389cd3a/examples/auth/nextjs/lib/supabase/client.ts)

```
1import { createServerClient } from '@supabase/ssr'2import { cookies } from 'next/headers'34export async function createClient() {5  const cookieStore = await cookies()67  return createServerClient(8    process.env.NEXT_PUBLIC_SUPABASE_URL!,9    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,10    {11      cookies: {12        getAll() {13          return cookieStore.getAll()14        },15        setAll(cookiesToSet, _headers) {16          try {17            cookiesToSet.forEach(({ name, value, options }) =>18              cookieStore.set(name, value, options)19            )20          } catch {21            // The `setAll` method was called from a Server Component.22            // This can be ignored if you have a proxy refreshing23            // user sessions.24          }25        },26      },27    }28  )29}
```

[View source](https://github.com/supabase/supabase/blob/462db7f633755ee69a5ea0c7d5f1d2268389cd3a/examples/auth/nextjs/lib/supabase/server.ts)

### Hook up proxy

Create the `proxy.ts` file at the same level as your `app` or `pages` folder. That's the root of your project, or the `./src` folder if you use one. On Next.js 15 and earlier, put `middleware.ts` in the same place. Next.js doesn't run the file from any other location, and shows no error.

The code adds a [matcher](https://nextjs.org/docs/app/api-reference/file-conventions/proxy#matcher) so the Proxy doesn't run on routes that don't access Supabase.

Return the `supabaseResponse` object that `setAll` last built. An earlier response doesn't carry the refreshed cookies, so the user is signed out on the next request.

When you need to return a different response, copy the cookies and the cache headers onto it first:

```
1const myNewResponse = NextResponse.next({ request })2myNewResponse.cookies.setAll(supabaseResponse.cookies.getAll())3for (const header of ['cache-control', 'expires', 'pragma']) {4  const value = supabaseResponse.headers.get(header)5  if (value) myNewResponse.headers.set(header, value)6}7return myNewResponse
```

Anyone can forge the session cookie, so trusting it without verification lets an attacker render another user's page. Always use `supabase.auth.getClaims()` to protect pages and user data.

*Never* trust `supabase.auth.getSession()` inside server code such as Proxy. It reads the session out of the cookie without revalidating it.

`getClaims()` verifies the token's signature on every call. On projects with asymmetric signing keys, the default for new projects, it verifies locally against a cached copy of the project's public keys. On projects still using a symmetric secret, it calls the Auth server instead. Either way the claims come from a token the server has verified rather than from whatever the cookie says.

proxy.tslib/supabase/proxy.ts

```
1import { type NextRequest } from 'next/server'2import { updateSession } from '@/lib/supabase/proxy'34export async function proxy(request: NextRequest) {5  return await updateSession(request)6}78export const config = {9  matcher: [10    /*11     * Match all request paths except for the ones starting with:12     * - _next/static (static files)13     * - _next/image (image optimization files)14     * - favicon.ico (favicon file)15     * Feel free to modify this pattern to include more paths.16     */17    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',18  ],19}
```

[View source](https://github.com/supabase/supabase/blob/462db7f633755ee69a5ea0c7d5f1d2268389cd3a/examples/auth/nextjs/proxy.ts)

```
1import { createServerClient } from '@supabase/ssr'2import { NextResponse, type NextRequest } from 'next/server'34export async function updateSession(request: NextRequest) {5  let supabaseResponse = NextResponse.next({6    request,7  })89  // With Fluid compute, don't put this client in a global environment10  // variable. Always create a new one on each request.11  const supabase = createServerClient(12    process.env.NEXT_PUBLIC_SUPABASE_URL!,13    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,14    {15      cookies: {16        getAll() {17          return request.cookies.getAll()18        },19        setAll(cookiesToSet, headers) {20          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))21          supabaseResponse = NextResponse.next({22            request,23          })24          cookiesToSet.forEach(({ name, value, options }) =>25            supabaseResponse.cookies.set(name, value, options)26          )27          Object.entries(headers).forEach(([key, value]) =>28            supabaseResponse.headers.set(key, value)29          )30        },31      },32    }33  )3435  // Do not run code between createServerClient and36  // supabase.auth.getClaims(). A simple mistake could make it very hard to debug37  // issues with users being randomly logged out.3839  // IMPORTANT: If you remove getClaims() and you use server-side rendering40  // with the Supabase client, your users may be randomly logged out.41  const { data } = await supabase.auth.getClaims()4243  const user = data?.claims4445  if (46    !user &&47    !request.nextUrl.pathname.startsWith('/login') &&48    !request.nextUrl.pathname.startsWith('/auth')49  ) {50    // no user, potentially respond by redirecting the user to the login page51    const url = request.nextUrl.clone()52    url.pathname = '/login'53    return NextResponse.redirect(url)54  }5556  // IMPORTANT: You *must* return the supabaseResponse object as it is. If you're57  // creating a new response object with NextResponse.next() make sure to:58  // 1. Pass the request in it, like so:59  //    const myNewResponse = NextResponse.next({ request })60  // 2. Copy over the cookies, like so:61  //    myNewResponse.cookies.setAll(supabaseResponse.cookies.getAll())62  // 3. Change the myNewResponse object to fit your needs, but avoid changing63  //    the cookies!64  // 4. Finally:65  //    return myNewResponse66  // If this is not done, you may be causing the browser and server to go out67  // of sync and terminate the user's session prematurely!6869  return supabaseResponse70}
```

[View source](https://github.com/supabase/supabase/blob/462db7f633755ee69a5ea0c7d5f1d2268389cd3a/examples/auth/nextjs/lib/supabase/proxy.ts)

### Congratulations

To recap, you've:

- Called Supabase from a Server Action.
- Called Supabase from a Server Component.
- Set up a Supabase client utility to call Supabase from a Client Component. You can use this if you need to call Supabase from a Client Component, for example to set up a realtime subscription.
- Set up Proxy to automatically refresh the Supabase Auth session.

You can now use any Supabase feature from your client or server code.

### Set up server-side hooks

Set up server-side hooks in `src/hooks.server.ts`. The hooks:

- Create a request-specific Supabase client, using the user credentials from the request cookie. This client is used for server-only code.
- Check user authentication.
- Guard protected pages.

src/hooks.server.ts

```
1import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY } from '$env/static/public'2import { createServerClient } from '@supabase/ssr'3import type { Handle } from '@sveltejs/kit'45export const handle: Handle = async ({ event, resolve }) => {6  event.locals.supabase = createServerClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY, {7    cookies: {8      getAll() {9        return event.cookies.getAll()10      },11      setAll(cookiesToSet, headers) {12        /**13         * Note: You have to add the `path` variable to the14         * set and remove method due to sveltekit's cookie API15         * requiring this to be set, setting the path to `/`16         * will replicate previous/standard behavior (https://kit.svelte.dev/docs/types#public-types-cookies)17         */18        cookiesToSet.forEach(({ name, value, options }) =>19          event.cookies.set(name, value, { ...options, path: '/' })20        )21        if (Object.keys(headers).length > 0) {22          event.setHeaders(headers)23        }24      },25    },26  })2728  return resolve(event, {29    filterSerializedResponseHeaders(name) {30      return name === 'content-range' || name === 'x-supabase-api-version'31    },32  })33}
```

[View source](https://github.com/supabase/supabase/blob/462db7f633755ee69a5ea0c7d5f1d2268389cd3a/examples/auth/sveltekit/src/hooks.server.ts)

To prevent TypeScript errors, add type definitions for the new event.locals properties.

src/app.d.ts

```
1import type { SupabaseClient } from '@supabase/supabase-js'2import type { Database } from './database.types'34declare global {5  namespace App {6    // interface Error {}7    interface Locals {8      supabase: SupabaseClient<Database>9    }10    // interface PageState {}11    // interface Platform {}12  }13}1415export {}
```

[View source](https://github.com/supabase/supabase/blob/462db7f633755ee69a5ea0c7d5f1d2268389cd3a/examples/auth/sveltekit/src/app.d.ts)

### Create a Supabase client in your root layout

Create a Supabase client in your root `+layout.ts`. This client can be used to access Supabase from the client or the server. In order to get access to the Auth token on the server, use a `+layout.server.ts` file to pass in the session from event.locals.

Page components can access the Supabase client from the `data` object using the `load` function.

src/routes/+layout.tssrc/routes/+layout.server.ts

```
1import { PUBLIC_SUPABASE_PUBLISHABLE_KEY, PUBLIC_SUPABASE_URL } from '$env/static/public'2import type { LayoutLoad } from './$types'3import { createBrowserClient, createServerClient, isBrowser } from '@supabase/ssr'45export const load: LayoutLoad = async ({ fetch, data, depends }) => {6  depends('supabase:auth')78  const supabase = isBrowser()9    ? createBrowserClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY, {10        global: {11          fetch,12        },13      })14    : createServerClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY, {15        global: {16          fetch,17        },18        cookies: {19          getAll() {20            return data.cookies21          },22        },23      })2425  /**26   * `getClaims` validates the JWT signature locally (for asymmetric keys) once27   * the relevant signing keys are available or cached, and returns the decoded28   * claims. While an initial or periodic network request may be required to29   * fetch or refresh keys, this is both faster and safer than `getSession`,30   * which does not validate the JWT.31   */32  const { data: claimsData, error } = await supabase.auth.getClaims()33  const claims = error ? null : claimsData?.claims3435  return { supabase, claims }36}
```

[View source](https://github.com/supabase/supabase/blob/462db7f633755ee69a5ea0c7d5f1d2268389cd3a/examples/auth/sveltekit/src/routes/+layout.ts)

```
1import type { LayoutServerLoad } from './$types'23export const load: LayoutServerLoad = async ({ cookies }) => {4  return {5    cookies: cookies.getAll(),6  }7}
```

[View source](https://github.com/supabase/supabase/blob/462db7f633755ee69a5ea0c7d5f1d2268389cd3a/examples/auth/sveltekit/src/routes/+layout.server.ts)

### Congratulations

To recap, you've:

- Set up server-side hooks to create a request-specific Supabase client and guard protected pages.
- Created a Supabase client in your root layout to use on both the client and server.

You can now use any Supabase feature from your client or server code.

### Configure Astro for SSR

Astro apps are static by default, so requests for data happen at build time rather than when a user requests a page. At build time there is no user, session, or cookie. Configure Astro for SSR if you want data fetched per request.

astro.config.mjs

```
1import { defineConfig } from 'astro/config'23export default defineConfig({4  output: 'server',5})
```

### Create the Supabase clients

ServerBrowserServer EndpointMiddleware

index.astro

```
1---2import { createServerClient, parseCookieHeader } from "@supabase/ssr";34const supabase = createServerClient(5  import.meta.env.PUBLIC_SUPABASE_URL,6  import.meta.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY,7  {8    cookies: {9      getAll() {10        return parseCookieHeader(Astro.request.headers.get('Cookie') ?? '')11      },12      setAll(cookiesToSet, headers) {13        cookiesToSet.forEach(({ name, value }) =>14          Astro.cookies.set(name, value))15        Object.entries(headers).forEach(([key, value]) =>16          Astro.response.headers.set(key, value)17        )18      },19    },20  }21);22---
```

index.astro

```
1<script>2  import { createBrowserClient } from "@supabase/ssr";34  const supabase = createBrowserClient(5    import.meta.env.PUBLIC_SUPABASE_URL,6    import.meta.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY7  );8</script>
```

route.ts

```
1import { createServerClient, parseCookieHeader } from '@supabase/ssr'2import type { APIContext } from 'astro'34export async function GET(context: APIContext) {5  const responseHeaders = new Headers()67  const supabase = createServerClient(8    import.meta.env.PUBLIC_SUPABASE_URL,9    import.meta.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY,10    {11      cookies: {12        getAll() {13          return parseCookieHeader(context.request.headers.get('Cookie') ?? '')14        },15        setAll(cookiesToSet, headers) {16          cookiesToSet.forEach(({ name, value }) => context.cookies.set(name, value))17          Object.entries(headers).forEach(([key, value]) => responseHeaders.set(key, value))18        },19      },20    }21  )2223  // Build your response here, and pass `responseHeaders` to it. Without them a24  // shared cache can store this response along with its Set-Cookie header.25  return new Response(null, { headers: responseHeaders })26}
```

middleware.ts

```
1import { createServerClient, parseCookieHeader } from '@supabase/ssr'2import { defineMiddleware } from 'astro:middleware'34export const onRequest = defineMiddleware(async (context, next) => {5  const responseHeaders = new Headers()67  const supabase = createServerClient(8    import.meta.env.PUBLIC_SUPABASE_URL,9    import.meta.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY,10    {11      cookies: {12        getAll() {13          return parseCookieHeader(context.request.headers.get('Cookie') ?? '')14        },15        setAll(cookiesToSet, headers) {16          cookiesToSet.forEach(({ name, value }) => context.cookies.set(name, value))17          Object.entries(headers).forEach(([key, value]) => responseHeaders.set(key, value))18        },19      },20    }21  )2223  const response = await next()24  responseHeaders.forEach((value, key) => response.headers.set(key, value))25  return response26})
```

### Congratulations

To recap, you've:

- Created a server client for code that runs on the server, and a browser client for code that runs in the browser.
- Read and wrote the session cookie from a server endpoint and from middleware.

You can now use any Supabase feature from your client or server code.

### Create the Supabase clients

With Remix, in a route module such as `_index.tsx`, you can export a `loader`, an `action`, and a default component.

Configure Supabase clients as follows:

1. **Create a server client in the `loader`.** Use it to load data and manage the user session on the server. Return your Supabase URL and publishable key so the browser can create a client.
2. **Create a server client in the `action`.** Use it to handle form submissions and other mutations on the server.
3. **Create a browser client in the default component.** Call `useLoaderData` to read the URL and key, then call `createBrowserClient`.

The following example shows all three exports in one route module:

_index.tsx

```
1import { json, type ActionFunctionArgs, type LoaderFunctionArgs } from '@remix-run/node'2import { useLoaderData } from '@remix-run/react'3import {4  createBrowserClient,5  createServerClient,6  parseCookieHeader,7  serializeCookieHeader,8} from '@supabase/ssr'910// Server: load data and manage the user's session.11export async function loader({ request }: LoaderFunctionArgs) {12  const responseHeaders = new Headers()1314  const supabase = createServerClient(15    process.env.SUPABASE_URL!,16    process.env.SUPABASE_PUBLISHABLE_KEY!,17    {18      cookies: {19        getAll() {20          return parseCookieHeader(request.headers.get('Cookie') ?? '')21        },22        setAll(cookiesToSet, cacheHeaders) {23          cookiesToSet.forEach(({ name, value, options }) =>24            responseHeaders.append('Set-Cookie', serializeCookieHeader(name, value, options))25          )26          Object.entries(cacheHeaders).forEach(([key, value]) => responseHeaders.set(key, value))27        },28      },29    }30  )3132  // Use `supabase` here for server-side work, e.g. await supabase.auth.getClaims()3334  // Return the environment variables so the browser can create its own client.35  return json(36    {37      env: {38        SUPABASE_URL: process.env.SUPABASE_URL!,39        SUPABASE_PUBLISHABLE_KEY: process.env.SUPABASE_PUBLISHABLE_KEY!,40      },41    },42    { headers: responseHeaders }43  )44}4546// Server: handle form submissions and mutations.47export async function action({ request }: ActionFunctionArgs) {48  const responseHeaders = new Headers()4950  const supabase = createServerClient(51    process.env.SUPABASE_URL!,52    process.env.SUPABASE_PUBLISHABLE_KEY!,53    {54      cookies: {55        getAll() {56          return parseCookieHeader(request.headers.get('Cookie') ?? '')57        },58        setAll(cookiesToSet, cacheHeaders) {59          cookiesToSet.forEach(({ name, value, options }) =>60            responseHeaders.append('Set-Cookie', serializeCookieHeader(name, value, options))61          )62          Object.entries(cacheHeaders).forEach(([key, value]) => responseHeaders.set(key, value))63        },64      },65    }66  )6768  return json(null, { headers: responseHeaders })69}7071// Browser: create a client using the env vars returned by the loader.72export default function Index() {73  const { env } = useLoaderData<typeof loader>()7475  const supabase = createBrowserClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY)7677  return <div>...</div>78}
```

### Congratulations

To recap, you've:

- Created a server client in the `loader` to load data and manage the session.
- Created a server client in the `action` to handle form submissions and mutations.
- Created a browser client in the default component, using the values the `loader` returned.

You can now use any Supabase feature from your client or server code.

### Create the Supabase clients

Server routeBrowser plugin

server/api/hello.ts

```
1import { createServerClient, parseCookieHeader, serializeCookieHeader } from '@supabase/ssr'2import { appendHeader, defineEventHandler, getHeader, setHeader } from 'h3'34export default defineEventHandler(async (event) => {5  const config = useRuntimeConfig()67  const supabase = createServerClient(8    config.public.supabaseUrl,9    config.public.supabasePublishableKey,10    {11      cookies: {12        getAll() {13          return parseCookieHeader(getHeader(event, 'Cookie') ?? '')14        },15        setAll(cookiesToSet, cacheHeaders) {16          cookiesToSet.forEach(({ name, value, options }) => {17            appendHeader(event, 'Set-Cookie', serializeCookieHeader(name, value, options))18          })19          Object.entries(cacheHeaders).forEach(([key, value]) => setHeader(event, key, value))20        },21      },22    }23  )2425  await supabase.auth.getClaims()2627  return { ok: true }28})
```

plugins/supabase.client.ts

```
1import { createBrowserClient } from '@supabase/ssr'23export default defineNuxtPlugin(() => {4  const config = useRuntimeConfig()56  const supabase = createBrowserClient(7    config.public.supabaseUrl,8    config.public.supabasePublishableKey9  )1011  return {12    provide: {13      supabase,14    },15  }16})
```

### Congratulations

To recap, you've:

- Created a server client in a server route for code that runs on the server.
- Created a browser client in a plugin for code that runs in the browser.

You can now use any Supabase feature from your client or server code.

### Create the Supabase clients

In React Router, a route module such as `_index.tsx` can export a `loader`, an `action`, and a default component. Create a server client inside the `loader` and `action`, and a browser client inside the component, passing the env vars through the `loader`.

_index.tsx

```
1import { data, type ActionFunctionArgs, type LoaderFunctionArgs } from 'react-router'2import { useLoaderData } from 'react-router'3import {4  createBrowserClient,5  createServerClient,6  parseCookieHeader,7  serializeCookieHeader,8} from '@supabase/ssr'910// Server: load data and manage the user's session.11export async function loader({ request }: LoaderFunctionArgs) {12  const responseHeaders = new Headers()1314  const supabase = createServerClient(15    process.env.SUPABASE_URL!,16    process.env.SUPABASE_PUBLISHABLE_KEY!,17    {18      cookies: {19        getAll() {20          return parseCookieHeader(request.headers.get('Cookie') ?? '')21        },22        setAll(cookiesToSet, cacheHeaders) {23          cookiesToSet.forEach(({ name, value, options }) =>24            responseHeaders.append('Set-Cookie', serializeCookieHeader(name, value, options))25          )26          Object.entries(cacheHeaders).forEach(([key, value]) => responseHeaders.set(key, value))27        },28      },29    }30  )3132  // Use `supabase` here for server-side work, e.g. await supabase.auth.getClaims()3334  // Return the env vars so the browser can create its own client.35  return data(36    {37      env: {38        SUPABASE_URL: process.env.SUPABASE_URL!,39        SUPABASE_PUBLISHABLE_KEY: process.env.SUPABASE_PUBLISHABLE_KEY!,40      },41    },42    { headers: responseHeaders }43  )44}4546// Server: handle form submissions and mutations.47export async function action({ request }: ActionFunctionArgs) {48  const responseHeaders = new Headers()4950  const supabase = createServerClient(51    process.env.SUPABASE_URL!,52    process.env.SUPABASE_PUBLISHABLE_KEY!,53    {54      cookies: {55        getAll() {56          return parseCookieHeader(request.headers.get('Cookie') ?? '')57        },58        setAll(cookiesToSet, cacheHeaders) {59          cookiesToSet.forEach(({ name, value, options }) =>60            responseHeaders.append('Set-Cookie', serializeCookieHeader(name, value, options))61          )62          Object.entries(cacheHeaders).forEach(([key, value]) => responseHeaders.set(key, value))63        },64      },65    }66  )6768  return data(null, { headers: responseHeaders })69}7071// Browser: create a client using the env vars returned by the loader.72export default function Index() {73  const { env } = useLoaderData<typeof loader>()7475  const supabase = createBrowserClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY)7677  return <div>...</div>78}
```

### Congratulations

To recap, you've:

- Created a server client in the `loader` and the `action`.
- Created a browser client in the default component, using the values the `loader` returned.

You can now use any Supabase feature from your client or server code.

### Create the Supabase clients

Server ClientRoute

lib/supabase.js

```
1const { createServerClient, parseCookieHeader, serializeCookieHeader } = require('@supabase/ssr')23exports.createClient = (context) => {4  return createServerClient(process.env.SUPABASE_URL, process.env.SUPABASE_PUBLISHABLE_KEY, {5    cookies: {6      getAll() {7        return parseCookieHeader(context.req.headers.cookie ?? '')8      },9      setAll(cookiesToSet, headers) {10        cookiesToSet.forEach(({ name, value, options }) =>11          context.res.appendHeader('Set-Cookie', serializeCookieHeader(name, value, options))12        )13        Object.entries(headers).forEach(([key, value]) => context.res.setHeader(key, value))14      },15    },16  })17}
```

app.js

```
1require("dotenv").config()23const express = require("express")45const { createClient } = require("./lib/supabase")67const app = express()89app.post("/hello-world", async function (req, res, next) {10  const { email, emailConfirm } = req.body11  ...1213  const supabase = createClient({ req, res })14})
```

### Congratulations

To recap, you've:

- Created a request-specific server client.
- Used that client in a route to make authenticated requests.

You can now use any Supabase feature from your client or server code.

### Create the Supabase clients

Server ClientRoute

Create a Hono middleware that creates a Supabase client.

src/middleware/auth.middleware.ts

```
1import { createServerClient, parseCookieHeader } from '@supabase/ssr'2import { SupabaseClient } from '@supabase/supabase-js'3import type { Context, MiddlewareHandler } from 'hono'4import { env } from 'hono/adapter'5import { setCookie } from 'hono/cookie'6import type { CookieOptions } from 'hono/utils/cookie'78import type { Database } from '../database.types'910declare module 'hono' {11  interface ContextVariableMap {12    supabase: SupabaseClient<Database>13  }14}1516export const getSupabase = (c: Context) => {17  return c.get('supabase')18}1920type SupabaseEnv = {21  VITE_SUPABASE_URL: string22  VITE_SUPABASE_PUBLISHABLE_KEY: string23}2425export const supabaseMiddleware = (): MiddlewareHandler => {26  return async (c, next) => {27    const supabaseEnv = env<SupabaseEnv>(c)28    const supabaseUrl = supabaseEnv.VITE_SUPABASE_URL ?? import.meta.env.VITE_SUPABASE_URL29    const supabasePublishableKey =30      supabaseEnv.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY3132    if (!supabaseUrl) {33      throw new Error('VITE_SUPABASE_URL missing!')34    }3536    if (!supabasePublishableKey) {37      throw new Error('VITE_SUPABASE_PUBLISHABLE_KEY missing!')38    }3940    const supabase = createServerClient(supabaseUrl, supabasePublishableKey, {41      cookies: {42        getAll() {43          return parseCookieHeader(c.req.header('Cookie') ?? '')44        },45        setAll(cookiesToSet, cacheHeaders) {46          cookiesToSet.forEach(({ name, value, options }) =>47            setCookie(c, name, value, options as CookieOptions)48          )49          Object.entries(cacheHeaders).forEach(([key, value]) => c.header(key, value))50        },51      },52    })5354    c.set('supabase', supabase)5556    await next()57  }58}
```

[View source](https://github.com/supabase/supabase/blob/462db7f633755ee69a5ea0c7d5f1d2268389cd3a/examples/auth/hono/src/middleware/auth.middleware.ts)

You can now use this middleware in your Hono application to create a server [Supabase client](https://supabase.com/docs/reference/javascript/introduction) that can be used to make authenticated requests.

src/index.tsx

```
1import { Hono } from 'hono'2import { csrf } from 'hono/csrf'34import { getSupabase, supabaseMiddleware } from './middleware/auth.middleware'56const app = new Hono()7app.use('*', csrf())8app.use('*', supabaseMiddleware())910const routes = app.get('/api/user', async (c) => {11  const supabase = getSupabase(c)12  const { data, error } = await supabase.auth.getClaims()1314  if (error) console.log('error', error)1516  if (!data?.claims) {17    return c.json({18      message: 'You are not logged in.',19    })20  }2122  return c.json({23    message: 'You are logged in!',24    userId: data.claims.sub,25  })26})2728app.post('/signout', async (c) => {29  const supabase = getSupabase(c)30  await supabase.auth.signOut()31  console.log('Signed out server-side!')32  return c.redirect('/', 303)33})3435app.get('/instruments', async (c) => {36  const supabase = getSupabase(c)37  const { data, error } = await supabase.from('instruments').select('*')3839  if (error) {40    console.error(error)41    return c.json({ error: error.message }, 500)42  }4344  return c.json(data)45})4647export type AppType = typeof routes4849app.get('/', (c) => {50  return c.html(51    <html lang="en">52      <head>53        <meta charSet="utf-8" />54        <meta content="width=device-width, initial-scale=1" name="viewport" />55        <link rel="stylesheet" href="https://cdn.simplecss.org/simple.min.css" />56        {import.meta.env.PROD ? (57          <script type="module" src="/static/client.js" />58        ) : (59          <script type="module" src="/src/client.tsx" />60        )}61      </head>62      <body>63        <div id="root" />64      </body>65    </html>66  )67})6869export default app
```

[View source](https://github.com/supabase/supabase/blob/462db7f633755ee69a5ea0c7d5f1d2268389cd3a/examples/auth/hono/src/index.tsx)

### Congratulations

To recap, you've:

- Created a Hono middleware that builds a request-specific server client.
- Used that client in a route to make authenticated requests.

You can now use any Supabase feature from your client or server code.

### Write utility functions to create Supabase clients

TanStack Start renders matched routes on the server by default, so `beforeLoad` and `loader` run server-side on the initial request. Unlike Next.js, this means you don't need a proxy or middleware layer to keep sessions fresh. The server client reads and writes the session cookie directly on each request.

Create a `lib/supabase` folder at the root of your project, or inside the `./src` folder if you are using one, then add a file for each type of client:

1. **Create a browser client in `lib/supabase/client.ts`.** Use it to access Supabase from components that run in the browser.
2. **Create a server client in `lib/supabase/server.ts`.** Use it to access Supabase from loaders, server functions, and other code that runs only on the server.

Copy the lib utility functions below into each file:

lib/supabase/client.tslib/supabase/server.ts

```
1/// <reference types="vite/types/importMeta.d.ts" />2import { createBrowserClient } from '@supabase/ssr'34export function createClient() {5  return createBrowserClient(6    import.meta.env.VITE_SUPABASE_URL!,7    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY!8  )9}
```

[View source](https://github.com/supabase/supabase/blob/462db7f633755ee69a5ea0c7d5f1d2268389cd3a/examples/auth/tanstack/lib/supabase/client.ts)

```
1import { createServerClient } from '@supabase/ssr'2import { getCookies, setCookie, setResponseHeader } from '@tanstack/react-start/server'34export function createClient() {5  return createServerClient(6    process.env.VITE_SUPABASE_URL!,7    process.env.VITE_SUPABASE_PUBLISHABLE_KEY!,8    {9      cookies: {10        getAll() {11          return Object.entries(getCookies()).map(12            ([name, value]) =>13              ({14                name,15                value,16              }) as { name: string; value: string }17          )18        },19        setAll(cookies, headers) {20          cookies.forEach(({ name, value, options }) => {21            setCookie(name, value, options)22          })2324          Object.entries(headers).forEach(([name, value]) => {25            setResponseHeader(name, value)26          })27        },28      },29    }30  )31}
```

[View source](https://github.com/supabase/supabase/blob/462db7f633755ee69a5ea0c7d5f1d2268389cd3a/examples/auth/tanstack/lib/supabase/server.ts)

### Protecting routes

TanStack Start has no global middleware layer, so protect each route explicitly.

To protect your routes:

1. Write a server function, `fetchClaims`, that calls `supabase.auth.getClaims()` and returns the claims, or `null` if the session isn't valid.
2. Call `fetchClaims` from a layout route's `beforeLoad` hook, such as `_protected.tsx`, before any nested route renders. Redirect to `/login` when it returns `null`.

Skipping the check inside the server function exposes private data to unauthenticated users. `beforeLoad` runs on the server for the initial request and on the client for later navigation, but either way it only gates the route's render. It doesn't stop the server function from being called directly. Because there's no proxy re-checking every request, the server function is the only checkpoint that always runs, so it must call `supabase.auth.getClaims()` to authorize the request itself.

`getClaims()` validates the JWT signature on every call, the same check the Next.js Proxy relies on. Calling it inside the server function gives TanStack Start's per-route check that same guarantee, because the function runs on every request to a protected route.

lib/supabase/fetch-claims-server-fn.tsroutes/_protected.tsx

```
1import { createServerFn } from '@tanstack/react-start'23import { createClient } from '@/lib/supabase/server'45export const fetchClaims = createServerFn({ method: 'GET' }).handler(async () => {6  const supabase = createClient()7  const { data, error } = await supabase.auth.getClaims()89  if (error) {10    return null11  }1213  return data.claims14})
```

[View source](https://github.com/supabase/supabase/blob/462db7f633755ee69a5ea0c7d5f1d2268389cd3a/examples/auth/tanstack/lib/supabase/fetch-claims-server-fn.ts)

```
1import { createFileRoute, redirect } from '@tanstack/react-router'23import { fetchClaims } from '@/lib/supabase/fetch-claims-server-fn'45export const Route = createFileRoute('/_protected')({6  beforeLoad: async () => {7    const claims = await fetchClaims()89    if (!claims) {10      throw redirect({ to: '/login' })11    }1213    return {14      claims,15    }16  },17})
```

[View source](https://github.com/supabase/supabase/blob/462db7f633755ee69a5ea0c7d5f1d2268389cd3a/examples/auth/tanstack/routes/_protected.tsx)

Any other server function that returns or mutates private data needs this same check. Don't rely on a route being nested under `_protected` alone.

### Congratulations

To recap, you've:

- Set up a Supabase client utility to call Supabase from a browser component. You can use this if you need to call Supabase from the browser, for example to set up a realtime subscription.
- Set up a server client utility to call Supabase from loaders and server functions.
- Protected a route with `beforeLoad`, backed by a server function that authorizes the request itself.

You can now use any Supabase feature from your client or server code.

## Choosing an auth method

The Supabase Auth SDK contains three different functions for authenticating user access to applications:

### Summary of the methods

- Use [`getClaims`](https://supabase.com/docs/reference/javascript/auth-getclaims) to protect pages and user data. It reads the access token from storage and verifies it. Locally via the [WebCrypto API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API) and a cached JWKS endpoint when the project uses asymmetric signing keys (the default for new projects), or by calling `getUser` solely to validate when symmetric keys are in use. The returned claims always come from decoding the JWT, not from a user lookup. When the access token is close to expiring, `getClaims` refreshes the session before it verifies, which is how a server-rendered session stays alive.
- [`getUser`](https://supabase.com/docs/reference/javascript/auth-getuser) makes a network call to the project's Auth instance to get the user record, which includes the most up-to-date information about the user at the cost of a network call.
- [`getSession`](https://supabase.com/docs/reference/javascript/auth-getsession) when you need the raw session (the access token, refresh token, and expiry). For example to forward the access token to another service. The session is loaded directly from local storage and isn't re-validated against the Auth server, so the embedded user object shouldn't be trusted on its own when storage is shared with the client (cookies, request headers). To verify identity, validate the access token with `getClaims`, or call `getUser` for a fresh, server-confirmed user record.

**In summary**: use `getClaims` to verify identity (typically for protecting pages and data), `getUser` when you need an up-to-date user record from the Auth server, and `getSession` when you need the access or refresh token directly, but don't rely on the user object it returns for authorization decisions.

## Caching considerations

If your app uses ISR or is deployed behind a CDN, a cached response might carry another user's session cookie. To prevent this, see [Can I use server-side rendering with a CDN or cache?](https://supabase.com/docs/guides/auth/server-side/advanced-guide#can-i-use-server-side-rendering-with-a-cdn-or-cache) in the Advanced guide.

## Next steps

After you create the clients, add a sign-in method or read how the session flows:

- [Password-based Auth](https://supabase.com/docs/guides/auth/passwords): sign users up and in with an email or phone number and a password.
- [Social sign-in](https://supabase.com/docs/guides/auth/social-sign-in): sign users in with an OAuth provider, such as Google or GitHub.
- [Advanced guide](https://supabase.com/docs/guides/auth/server-side/advanced-guide): learn how `@supabase/ssr` keeps the session in cookies, and how to cache responses safely behind a CDN.