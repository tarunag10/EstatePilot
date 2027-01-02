---
source_url: https://supabase.com/docs/guides/auth/auth-identity-linking
fetched_at: 2027-01-02T13:08:51+00:00
---

For AI agents: the documentation index is at [llms.txt](https://supabase.com/docs/llms.txt). Guide pages have a markdown version at the same path with .md appended, before any query string or fragment.

[Skip to content](https://supabase.com/docs/guides/auth/auth-identity-linking#docs-content-container)

Updated Nov 24, 2026

# Identity Linking

Manage the identities associated with your user

## Identity linking strategies

Currently, Supabase Auth supports 2 strategies to link an identity to a user:

1. [Automatic Linking](https://supabase.com/docs/guides/auth/auth-identity-linking#automatic-linking)
2. [Manual Linking](https://supabase.com/docs/guides/auth/auth-identity-linking#manual-linking-beta)

No identity linking for SSO accounts

Users who signed up with SAML SSO can't be linked, automatically or manually. For details, see [Identity limits](https://supabase.com/docs/guides/auth/identities#limits).

### Automatic linking

Supabase Auth automatically links identities with the same email address to a single user. For how it finds the user and which identities it removes, see [How Auth links identities](https://supabase.com/docs/guides/auth/identities#how-auth-links-identities).

### Manual linking (beta)

JavaScriptDartSwiftKotlinPythonC#

Supabase Auth allows a user to initiate identity linking with a different email address when they are signed in. To link an OAuth identity to the user, call [`linkIdentity()`](https://supabase.com/docs/reference/javascript/auth-linkidentity):

```
1const { data, error } = await supabase.auth.linkIdentity({ provider: 'google' })
```

Supabase Auth allows a user to initiate identity linking with a different email address when they are signed in. To link an OAuth identity to the user, call [`linkIdentity()`](https://supabase.com/docs/reference/dart/auth-linkidentity):

```
1await supabase.auth.linkIdentity(OAuthProvider.google);
```

Supabase Auth allows a user to initiate identity linking with a different email address when they are signed in. To link an OAuth identity to the user, call [`linkIdentity()`](https://supabase.com/docs/reference/swift/auth-linkidentity):

```
1try await supabase.auth.linkIdentity(provider: .google)
```

Supabase Auth allows a user to initiate identity linking with a different email address when they are signed in. To link an OAuth identity to the user, call [`linkIdentity()`](https://supabase.com/docs/reference/kotlin/auth-linkidentity):

```
1supabase.auth.linkIdentity(Google)
```

Supabase Auth allows a user to initiate identity linking with a different email address when they are signed in. To link an OAuth identity to the user, call [`link_identity()`](https://supabase.com/docs/reference/python/auth-linkidentity):

```
1response = supabase.auth.link_identity({'provider': 'google'})
```

Supabase Auth allows a user to initiate identity linking with a different email address when they are signed in. To link an OAuth identity to the user, call [`LinkIdentity()`](https://supabase.com/docs/reference/csharp/auth-linkidentity):

```
1var state = await supabase.Auth.LinkIdentity(Provider.Google, new SignInOptions { FlowType = OAuthFlowType.PKCE });2var authorizeUrl = state.Uri;
```

In the example above, the user will be redirected to Google to complete the OAuth2.0 flow. Once the OAuth2.0 flow has completed successfully, the user will be redirected back to the application and the Google identity will be linked to the user. You can enable manual linking from your project's authentication [configuration options](https://supabase.com/dashboard/project/_/auth/providers) or by setting the environment variable `GOTRUE_SECURITY_MANUAL_LINKING_ENABLED: true` when self-hosting.

### Link identity with native OAuth (ID token)

JavaScriptDart

For native mobile applications, you can link an identity using an ID token obtained from a third-party OAuth provider. This is useful when you want to use native OAuth flows (like Google Sign-In or [Sign in with Apple](https://supabase.com/docs/guides/auth/social-sign-in/auth-apple)) rather than web-based OAuth redirects.

```
1// Example with Google Sign-In (using a native Google Sign-In library)2const idToken = 'ID_TOKEN_FROM_GOOGLE'3const accessToken = 'ACCESS_TOKEN_FROM_GOOGLE'45const { data, error } = await supabase.auth.linkIdentity({6  provider: 'google',7  token: idToken,8  access_token: accessToken,9})
```

For Flutter applications, you can link an identity using an ID token obtained from native OAuth packages like `google_sign_in` or `sign_in_with_apple`. Call [`linkIdentityWithIdToken()`](https://supabase.com/docs/reference/dart/auth-linkidentitywithidtoken):

```
1import 'package:google_sign_in/google_sign_in.dart';2import 'package:supabase_flutter/supabase_flutter.dart';34// First, obtain the ID token from the native provider5final GoogleSignIn googleSignIn = GoogleSignIn(6  clientId: iosClientId,7  serverClientId: webClientId,8);9final googleUser = await googleSignIn.signIn();10final googleAuth = await googleUser!.authentication;1112// Link the Google identity to the current user13final response = await supabase.auth.linkIdentityWithIdToken(14  provider: OAuthProvider.google,15  idToken: googleAuth.idToken!,16  accessToken: googleAuth.accessToken!,17);
```

This method supports the same OAuth providers as `signInWithIdToken()`: Google, Apple, Facebook, Kakao, and Keycloak.

## Unlink an identity

JavaScriptDartSwiftKotlinPythonC#

You can use [`getUserIdentities()`](https://supabase.com/docs/reference/javascript/auth-getuseridentities) to fetch all the identities linked to a user. Then, call [`unlinkIdentity()`](https://supabase.com/docs/reference/javascript/auth-unlinkidentity) to unlink the identity. The user needs to be signed in and have at least 2 linked identities in order to unlink an existing identity.

```
1// retrieve all identities linked to a user2const { data: identities, error: identitiesError } = await supabase.auth.getUserIdentities()34if (!identitiesError) {5  // find the google identity linked to the user6  const googleIdentity = identities.identities.find((identity) => identity.provider === 'google')78  if (googleIdentity) {9    // unlink the google identity from the user10    const { data, error } = await supabase.auth.unlinkIdentity(googleIdentity)11  }12}
```

You can use [`getUserIdentities()`](https://supabase.com/docs/reference/dart/auth-getuseridentities) to fetch all the identities linked to a user. Then, call [`unlinkIdentity()`](https://supabase.com/docs/reference/dart/auth-unlinkidentity) to unlink the identity. The user needs to be signed in and have at least 2 linked identities in order to unlink an existing identity.

```
1// retrieve all identities linked to a user2final List<UserIdentity> identities = await supabase.auth.getUserIdentities();34// find the google identity linked to the user5final UserIdentity googleIdentity =6    identities.singleWhere((identity) => identity.provider == 'google');78// unlink the google identity from the user9await supabase.auth.unlinkIdentity(googleIdentity);
```

You can use [`getUserIdentities()`](https://supabase.com/docs/reference/swift/auth-getuseridentities) to fetch all the identities linked to a user. Then, call [`unlinkIdentity()`](https://supabase.com/docs/reference/swift/auth-unlinkidentity) to unlink the identity. The user needs to be signed in and have at least 2 linked identities in order to unlink an existing identity.

```
1// retrieve all identities linked to a user2let identities = try await supabase.auth.userIdentities()34// find the google identity linked to the user5let googleIdentity = identities.first { $0.provider == .google }67// unlink the google identity from the user8try await supabase.auth.unlinkIdentity(googleIdentity)
```

You can use [`currentIdentitiesOrNull()`](https://supabase.com/docs/reference/kotlin/auth-getuseridentities) to get all the identities linked to a user. Then, call [`unlinkIdentity()`](https://supabase.com/docs/reference/kotlin/auth-unlinkidentity) to unlink the identity. The user needs to be signed in and have at least 2 linked identities in order to unlink an existing identity.

```
1//get all identities linked to a user2val identities = supabase.auth.currentIdentitiesOrNull() ?: emptyList()34//find the google identity linked to the user5val googleIdentity = identities.first { it.provider == "google" }67//unlink the google identity from the user8supabase.auth.unlinkIdentity(googleIdentity.identityId!!)
```

You can use [`get_user_identities()`](https://supabase.com/docs/reference/python/auth-getuseridentities) to fetch all the identities linked to a user. Then, call [`unlink_identity()`](https://supabase.com/docs/reference/python/auth-unlinkidentity) to unlink the identity. The user needs to be signed in and have at least 2 linked identities in order to unlink an existing identity.

```
1# retrieve all identities linked to a user2response = supabase.auth.get_user_identities()34# find the google identity linked to the user5google_identity = next((identity for identity in response.identities if identity.provider == 'google'), None)67# unlink the google identity from the user8if google_identity:9    response = supabase.auth.unlink_identity(google_identity.identity_id)
```

Use `CurrentUser.Identities` to get all the identities linked to a user. Then, call [`UnlinkIdentity()`](https://supabase.com/docs/reference/csharp/auth-unlinkidentity) to unlink the identity. The user needs to be signed in and have at least 2 linked identities in order to unlink an existing identity.

```
1// get all identities linked to the user2var identities = supabase.Auth.CurrentUser.Identities;34// find the google identity linked to the user5var googleIdentity = identities.First(x => x.Provider == "google");67// unlink the google identity from the user8await supabase.Auth.UnlinkIdentity(googleIdentity);
```

## Frequently asked questions

### How to add email/password sign-in to an OAuth account?

Call the `updateUser({ password: 'validpassword'})` to add email with password authentication to an account created with an OAuth provider (Google, GitHub, etc.).

### Can you sign up with email if already using OAuth?

If you try to create an email account after previously signing up with OAuth using the same email, you'll receive an obfuscated user response with no verification email sent. This prevents user enumeration attacks.