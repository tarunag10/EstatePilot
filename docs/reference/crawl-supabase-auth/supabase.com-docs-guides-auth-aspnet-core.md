---
source_url: https://supabase.com/docs/guides/auth/aspnet-core
fetched_at: 2027-01-02T13:08:51+00:00
---

For AI agents: the documentation index is at [llms.txt](https://supabase.com/docs/llms.txt). Guide pages have a markdown version at the same path with .md appended, before any query string or fragment.

[Skip to content](https://supabase.com/docs/guides/auth/aspnet-core#docs-content-container)

Updated Dec 22, 2026

# Secure an ASP.NET Core API

Validate the access tokens Supabase Auth issues in your ASP.NET Core API, so it knows which user sent each request. Then call Supabase as that user, so your [Row Level Security (RLS)](https://supabase.com/docs/guides/database/postgres/row-level-security) policies apply to them.

## Overview

Your apps sign users in with a Supabase client library, such as the [C# client library](https://supabase.com/docs/reference/csharp/introduction). They send the user's access token in the `Authorization: Bearer` header of each request to your API. The [`Supabase.AspNetCore.Authentication`](https://www.nuget.org/packages/Supabase.AspNetCore.Authentication) package validates that token. It can also give each request a client that calls Supabase with the token, so Postgres runs your queries as that user.

## Prerequisites

To follow this guide, you need the following:

- An ASP.NET Core app on .NET 8 or later. To create one, see [Use Supabase with ASP.NET Core](https://supabase.com/docs/guides/getting-started/quickstarts/aspnet-core).
- A Supabase project, and its URL and publishable key from the project [**Connect** panel](https://supabase.com/dashboard/project/_?showConnect=true&connectTab=frameworks&framework=dotnet&using=aspnetcore).
- A user that can sign in to the project, to check the result. To create one, see [Password-based Auth](https://supabase.com/docs/guides/auth/passwords).

## Validate access tokens

Add the authentication scheme that validates Supabase Auth access tokens, then require a signed-in user on an endpoint:

1. Install the package. It also installs the `Supabase` and `Supabase.Extensions.DependencyInjection` packages.

   ```
   1dotnet add package Supabase.AspNetCore.Authentication
   ```
2. Store your project URL and publishable key with the Secret Manager tool. For more information, see [Safe storage of app secrets](https://learn.microsoft.com/aspnet/core/security/app-secrets) in the Microsoft documentation. Replace `YOUR_PROJECT_URL` and `YOUR_PUBLISHABLE_KEY` with your project URL and publishable key. If you followed the ASP.NET Core quickstart, `Supabase:Url` is already set.

   Project URL

   project: No project found

   Publishable key

   project: No project found

   ```
   1dotnet user-secrets init2dotnet user-secrets set "Supabase:Url" "YOUR_PROJECT_URL"3dotnet user-secrets set "Supabase:PublishableKey" "YOUR_PUBLISHABLE_KEY"
   ```

   ASP.NET Core loads user secrets only in the `Development` environment. In other environments, set the `Supabase__Url` and `Supabase__PublishableKey` environment variables.
3. In `Program.cs`, register the scheme with `AddSupabaseJwtBearer()`, and add authorization. Then add a `/me` endpoint that requires a signed-in user and returns their ID.

   Program.cs

   ```
   1using System.Security.Claims;2using Supabase.AspNetCore.Authentication;34var builder = WebApplication.CreateBuilder(args);56builder.Services.AddAuthentication()7    .AddSupabaseJwtBearer(builder.Configuration.GetSection("Supabase"));8builder.Services.AddAuthorization();910var app = builder.Build();1112app.MapGet("/me", (ClaimsPrincipal user) => user.GetSupabaseUserId())13    .RequireAuthorization();1415app.Run();
   ```

The scheme is named `Bearer`. It accepts a token when all of the following are true:

- The token is signed with one of the project's signing keys. The API reads the keys from the project's Auth server and fetches them again when they rotate. A token signed with the legacy JSON Web Token (JWT) secret, or with a key the API hasn't fetched yet, is sent to the Auth server to verify.
- The token was issued by the project's Auth server, custom domains included.
- The token's audience is `authenticated`, the audience Supabase Auth gives signed-in users. To accept others, list them in `Supabase:Audiences`. The list replaces the default.
- The token hasn't expired.

A request with a missing or invalid token gets a `401` response from an endpoint that requires authorization. The app checks the settings at startup. It fails to start when `Url` isn't an absolute HTTP or HTTPS URL, or `PublishableKey` is empty.

To develop against the local Supabase stack, set `Url` to `http://127.0.0.1:54321` and `PublishableKey` to the key that `supabase status` prints. HTTP works only for loopback addresses.

## Read the user and restrict endpoints

The claims keep the names Supabase Auth gives them, such as `sub`, `role`, `aal`, and `is_anonymous`. Read them with the following extension methods on `ClaimsPrincipal`:

| Method | Returns |
| --- | --- |
| `GetSupabaseUserId()` | The user's ID as a `Guid`, the same ID as in `auth.users` and `auth.uid()`. Throws an `InvalidOperationException` on a request with no signed-in user |
| `IsAnonymousSupabaseUser()` | Whether the user signed in with [anonymous sign-in](https://supabase.com/docs/guides/auth/auth-anonymous). Returns `false` on a request with no signed-in user |
| `GetAppMetadata<T>()` | The user's `app_metadata`, which only the server can change |
| `GetUserMetadata<T>()` | The user's `user_metadata`, which the user can change. **Never** use it for authorization |

`GetAppMetadata<T>()` and `GetUserMetadata<T>()` match property names to keys in snake case, so `FullName` reads `full_name`. Without a type argument, they return a `JsonElement`.

`RequireAuthorization()` lets through any signed-in user, anonymous users included. To restrict an endpoint further, pass one of the following policies:

| Policy | Lets through |
| --- | --- |
| `SupabasePolicies.NonAnonymousUser` | Signed-in users who didn't sign in anonymously |
| `SupabasePolicies.Mfa` | Users who completed [multi-factor authentication (MFA)](https://supabase.com/docs/guides/auth/auth-mfa) in this session (`aal2` or higher) |

For example, the following endpoints require a permanent user and a user who completed MFA:

```
1app.MapPost("/checkout", () => Results.Ok())2    .RequireAuthorization(SupabasePolicies.NonAnonymousUser);3app.MapDelete("/account", () => Results.NoContent())4    .RequireAuthorization(SupabasePolicies.Mfa);
```

To build your own policies, add the same requirements with `RequireNonAnonymousUser()` and `RequireMfa()`. The following policy requires MFA and an `admin` flag in `app_metadata`:

```
1builder.Services.AddAuthorization(options => options.AddPolicy("Admin", policy => policy2    .RequireMfa()3    .RequireAssertion(context => context.User.GetAppMetadata<AppMetadata>()?.Admin == true)));
```

Declare the type that `app_metadata` is read into at the end of `Program.cs`, or in a file of its own:

```
1record AppMetadata(bool Admin);
```

## Call Supabase as the user

Register `IUserSupabaseClient` with `AddSupabaseUserClient()`. Each request gets its own client, which calls the project's Database, Storage, and Edge Functions with the request's access token. Postgres runs the queries as that user, so `auth.uid()` in your RLS policies returns their ID.

1. In `Program.cs`, register the client. It needs the scheme that `AddSupabaseJwtBearer()` adds.

   ```
   1builder.Services.AddAuthentication()2    .AddSupabaseJwtBearer(builder.Configuration.GetSection("Supabase"));3builder.Services.AddAuthorization();4builder.Services.AddSupabaseUserClient();
   ```
2. Inject `IUserSupabaseClient` in an endpoint, and query a table. Replace `YOUR_MODEL` with one of your models.

   ```
   1app.MapGet("/rows", async (IUserSupabaseClient supabase) =>2{3    var response = await supabase.From<YOUR_MODEL>().Get();4    return response.Models;5})6    .RequireAuthorization();
   ```

The client uses the `Url` and `PublishableKey` of the scheme. On a request with no valid token, it calls Supabase with the publishable key only, as the `anon` role. It covers `From()`, `Rpc()`, `Postgrest`, `Storage`, and `Functions`. It has no Auth or Realtime client. Resolving it outside an HTTP request throws an `InvalidOperationException`.

To set `SupabaseOptions` for the client, such as the database schema, pass `configureOptions`:

```
1builder.Services.AddSupabaseUserClient(configureOptions: options => options.Schema = "api");
```

`IUserSupabaseClient` is a separate registration from `Supabase.Client`. An app can register both, and use the `Supabase.Client` that `AddSupabase()` registers for calls that don't act as a user. For more on `AddSupabase()`, see [Use dependency injection](https://supabase.com/docs/reference/csharp/initializing-dependency-injection).

## Use a scheme name other than Bearer

If your API already uses the `Bearer` scheme for another issuer, name the Supabase scheme yourself.

Pass the same name to `AddSupabaseUserClient()`, and select the scheme in the policies of its endpoints. `SupabasePolicies.NonAnonymousUser` and `SupabasePolicies.Mfa` select no scheme, so with two schemes, build the policy yourself with `RequireNonAnonymousUser()` or `RequireMfa()`. Replace `YOUR_ISSUER_URL` with the URL of the other issuer:

```
1builder.Services.AddAuthentication()2    .AddJwtBearer(options => options.Authority = "YOUR_ISSUER_URL")3    .AddSupabaseJwtBearer("Supabase", builder.Configuration.GetSection("Supabase"));4builder.Services.AddAuthorization();5builder.Services.AddSupabaseUserClient(authenticationScheme: "Supabase");67var app = builder.Build();89app.MapGet("/me", (ClaimsPrincipal user) => user.GetSupabaseUserId())10    .RequireAuthorization(policy => policy.AddAuthenticationSchemes("Supabase").RequireAuthenticatedUser());11app.MapGet("/account", (ClaimsPrincipal user) => user.GetSupabaseUserId())12    .RequireAuthorization(policy => policy.AddAuthenticationSchemes("Supabase").RequireNonAnonymousUser());
```

## Customize the JWT bearer options

To change the underlying `JwtBearerOptions`, events included, pass a second delegate to `AddSupabaseJwtBearer()`. It runs after the Supabase defaults, so what it sets wins:

```
1builder.Services.AddAuthentication()2    .AddSupabaseJwtBearer(builder.Configuration.GetSection("Supabase"),3        jwtBearer => jwtBearer.TokenValidationParameters.ClockSkew = TimeSpan.FromSeconds(30));
```

## Test the API with a signed-in user

To check the API accepts a user's token, sign in as the user, then call the `/me` endpoint:

1. Run the app with `dotnet run`, and note the URL after `Now listening on`.
2. Sign in with the user's email and password to get an access token. Replace `YOUR_PROJECT_URL` and `YOUR_PUBLISHABLE_KEY` with your project URL and publishable key, and `YOUR_EMAIL` and `YOUR_PASSWORD` with the user's credentials:

   Project URL

   project: No project found

   Publishable key

   project: No project found

   ```
   1curl -X POST "YOUR_PROJECT_URL/auth/v1/token?grant_type=password" \2  -H "apikey: YOUR_PUBLISHABLE_KEY" \3  -H "Content-Type: application/json" \4  -d '{"email": "YOUR_EMAIL", "password": "YOUR_PASSWORD"}'
   ```

   Copy the `access_token` value from the response.
3. Call the endpoint with the token. Replace `YOUR_APP_URL` with the app's URL, and `YOUR_ACCESS_TOKEN` with the token:

   ```
   1curl "YOUR_APP_URL/me" -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
   ```

   The response is the user's ID. Requests without the `Authorization` header return a `401` response.

## Next steps

- [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security): write the policies that decide which rows each user can read and change.
- [Multi-factor authentication](https://supabase.com/docs/guides/auth/auth-mfa): let users reach `aal2`, so they pass the `SupabasePolicies.Mfa` policy.
- [C# reference](https://supabase.com/docs/reference/csharp): sign users in from a .NET app and send their access token to your API.

## Related resources

- [JSON Web Tokens (JWT)](https://supabase.com/docs/guides/auth/jwts): what an access token holds and how Supabase signs it.
- [JWT claims reference](https://supabase.com/docs/guides/auth/jwt-fields): every claim the access token carries.
- [JWT signing keys](https://supabase.com/docs/guides/auth/signing-keys): how signing keys rotate, and why the API fetches them again.