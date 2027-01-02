---
source_url: https://supabase.com/docs/guides/auth/managing-user-data
fetched_at: 2027-01-02T13:08:51+00:00
---

For AI agents: the documentation index is at [llms.txt](https://supabase.com/docs/llms.txt). Guide pages have a markdown version at the same path with .md appended, before any query string or fragment.

[Skip to content](https://supabase.com/docs/guides/auth/managing-user-data#docs-content-container)

Updated Dec 2, 2026

# User Management

View, delete, and export user information.

You can view your users on the [Users page](https://supabase.com/dashboard/project/_/auth/users) of the Dashboard. You can also view the contents of the Auth schema in the [Table Editor](https://supabase.com/dashboard/project/_/editor).

## Accessing user data via API

For security, the Auth schema is not exposed in the auto-generated API. If you want to access users data via the API, you can create your own user tables in the `public` schema.

Make sure to protect the table by enabling [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security) and only granting the necessary privileges for each role. Reference the `auth.users` table to ensure data integrity. Specify `on delete cascade` in the reference. For example, a `public.profiles` table might look like this:

```
1create table public.profiles (2  id uuid not null references auth.users on delete cascade,3  first_name text,4  last_name text,56  primary key (id)7);89-- Grant the privileges the roles need10GRANT SELECT ON public.profiles TO anon;11GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;12GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO service_role;1314-- Enable row level security for the table15alter table public.profiles enable row level security;
```

Only use primary keys as [foreign key references](https://www.postgresql.org/docs/current/tutorial-fk.html) for schemas and tables like `auth.users` which are managed by Supabase. Postgres lets you specify a foreign key reference for columns backed by a unique index (not necessarily primary keys).

Primary keys are **guaranteed not to change**. Columns, indices, constraints or other database objects managed by Supabase **may change at any time** and you should be careful when referencing them directly.

To create a row in your `public.profiles` table every time a user signs up, set up a trigger. If the trigger fails, it could block signups, so test your code thoroughly.

```
1-- inserts a row into public.profiles2create function public.handle_new_user()3returns trigger4language plpgsql5security definer set search_path = ''6as $$7begin8  insert into public.profiles (id, first_name, last_name)9  values (new.id, new.raw_user_meta_data ->> 'first_name', new.raw_user_meta_data ->> 'last_name');10  return new;11end;12$$;1314-- trigger the function every time a user is created15create trigger on_auth_user_created16  after insert on auth.users17  for each row execute procedure public.handle_new_user();
```

Put the schema in front of every table, function, and type in this function that isn't built in, such as `public.profiles`. The function sets `search_path = ''`, so Postgres can't find a name like `profiles` without its schema. The trigger then fails, and every sign-up fails with `Database error saving new user`. To learn why the search path stays empty, see [Security `definer` vs `invoker`](https://supabase.com/docs/guides/database/functions#security-definer-vs-invoker).

Don't insert the profile from the client after sign-up. The trigger already creates it, and the table has no insert policy, so a client insert fails with `new row violates row-level security policy for table "profiles"`. The trigger can insert the row because the function is `security definer`: it runs as its owner. A function created in the Dashboard or by a migration is owned by `postgres`, which bypasses Row Level Security.

With RLS enabled and no policies, the `anon` and `authenticated` roles can't read or change any row of `public.profiles`. The following policies let each signed-in user read and update only their own profile:

```
1-- Each user can read their own profile2create policy "Users can view their own profile"3on public.profiles for select4to authenticated5using ( (select auth.uid()) = id );67-- Each user can update their own profile8create policy "Users can update their own profile"9on public.profiles for update10to authenticated11using ( (select auth.uid()) = id )12with check ( (select auth.uid()) = id );
```

`auth.uid()` returns the ID of the user making the request. In the update policy, `using` limits which rows a user can update, and `with check` stops them from changing the row's `id` to another user's.

For other patterns, such as [profiles that everyone can read](https://supabase.com/docs/guides/database/postgres/row-level-security#authenticated-and-unauthenticated-roles), see the [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security) guide.

## Adding and retrieving user metadata

You can assign metadata to users on sign up:

JavaScriptDartSwiftKotlinC#

```
1import { createClient } from '@supabase/supabase-js'2const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_KEY!)34// ---cut---5const { data, error } = await supabase.auth.signUp({6  email: 'valid.email@supabase.io',7  password: 'example-password',8  options: {9    data: {10      first_name: 'John',11      age: 27,12    },13  },14})
```

```
1final res = await supabase.auth.signUp(2  email: 'valid.email@supabase.io',3  password: 'example-password',4  data: {5    'first_name': 'John',6    'age': 27,7  },8);
```

```
1try await supabase.auth.signUp(2  email: "valid.email@supabase.io",3  password: "example-password",4  data: [5    "first_name": .string("John"),6    "age": .integer(27),7  ]8)
```

```
1val data = supabase.auth.signUpWith(Email) {2    email = "valid.email@supabase.io"3    password = "example-password"4    data = buildJsonObject {5        put("first_name", "John")6        put("age", 27)7    }8}
```

```
1var session = await supabase.Auth.SignUp("valid.email@supabase.io", "example-password", new SignUpOptions2{3    Data = new Dictionary<string, object>4    {5        { "first_name", "John" },6        { "age", 27 }7    }8});
```

User metadata is stored on the `raw_user_meta_data` column of the `auth.users` table. To view the metadata:

JavaScriptDartSwiftKotlinC#

```
1import { createClient } from '@supabase/supabase-js'2const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_KEY!)34// ---cut---5const {6  data: { user },7} = await supabase.auth.getUser()8let metadata = user?.user_metadata
```

```
1final User? user = supabase.auth.currentUser;2final Map<String, dynamic>? metadata = user?.userMetadata;
```

```
1let user = try await supabase.auth.user()2let metadata = user.userMetadata
```

```
1val user = supabase.auth.retrieveUserForCurrentSession()2//Or you can use the user from the current session:3val user = supabase.auth.currentUserOrNull()4val metadata = user?.userMetadata
```

```
1var user = supabase.Auth.CurrentUser;2var metadata = user?.UserMetadata;
```

Users can edit their own user metadata, so a role or tenant ID stored there lets a user grant themselves access. Any signed-in user can add, overwrite, or remove fields in their `user_metadata`, and Supabase Auth doesn't check the values. In JavaScript, that's `updateUser()` with `data`. Don't use user metadata, including the `user_metadata` claim in the JWT, in RLS policies or authorization logic.

Store values that users must not change in `app_metadata`, which is saved in the `raw_app_meta_data` column. Users can't change it themselves. Set it from a trusted server with your project's [secret key](https://supabase.com/docs/guides/getting-started/api-keys), for example with [`auth.admin.updateUserById()`](https://supabase.com/docs/reference/javascript/auth-admin-updateuserbyid). For more information about both fields, see [the user object](https://supabase.com/docs/guides/auth/users#the-user-object) and [`auth.jwt()`](https://supabase.com/docs/guides/database/postgres/row-level-security#authjwt) in the Row Level Security guide.

## Deleting users

You may delete users directly or via the management console at Authentication > Users. Note that deleting a user from the `auth.users` table does not automatically sign out a user. As Supabase makes use of JSON Web Tokens (JWT), a user's JWT will remain "valid" until it has expired.

You cannot delete a user if they are the owner of any objects in Supabase Storage.

You will encounter an error when you try to delete an Auth user that owns any Storage objects. If this happens, try deleting all the objects for that user, or reassign ownership to another user.

### Removing account access

When the goal is to remove an account so it can no longer access your app, delete the auth user with [`auth.admin.deleteUser()`](https://supabase.com/docs/reference/javascript/auth-admin-deleteuser). With the default `shouldSoftDelete: false`, this removes the row from `auth.users`, which cascades to `auth.sessions` and invalidates the user's refresh tokens — so the account can no longer mint new access tokens.

A few things are *not* a substitute for deleting the user:

- A temporary [ban](https://supabase.com/docs/reference/javascript/auth-admin-updateuserbyid) only blocks sign-in for its duration and does not revoke existing sessions.
- Marking the account as deleted only in your own application tables leaves the `auth.users` row intact, so it can still authenticate and refresh.

Deleting the user still cannot retroactively invalidate an access token that was already issued. Supabase access tokens are stateless JWTs, so a token already in the user's hands stays valid until its `exp` claim passes, and during that window the account can still call the API. You have two ways to handle this window:

- **Bound it:** keep the [access token (JWT) expiry](https://supabase.com/docs/guides/auth/sessions) short, so any outstanding token expires soon after you delete the user.
- **Close it for sensitive operations:** validate the `session_id` claim against the `auth.sessions` table on those operations. Because deleting the user removes the session row, an outstanding token fails this check — but only on the requests where you perform it; other API calls still accept the token until `exp`.

See [User sessions](https://supabase.com/docs/guides/auth/sessions) for details.

## Exporting users

As Supabase is built on top of Postgres, you can query the `auth.users` and `auth.identities` tables via the `SQL Editor` tab to extract all users:

```
1select * from auth.users;
```

You can then export the results as CSV.