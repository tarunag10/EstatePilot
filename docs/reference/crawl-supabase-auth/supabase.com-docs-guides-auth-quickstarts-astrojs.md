---
source_url: https://supabase.com/docs/guides/auth/quickstarts/astrojs
fetched_at: 2027-01-02T13:08:51+00:00
---

For AI agents: the documentation index is at [llms.txt](https://supabase.com/docs/llms.txt). Guide pages have a markdown version at the same path with .md appended, before any query string or fragment.

[Skip to content](https://supabase.com/docs/guides/auth/quickstarts/astrojs#docs-content-container)

Updated Dec 8, 2026

# Use Supabase Auth with Astro

Learn how to configure Supabase Auth for Astro with server-side rendering.

## Quickstart

1

Create a new Supabase project

Head over to [database.new](https://database.new/) and create a new Supabase project.

Your new database has a table for storing your users. You can see that this table is currently empty by running some SQL in the [SQL Editor](https://supabase.com/dashboard/project/_/sql/new).

SQL_EDITOR

```
1select * from auth.users;
```

2

Create an Astro app

Create a new Astro app using the `npm create` command.

Explore drop-in UI components for your Supabase app.

UI components built on shadcn/ui that connect to Supabase via a single command.

[Explore Components](https://supabase.com/library)

Terminal

```
1npm create astro@latest my-app2cd my-app
```

3

Install Supabase libraries and Node adapter

Install the `@supabase/supabase-js` client library, `@supabase/ssr` for server-side auth, and the `@astrojs/node` adapter to enable server-side rendering.

Terminal

```
1npm install @supabase/supabase-js @supabase/ssr @astrojs/node
```

4

Configure Astro for SSR

Update your `astro.config.mjs` to enable server-side rendering with the Node adapter.

astro.config.mjs

```
1import { defineConfig } from "astro/config";2import node from "@astrojs/node";34export default defineConfig({5  output: "server",6  adapter: node({7    mode: "standalone",8  }),9});
```

5

Declare Supabase Environment Variables

Create a `.env.local` file and populate with your Supabase connection variables:

Project URL

project: No project found

Publishable key

project: No project found

.env.local

```
1PUBLIC_SUPABASE_URL=your-project-url2PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_key
```

### Get API details

To interact with data in database tables, you use the client libraries that wrap [the auto-generated Data API endpoints](https://supabase.com/docs/guides/api), authenticating using the Project URL and key from [the project **Connect** dialog](https://supabase.com/dashboard/project/_?showConnect=true&connectTab=frameworks&framework=astro).

Project URL

project: No project found

Publishable key

project: No project found

See [API keys](https://supabase.com/docs/guides/getting-started/api-keys) for a full explanation of all key types, their uses, and where to find them.

6

Create a Supabase client helper

Create a utility file to initialize the Supabase client with SSR support.

In later steps, your pages pass `Astro.response.headers` to the helper. When the Supabase client sets a session cookie, the helper adds cache headers to that response. These headers stop a content delivery network (CDN) or proxy from serving one user's cookie to another user. See [CDN and reverse proxy caching](https://supabase.com/docs/guides/auth/server-side/advanced-guide#cdn-and-reverse-proxy-caching). `Astro.redirect()` returns a new response without the cache headers, so your pages build their redirects from `Astro.response.headers`. Actions can't access their response, so they leave `responseHeaders` out.

src/lib/supabase.ts

```
1import { createServerClient, parseCookieHeader } from "@supabase/ssr";2import type { AstroCookies } from "astro";34const supabaseUrl = import.meta.env.PUBLIC_SUPABASE_URL5const supabasePublishableKey = import.meta.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY67export function createClient({8  request,9  cookies,10  responseHeaders,11}: {12  request: Request;13  cookies: AstroCookies;14  responseHeaders?: Headers;15}) {16  return createServerClient(17    supabaseUrl,18    supabasePublishableKey,19    {20      cookies: {21        getAll() {22          return parseCookieHeader(23            request.headers.get("Cookie") ?? ""24          );25        },26        setAll(cookiesToSet, cacheHeaders) {27          cookiesToSet.forEach(({ name, value, options }) =>28            cookies.set(name, value, options)29          );30          Object.entries(cacheHeaders).forEach(([key, value]) =>31            responseHeaders?.set(key, value)32          );33        },34      },35    }36  );37}
```

7

Create authentication actions

Create a new file at `src/actions/index.ts` to define server-side authentication actions for signing up, signing in, and signing out:

src/actions/index.ts

```
1import { defineAction } from "astro:actions";2import { z } from "astro/zod";3import { createClient } from "../lib/supabase";45export const server = {6  signUp: defineAction({7    accept: "form",8    input: z.object({9      email: z.string().email(),10      password: z.string().min(6),11    }),12    handler: async (input, context) => {13      try {14        const supabase = createClient({15          request: context.request,16          cookies: context.cookies,17        });1819        const { error } = await supabase.auth.signUp({20          email: input.email,21          password: input.password,22          options: {23            emailRedirectTo: "http://localhost:4321/auth/callback",24          },25        });2627        if (error) {28          return {29            success: false,30            message: error.message,31          };32        }3334        return {35          success: true,36          message: "Check your email to confirm your account",37        };38      } catch (err) {39        return {40          success: false,41          message: "Unexpected error",42        };43      }44    },45  }),46  signIn: defineAction({47    accept: "form",48    input: z.object({49      email: z.string().email(),50      password: z.string(),51    }),52    handler: async (input, context) => {53      try {54        const supabase = createClient({55          request: context.request,56          cookies: context.cookies,57        });5859        const { error } = await supabase.auth.signInWithPassword({60          email: input.email,61          password: input.password,62        });6364        if (error) {65          return {66            success: false,67            message: error.message,68          };69        }7071        return {72          success: true,73          message: "Signed in successfully",74        };75      } catch (err) {76        return {77          success: false,78          message: "Unexpected error",79        };80      }81    },82  }),83  signOut: defineAction({84    handler: async (_, context) => {85      try {86        const supabase = createClient({87          request: context.request,88          cookies: context.cookies,89        });9091        await supabase.auth.signOut();9293        return {94          success: true,95        };96      } catch (err) {97        return {98          success: false,99          message: "Failed to sign out",100        };101      }102    },103  }),104};
```

8

Customize email template

Before users can confirm their email, update the Supabase email template to send the token hash to your callback URL.

In your [Supabase project dashboard](https://supabase.com/dashboard/project/_/auth/templates):

- Go to **Auth** > **Email Templates**
- Select the **Confirm signup** template
- Change `{{ .ConfirmationURL }}` to `{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=email`.
- Change your [Site URL](https://supabase.com/dashboard/project/_/auth/url-configuration) to `http://localhost:4321`

Email\

```
1{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=email
```

9

Create an auth callback page

Create a new file at `src/pages/auth/callback.astro` to handle the email confirmation callback. Extract the token from the URL and verify it with Supabase:

src/pages/auth/callback.astro

```
1---2import { createClient } from "../../lib/supabase";3import type { EmailOtpType } from "@supabase/supabase-js";45const supabase = createClient({6  request: Astro.request,7  cookies: Astro.cookies,8  responseHeaders: Astro.response.headers,9});1011const requestUrl = new URL(Astro.request.url);12const token_hash = requestUrl.searchParams.get('token_hash');13const type = requestUrl.searchParams.get('type') as EmailOtpType | null;1415if (token_hash && type) {16  const { error } = await supabase.auth.verifyOtp({17    token_hash,18    type,19  });2021  if (!error) {22    Astro.response.headers.set("Location", "/dashboard");23    return new Response(null, { status: 302, headers: Astro.response.headers });24  }25}2627Astro.response.headers.set("Location", "/auth/signin");28return new Response(null, { status: 302, headers: Astro.response.headers });29---3031<html>32  <head>33    <title>Email Confirmation</title>34  </head>35  <body>36    <p>Confirming your email...</p>37  </body>38</html>
```

10

Create a sign-up page

Create a new file at `src/pages/auth/signup.astro` with a sign-up form. Use a client-side event listener to handle form submission:

src/pages/auth/signup.astro

```
1---2import { createClient } from "../../lib/supabase";34const supabase = createClient({5  request: Astro.request,6  cookies: Astro.cookies,7  responseHeaders: Astro.response.headers,8});910const { data } = await supabase.auth.getUser();1112if (data?.user) {13  Astro.response.headers.set("Location", "/dashboard");14  return new Response(null, { status: 302, headers: Astro.response.headers });15}16---1718<html>19  <head>20    <title>Sign Up</title>21  </head>22  <body>23    <h1>Sign Up</h1>2425    <div id="message"></div>2627    <form id="signup-form">28      <div>29        <label for="email">Email</label>30        <input31          id="email"32          type="email"33          name="email"34          placeholder="your@email.com"35          required36        />37      </div>38      <div>39        <label for="password">Password</label>40        <input41          id="password"42          type="password"43          name="password"44          placeholder="At least 6 characters"45          required46        />47      </div>48      <button type="submit" id="signup-btn">Sign Up</button>49    </form>50    <p>51      Already have an account? <a href="/auth/signin">Sign in</a>52    </p>53  </body>54</html>5556<script>57  import { actions } from "astro:actions";5859  const form = document.querySelector("#signup-form") as HTMLFormElement;60  const btn = document.getElementById("signup-btn") as HTMLButtonElement;61  const messageEl = document.getElementById("message") as HTMLDivElement;6263  form?.addEventListener("submit", async (e) => {64    e.preventDefault();65    btn.disabled = true;66    btn.textContent = "Signing up...";67    messageEl.textContent = "";6869    try {70      const formData = new FormData(form);71      const result = await actions.signUp(formData);7273      if (!result.data?.success) {74        btn.disabled = false;75        btn.textContent = "Sign Up";76        messageEl.textContent = result.data?.message || "Sign up failed";77        messageEl.style.color = "red";78        return;79      }8081      messageEl.textContent = result.data.message;82      messageEl.style.color = "green";83      btn.textContent = "Sign Up";84    } catch (error) {85      btn.disabled = false;86      btn.textContent = "Sign Up";87      messageEl.textContent = "An error occurred. Please try again.";88      messageEl.style.color = "red";89      console.error(error);90    }91  });92</script>
```

11

Create a sign-in page

Create a new file at `src/pages/auth/signin.astro` with a sign-in form. Use a client-side event listener to handle form submission:

src/pages/auth/signin.astro

```
1---2import { createClient } from "../../lib/supabase";34const supabase = createClient({5  request: Astro.request,6  cookies: Astro.cookies,7  responseHeaders: Astro.response.headers,8});910const { data } = await supabase.auth.getUser();1112if (data?.user) {13  Astro.response.headers.set("Location", "/dashboard");14  return new Response(null, { status: 302, headers: Astro.response.headers });15}16---1718<html>19  <head>20    <title>Sign In</title>21  </head>22  <body>23    <h1>Sign In</h1>2425    <div id="message"></div>2627    <form id="signin-form">28      <div>29        <label for="email">Email</label>30        <input31          id="email"32          type="email"33          name="email"34          placeholder="your@email.com"35          required36        />37      </div>38      <div>39        <label for="password">Password</label>40        <input41          id="password"42          type="password"43          name="password"44          placeholder="Your password"45          required46        />47      </div>48      <button type="submit" id="signin-btn">Sign In</button>49    </form>50    <p>51      Don't have an account? <a href="/auth/signup">Sign up</a>52    </p>53  </body>54</html>5556<script>57  import { actions } from "astro:actions";5859  const form = document.querySelector("#signin-form") as HTMLFormElement;60  const btn = document.getElementById("signin-btn") as HTMLButtonElement;61  const messageEl = document.getElementById("message") as HTMLDivElement;6263  form?.addEventListener("submit", async (e) => {64    e.preventDefault();65    btn.disabled = true;66    btn.textContent = "Signing in...";67    messageEl.textContent = "";6869    try {70      const formData = new FormData(form);71      const result = await actions.signIn(formData);7273      if (!result.data?.success) {74        btn.disabled = false;75        btn.textContent = "Sign In";76        messageEl.textContent = result.data?.message || "Sign in failed";77        messageEl.style.color = "red";78        return;79      }8081      // Redirect to dashboard on successful sign in82      window.location.href = "/dashboard";83    } catch (error) {84      btn.disabled = false;85      btn.textContent = "Sign In";86      messageEl.textContent = "An error occurred. Please try again.";87      messageEl.style.color = "red";88      console.error(error);89    }90  });91</script>
```

12

Create a dashboard page

Create a new file at `src/pages/dashboard.astro` to display the authenticated user's information. Use a client-side event listener for the sign-out button:

src/pages/dashboard.astro

```
1---2import { createClient } from "../lib/supabase";34const supabase = createClient({5  request: Astro.request,6  cookies: Astro.cookies,7  responseHeaders: Astro.response.headers,8});910const { data } = await supabase.auth.getUser();11const user = data?.user;1213if (!user) {14  Astro.response.headers.set("Location", "/auth/signin");15  return new Response(null, { status: 302, headers: Astro.response.headers });16}17---1819<html>20  <head>21    <title>Dashboard</title>22  </head>23  <body>24    <h1>Welcome!</h1>25    <p>Email: {user.email}</p>26    <p>User ID: {user.id}</p>2728    <button id="signout-btn">Sign Out</button>29  </body>30</html>3132<script>33  import { actions } from "astro:actions";3435  const btn = document.getElementById("signout-btn") as HTMLButtonElement;3637  btn?.addEventListener("click", async (e) => {38    e.preventDefault();39    btn.disabled = true;40    btn.textContent = "Signing out...";4142    try {43      const result = await actions.signOut();4445      if (!result.data?.success) {46        btn.disabled = false;47        btn.textContent = "Sign Out";48        alert("Failed to sign out");49        return;50      }5152      // Redirect to signin page53      window.location.href = "/auth/signin";54    } catch (error) {55      btn.disabled = false;56      btn.textContent = "Sign Out";57      console.error(error);58    }59  });60</script>
```

13

Start the app

Start the development server, then navigate to [http://localhost:4321/auth/signup](http://localhost:4321/auth/signup) to test the authentication.

Terminal

```
1npm run dev
```

## Learn more

- [Supabase Auth docs](https://supabase.com/docs/guides/auth) for more Supabase authentication methods