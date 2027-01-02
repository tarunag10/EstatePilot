---
source_url: https://supabase.com/docs/guides/auth/sessions/pkce-flow
fetched_at: 2027-01-02T13:08:51+00:00
---

For AI agents: the documentation index is at [llms.txt](https://supabase.com/docs/llms.txt). Guide pages have a markdown version at the same path with .md appended, before any query string or fragment.

[Skip to content](https://supabase.com/docs/guides/auth/sessions/pkce-flow#docs-content-container)

Updated Aug 12, 2026

# PKCE flow

About authenticating with PKCE flow.

The Proof Key for Code Exchange (PKCE) flow is one of two ways that a user can authenticate and your app can receive the necessary access and refresh tokens.

The flow is an implementation detail handled for you by Supabase Auth, but understanding the difference between PKCE and [implicit flow](https://supabase.com/docs/guides/auth/sessions/implicit-flow) is important for understanding the difference between client-only and server-side auth.

## How it works

After a successful verification, the user is redirected to your app with a URL that looks like this:

```
1https://yourapp.com/...?code=<...>
```

The `code` parameter is commonly known as the Auth Code and can be exchanged for an access token by calling `exchangeCodeForSession(code)`.

For security purposes, the code has a validity of 5 minutes and can only be exchanged for an access token once. You will need to restart the authentication flow from scratch if you wish to obtain a new access token.

As the flow is run server side, `localStorage` may not be available. You may configure the client library to use a custom storage adapter and an alternate backing storage such as cookies by setting the `storage` option to an object with the following methods:

```
1const customStorageAdapter: SupportedStorage = {2    getItem: (key) => {3    if (!supportsLocalStorage()) {4        // Configure alternate storage5        return null6    }7    return globalThis.localStorage.getItem(key)8    },9    setItem: (key, value) => {10    if (!supportsLocalStorage()) {11        // Configure alternate storage here12        return13    }14    globalThis.localStorage.setItem(key, value)15    },16    removeItem: (key) => {17    if (!supportsLocalStorage()) {18        // Configure alternate storage here19        return20    }21    globalThis.localStorage.removeItem(key)22    },23}
```

You may also configure the client library to automatically exchange it for a session after a successful redirect. This can be done by setting the `detectSessionInUrl` option to `true`.

Putting it all together, your client library initialization may look like this:

```
1const supabase = createClient('https://your-project-id.supabase.co', 'sb_publishable_...', {2  // ...3  auth: {4    // ...5    detectSessionInUrl: true,6    flowType: 'pkce',7    storage: {8      getItem: () => Promise.resolve('FETCHED_TOKEN'),9      setItem: () => {},10      removeItem: () => {},11    },12  },13  // ...14})
```

## Limitations

Behind the scenes, the code exchange requires a code verifier. Both the code in the URL and the code verifier are sent back to the Auth server for a successful exchange.

The code verifier is created and stored locally when the Auth flow is first initiated. That means the code exchange must be initiated on the same browser and device where the flow was started.

## Overlapping flows

If more than one PKCE flow is started on the same browser before either one completes (for example, `signInWithOAuth()` called in two tabs), the code verifier stored for the earlier flow is overwritten by the later one, and exchanging the first flow's code fails.

Experimental

Support for overlapping flows is currently experimental and requires explicit opt-in as the API may change without notice.

To keep each flow's verifier separate, set the `appendPkceFlowIdToRedirects` option when creating the client:

```
1const supabase = createClient(supabaseUrl, supabaseKey, {2  auth: {3    experimental: { appendPkceFlowIdToRedirects: true },4  },5})
```

With this enabled, the client library appends a `sb_flow_id` query parameter to `redirectTo`, so your OAuth callback page can read it back and use it to select the matching verifier. You can also get the flow ID directly from the response of `signInWithOAuth()`:

```
1const { data, error } = await supabase.auth.signInWithOAuth({2  provider: 'github',3})45const flowId = data.flowId
```

Pass the flow ID to `exchangeCodeForSession()` to make sure the correct verifier is used, whether you read it from `data.flowId` or from the `sb_flow_id` query parameter in the redirect URL:

```
1const { data, error } = await supabase.auth.exchangeCodeForSession(authCode, { flowId })
```

## Resources

- [OAuth 2.0 guide](https://oauth.net/2/pkce/) to PKCE flow