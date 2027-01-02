---
source_url: https://supabase.com/docs/guides/auth/quickstarts/with-expo-react-native-social-sign-in
fetched_at: 2027-01-02T13:08:51+00:00
---

For AI agents: the documentation index is at [llms.txt](https://supabase.com/docs/llms.txt). Guide pages have a markdown version at the same path with .md appended, before any query string or fragment.

[Skip to content](https://supabase.com/docs/guides/auth/quickstarts/with-expo-react-native-social-sign-in#docs-content-container)

Updated Dec 8, 2026

# Build a Social Sign-in App with Expo React Native

This tutorial demonstrates how to build a React Native app with [Expo](https://expo.dev/) that implements social sign-in. The app showcases a complete authentication flow with protected navigation using:

- [Supabase Database](https://supabase.com/docs/guides/database/overview) - a Postgres database for storing your user data with [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security) to ensure data is protected and users can only access their own information.
- [Supabase Auth](https://supabase.com/docs/guides/auth) - enables users to sign in through social sign-in providers (Apple and Google).

![The app's login screen in a web browser, an Android emulator, and an iPhone simulator. Each screen shows the Supabase logo, a Login heading, and buttons to sign in with Apple and Google.](https://supabase.com/docs/img/supabase-expo-social-auth-login.png)

If you get stuck while working through this guide, refer to the [full example on GitHub](https://github.com/supabase/supabase/tree/master/examples/auth/expo-social-auth).

## Project setup

Before you start building you need to set up the Database and API. You can do this by starting a new Project in Supabase and then creating a "schema" inside the database.

### Create a project

1. [Create a new project](https://supabase.com/dashboard) in the Supabase Dashboard.
2. Enter your project details.
3. Wait for the new database to launch.

### Set up the database schema

Now set up the database schema. You can use the "User Management Starter" quickstart in the SQL Editor, or you can copy/paste the SQL from below and run it.

DashboardSQL

1. Go to the [SQL Editor](https://supabase.com/dashboard/project/_/sql) page in the Dashboard.
2. Click **User Management Starter** under the **Reference > Examples** tab.
3. Click **Run**.

You can pull the database schema down to your local project by running the `db pull` command. Read the [local development docs](https://supabase.com/docs/guides/local-development/database-migrations#link-your-project) for detailed instructions.

```
1supabase link --project-ref <project-id>2# You can get <project-id> from your project's dashboard URL: https://supabase.com/dashboard/project/<project-id>3supabase db pull --remote
```

When working locally you can run the following command to create a new migration file:

```
1supabase migration new user_management_starter
```

```
1-- Create a table for public profiles2create table profiles (3  id uuid references auth.users not null primary key,4  updated_at timestamp with time zone,5  username text unique,6  full_name text,7  avatar_url text,8  website text,910  constraint username_length check (char_length(username) >= 3)11);1213-- Grant the privileges roles need14GRANT SELECT ON public.profiles TO anon;15GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;1617-- Set up Row Level Security (RLS)18-- See https://supabase.com/docs/guides/database/postgres/row-level-security for more details.19alter table profiles20  enable row level security;2122create policy "Public profiles are viewable by everyone." on profiles23  for select using (true);2425create policy "Users can insert their own profile." on profiles26  for insert with check ((select auth.uid()) = id);2728create policy "Users can update own profile." on profiles29  for update using ((select auth.uid()) = id);3031-- This trigger automatically creates a profile entry when a new user signs up via Supabase Auth.32-- See https://supabase.com/docs/guides/auth/managing-user-data#using-triggers for more details.33create function public.handle_new_user()34returns trigger35set search_path = ''36as $$37begin38  insert into public.profiles (id, full_name, avatar_url)39  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');40  return new;41end;42$$ language plpgsql security definer;43create trigger on_auth_user_created44  after insert on auth.users45  for each row execute procedure public.handle_new_user();4647-- Set up Storage!48insert into storage.buckets (id, name)49  values ('avatars', 'avatars');5051-- Set up access controls for storage. Allows downloading object with public key52-- See https://supabase.com/docs/guides/storage/security/access-control#policy-examples for more details.53create policy "Avatar images are publicly accessible." on storage.objects54  for select using (bucket_id = 'avatars' and storage.allow_any_operation(array['object.get_authenticated_info', 'object.get_authenticated']));5556create policy "Signed-in users can upload an avatar." on storage.objects57  for insert to authenticated with check (bucket_id = 'avatars');5859create policy "Anyone can update their own avatar." on storage.objects60  for update using ((select auth.uid()) = owner) with check (bucket_id = 'avatars');
```

### Get API details

To interact with data in database tables, you use the client libraries that wrap [the auto-generated Data API endpoints](https://supabase.com/docs/guides/api), authenticating using the Project URL and key from [the project **Connect** dialog](https://supabase.com/dashboard/project/_?showConnect=true&connectTab=mobiles&framework=exporeactnative).

Project URL

project: No project found

Publishable key

project: No project found

See [API keys](https://supabase.com/docs/guides/getting-started/api-keys) for a full explanation of all key types, their uses, and where to find them.

## Building the app

Start by building the React Native app from scratch.

### Initialize a React Native app

Use [Expo](https://docs.expo.dev/get-started/create-a-project/) to initialize an app called `expo-social-auth` with the [standard template](https://docs.expo.dev/more/create-expo/#--template):

```
1npx create-expo-app@latest23cd expo-social-auth
```

Install the additional dependencies:

- [supabase-js](https://github.com/supabase/supabase-js)
- [@react-native-async-storage/async-storage](https://github.com/react-native-async-storage/async-storage) - A key-value store for React Native.
- [expo-secure-store](https://docs.expo.dev/versions/latest/sdk/securestore/) - Provides a way to securely store key-value pairs locally on the device.
- [expo-splash-screen](https://docs.expo.dev/versions/latest/sdk/splash-screen/) - Provides a way to programmatically manage the splash screen.

```
1npx expo install @supabase/supabase-js @react-native-async-storage/async-storage expo-secure-store expo-splash-screen
```

Now, create a helper file to initialize the Supabase client for both web and React Native platforms using platform-specific [storage adapters](https://docs.expo.dev/develop/user-interface/store-data/): [Expo SecureStore](https://docs.expo.dev/develop/user-interface/store-data/#secure-storage) for mobile and [AsyncStorage](https://docs.expo.dev/develop/user-interface/store-data/#async-storage) for web.

AsyncStorageSecureStore

lib/supabase.web.ts

```
1import AsyncStorage from '@react-native-async-storage/async-storage'2import { createClient } from '@supabase/supabase-js'3import 'react-native-url-polyfill/auto'45const isSSR = typeof window === 'undefined'67const ExpoWebSecureStoreAdapter = {8  getItem: (key: string) => {9    if (isSSR) return null10    console.debug('getItem', { key })11    return AsyncStorage.getItem(key)12  },13  setItem: (key: string, value: string) => {14    if (isSSR) return15    return AsyncStorage.setItem(key, value)16  },17  removeItem: (key: string) => {18    if (isSSR) return19    return AsyncStorage.removeItem(key)20  },21}2223export const supabase = createClient(24  process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',25  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '',26  {27    auth: {28      storage: ExpoWebSecureStoreAdapter,29      autoRefreshToken: true,30      persistSession: true,31      detectSessionInUrl: false,32    },33  }34)
```

[View source](https://github.com/supabase/supabase/blob/462db7f633755ee69a5ea0c7d5f1d2268389cd3a/examples/auth/expo-social-auth/lib/supabase.web.ts)

If you want to encrypt the user's session information, use `aes-js` and store the encryption key in [Expo SecureStore](https://docs.expo.dev/versions/latest/sdk/securestore/). The [`aes-js` library](https://github.com/ricmoo/aes-js) is a reputable JavaScript-only implementation of the AES encryption algorithm in CTR mode. A new 256-bit encryption key is generated using the `react-native-get-random-values` library. This key is stored inside Expo's SecureStore, while the value is encrypted and placed inside AsyncStorage.

Make sure that:

- You keep the `expo-secure-storage`, `aes-js` and `react-native-get-random-values` libraries up-to-date.
- Choose the correct [`SecureStoreOptions`](https://docs.expo.dev/versions/latest/sdk/securestore/#securestoreoptions) for your app's needs. E.g. [`SecureStore.WHEN_UNLOCKED`](https://docs.expo.dev/versions/latest/sdk/securestore/#securestorewhen_unlocked) regulates when the data can be accessed.
- Carefully consider optimizations or other modifications to the above example, as those can lead to introducing subtle security vulnerabilities.

Implement a `ExpoSecureStoreAdapter` to pass in as Auth storage adapter for the `supabase-js` client:

lib/supabase.ts

```
1import { createClient } from '@supabase/supabase-js'2import { deleteItemAsync, getItemAsync, setItemAsync } from 'expo-secure-store'34const ExpoSecureStoreAdapter = {5  getItem: (key: string) => {6    console.debug('getItem', { key, getItemAsync })7    return getItemAsync(key)8  },9  setItem: (key: string, value: string) => {10    if (value.length > 2048) {11      console.warn(12        'Value being stored in SecureStore is larger than 2048 bytes and it may not be stored successfully. In a future SDK version, this call may throw an error.'13      )14    }15    return setItemAsync(key, value)16  },17  removeItem: (key: string) => {18    return deleteItemAsync(key)19  },20}2122export const supabase = createClient(23  process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',24  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '',25  {26    auth: {27      storage: ExpoSecureStoreAdapter as any,28      autoRefreshToken: true,29      persistSession: true,30      detectSessionInUrl: false,31    },32  }33)
```

[View source](https://github.com/supabase/supabase/blob/462db7f633755ee69a5ea0c7d5f1d2268389cd3a/examples/auth/expo-social-auth/lib/supabase.ts)

### Set up environment variables

You need the API URL and the `publishable` key copied [earlier](https://supabase.com/docs/guides/auth/quickstarts/with-expo-react-native-social-sign-in#get-api-details). These variables are safe to expose in your Expo app since Supabase has [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security) enabled on your database.

Create a `.env` file containing these variables:

.env

```
1EXPO_PUBLIC_SUPABASE_URL=""2EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=""3EXPO_PUBLIC_APPLE_AUTH_SERVICE_ID=""4EXPO_PUBLIC_APPLE_AUTH_REDIRECT_URI=""5EXPO_PUBLIC_GOOGLE_AUTH_WEB_CLIENT_ID=""
```

[View source](https://github.com/supabase/supabase/blob/462db7f633755ee69a5ea0c7d5f1d2268389cd3a/examples/auth/expo-social-auth/.env.template)

### Set up protected navigation

Next, you need to protect app navigation to prevent unauthenticated users from accessing protected routes. Use the [Expo `SplashScreen`](https://docs.expo.dev/versions/latest/sdk/splash-screen/) to display a loading screen while fetching the user profile and verifying authentication status.

#### Create the `AuthContext`

Create [a React context](https://react.dev/learn/passing-data-deeply-with-context) to manage the authentication session, making it accessible from any component:

hooks/use-auth-context.tsx

```
1import { createContext, useContext } from 'react'23export type AuthData = {4  claims?: Record<string, any> | null5  profile?: any | null6  isLoading: boolean7  isLoggedIn: boolean8}910export const AuthContext = createContext<AuthData>({11  claims: undefined,12  profile: undefined,13  isLoading: true,14  isLoggedIn: false,15})1617export const useAuthContext = () => useContext(AuthContext)
```

[View source](https://github.com/supabase/supabase/blob/462db7f633755ee69a5ea0c7d5f1d2268389cd3a/examples/auth/expo-social-auth/hooks/use-auth-context.tsx)

#### Create the `AuthProvider`

Next, create a provider component to manage the authentication session throughout the app:

providers/auth-provider.tsx

```
1import { AuthContext } from '@/hooks/use-auth-context'2import { supabase } from '@/lib/supabase'3import { PropsWithChildren, useEffect, useState } from 'react'45export default function AuthProvider({ children }: PropsWithChildren) {6  const [claims, setClaims] = useState<Record<string, any> | undefined | null>()7  const [profile, setProfile] = useState<any>()8  const [isLoading, setIsLoading] = useState<boolean>(true)910  // Fetch the claims once, and subscribe to auth state changes11  useEffect(() => {12    const fetchClaims = async () => {13      setIsLoading(true)1415      const { data, error } = await supabase.auth.getClaims()1617      if (error) {18        console.error('Error fetching claims:', error)19      }2021      setClaims(data?.claims ?? null)22      setIsLoading(false)23    }2425    fetchClaims()2627    const {28      data: { subscription },29    } = supabase.auth.onAuthStateChange(async (_event, _session) => {30      console.log('Auth state changed:', { event: _event })31      const { data } = await supabase.auth.getClaims()32      setClaims(data?.claims ?? null)33    })3435    // Cleanup subscription on unmount36    return () => {37      subscription.unsubscribe()38    }39  }, [])4041  // Fetch the profile when the claims change42  useEffect(() => {43    const fetchProfile = async () => {44      setIsLoading(true)4546      if (claims) {47        const { data } = await supabase.from('profiles').select('*').eq('id', claims.sub).single()4849        setProfile(data)50      } else {51        setProfile(null)52      }5354      setIsLoading(false)55    }5657    fetchProfile()58  }, [claims])5960  return (61    <AuthContext.Provider62      value={{63        claims,64        isLoading,65        profile,66        isLoggedIn: claims != undefined,67      }}68    >69      {children}70    </AuthContext.Provider>71  )72}
```

[View source](https://github.com/supabase/supabase/blob/462db7f633755ee69a5ea0c7d5f1d2268389cd3a/examples/auth/expo-social-auth/providers/auth-provider.tsx)

#### Create the `SplashScreenController`

Create a `SplashScreenController` component to display the [Expo `SplashScreen`](https://docs.expo.dev/versions/latest/sdk/splash-screen/) while the authentication session is loading:

components/splash-screen-controller.tsx

```
1import { useAuthContext } from '@/hooks/use-auth-context'2import { SplashScreen } from 'expo-router'34SplashScreen.preventAutoHideAsync()56export function SplashScreenController() {7  const { isLoading } = useAuthContext()89  if (!isLoading) {10    SplashScreen.hideAsync()11  }1213  return null14}
```

[View source](https://github.com/supabase/supabase/blob/462db7f633755ee69a5ea0c7d5f1d2268389cd3a/examples/auth/expo-social-auth/components/splash-screen-controller.tsx)

### Create a sign-out component

Create a sign-out button component to handle user sign-out:

components/social-auth-buttons/sign-out-button.tsx

```
1import { supabase } from '@/lib/supabase'2import React from 'react'3import { Button } from 'react-native'45async function onSignOutButtonPress() {6  const { error } = await supabase.auth.signOut()78  if (error) {9    console.error('Error signing out:', error)10  }11}1213export default function SignOutButton() {14  return <Button title="Sign out" onPress={onSignOutButtonPress} />15}
```

[View source](https://github.com/supabase/supabase/blob/462db7f633755ee69a5ea0c7d5f1d2268389cd3a/examples/auth/expo-social-auth/components/social-auth-buttons/sign-out-button.tsx)

And add it to the `app/(tabs)/index.tsx` file used to display the user profile data and the sign-out button:

app/(tabs)/index.tsx

```
1import { Image } from 'expo-image'2import { StyleSheet } from 'react-native'34import { HelloWave } from '@/components/hello-wave'5import ParallaxScrollView from '@/components/parallax-scroll-view'6import { ThemedText } from '@/components/themed-text'7import { ThemedView } from '@/components/themed-view'8import SignOutButton from '@/components/social-auth-buttons/sign-out-button'9import { useAuthContext } from '@/hooks/use-auth-context'1011export default function HomeScreen() {12  const { profile } = useAuthContext()1314  return (15    <ParallaxScrollView16      headerBackgroundColor={{ light: '#A1CEDC', dark: '#1D3D47' }}17      headerImage={18        <Image19          source={require('@/assets/images/partial-react-logo.png')}20          style={styles.reactLogo}21        />22      }23    >24      <ThemedView style={styles.titleContainer}>25        <ThemedText type="title">Welcome!</ThemedText>26        <HelloWave />27      </ThemedView>28      <ThemedView style={styles.stepContainer}>29        <ThemedText type="subtitle">Username</ThemedText>30        <ThemedText>{profile?.username}</ThemedText>31        <ThemedText type="subtitle">Full name</ThemedText>32        <ThemedText>{profile?.full_name}</ThemedText>33      </ThemedView>34      <SignOutButton />35    </ParallaxScrollView>36  )37}3839const styles = StyleSheet.create({40  titleContainer: {41    flexDirection: 'row',42    alignItems: 'center',43    gap: 8,44  },45  stepContainer: {46    gap: 8,47    marginBottom: 8,48  },49  reactLogo: {50    height: 178,51    width: 290,52    bottom: 0,53    left: 0,54    position: 'absolute',55  },56})
```

[View source](https://github.com/supabase/supabase/blob/462db7f633755ee69a5ea0c7d5f1d2268389cd3a/examples/auth/expo-social-auth/app/%28tabs%29/index.tsx)

### Create a sign-in screen

Next, create a basic sign-in screen component:

app/login.tsx

```
1import { Link, Stack } from 'expo-router'2import { StyleSheet } from 'react-native'34import { ThemedText } from '@/components/themed-text'5import { ThemedView } from '@/components/themed-view'67export default function LoginScreen() {8  return (9    <>10      <Stack.Screen options={{ title: 'Login' }} />11      <ThemedView style={styles.container}>12        <ThemedText type="title">Login</ThemedText>13        <Link href="/" style={styles.link}>14          <ThemedText type="link">Try to navigate to home screen!</ThemedText>15        </Link>16      </ThemedView>17    </>18  )19}2021const styles = StyleSheet.create({22  container: {23    flex: 1,24    alignItems: 'center',25    justifyContent: 'center',26    padding: 20,27  },28  link: {29    marginTop: 15,30    paddingVertical: 15,31  },32})
```

[View source](https://github.com/supabase/supabase/blob/462db7f633755ee69a5ea0c7d5f1d2268389cd3a/examples/auth/expo-social-auth/app/login.tsx)

#### Implement protected routes

Wrap the navigation with the `AuthProvider` and `SplashScreenController`.

Using [Expo Router's protected routes](https://docs.expo.dev/router/advanced/authentication/#using-protected-routes), you can secure navigation:

app/\_layout.tsx

```
1import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native'2import { Stack } from 'expo-router'3import { StatusBar } from 'expo-status-bar'4import 'react-native-reanimated'56import { SplashScreenController } from '@/components/splash-screen-controller'78import { useAuthContext } from '@/hooks/use-auth-context'9import { useColorScheme } from '@/hooks/use-color-scheme'10import AuthProvider from '@/providers/auth-provider'1112// Separate RootNavigator so we can access the AuthContext13function RootNavigator() {14  const { isLoggedIn } = useAuthContext()1516  return (17    <Stack>18      <Stack.Protected guard={isLoggedIn}>19        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />20      </Stack.Protected>21      <Stack.Protected guard={!isLoggedIn}>22        <Stack.Screen name="login" options={{ headerShown: false }} />23      </Stack.Protected>24      <Stack.Screen name="+not-found" />25    </Stack>26  )27}2829export default function RootLayout() {30  const colorScheme = useColorScheme()3132  return (33    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>34      <AuthProvider>35        <SplashScreenController />36        <RootNavigator />37        <StatusBar style="auto" />38      </AuthProvider>39    </ThemeProvider>40  )41}
```

[View source](https://github.com/supabase/supabase/blob/462db7f633755ee69a5ea0c7d5f1d2268389cd3a/examples/auth/expo-social-auth/app/_layout.tsx)

You can now test the app by running:

```
1npx expo prebuild2npx expo start --clear
```

Verify that the app works as expected. The splash screen displays while fetching the user profile, and the sign-in page appears even when attempting to navigate to the home screen using the `Link` button.

By default Supabase Auth requires email verification before a session is created for the user. To support email verification you need to [implement deep link handling](https://supabase.com/docs/guides/auth/native-mobile-deep-linking?platform=react-native)!

While testing, you can disable email confirmation in your [project's email auth provider settings](https://supabase.com/dashboard/project/_/auth/providers).

## Integrate social sign-in

Now integrate social sign-in with Supabase Auth, starting with Apple authentication. If you only need to implement Google authentication, you can skip to the [Google authentication](https://supabase.com/docs/guides/auth/quickstarts/with-expo-react-native-social-sign-in#google-authentication) section.

### Apple authentication

Start by adding the button inside the sign-in screen:

app/login.tsx

```
1…2import AppleSignInButton from '@/components/social-auth-buttons/apple/apple-sign-in-button';3…4export default function LoginScreen() {5  return (6    <>7      <Stack.Screen options={{ title: 'Login' }} />8      <ThemedView style={styles.container}>9        …10        <AppleSignInButton />11        …12      </ThemedView>13    </>14  );15}16…
```

For Apple authentication, you can choose between:

- [Invertase's React Native Apple Authentication library](https://github.com/invertase/react-native-apple-authentication) - that supports iOS, Android
- [react-apple-signin-auth](https://react-apple-signin-auth.ahmedtokyo.com/) - that supports Web, also suggested by Invertase
- [Expo's AppleAuthentication library](https://docs.expo.dev/versions/latest/sdk/apple-authentication/) - that supports iOS only

For either option, you need to obtain a Service ID from the [Apple Developer Console](https://supabase.com/docs/guides/auth/social-sign-in/auth-apple?queryGroups=framework&framework=nextjs&queryGroups=platform&platform=web#configuration-web-oauth).

To enable Apple sign-up on Android and Web, you also need to register the tunnelled URL (e.g., `https://arnrer1-anonymous-8081.exp.direct`) obtained by running:

```
1npx expo start --tunnel
```

And add it to the **Redirect URLs** field in [your Supabase dashboard Authentication configuration](https://supabase.com/dashboard/project/_/auth/url-configuration).

For more information, follow the [Supabase Sign in with Apple](https://supabase.com/docs/guides/auth/social-sign-in/auth-apple) guide.

InvertaseWebExpo

#### Prerequisites

Before proceeding, ensure you have followed the Invertase prerequisites documented in the [Invertase Initial Setup Guide](https://github.com/invertase/react-native-apple-authentication/blob/main/docs/INITIAL_SETUP.md) and the [Invertase Android Setup Guide](https://github.com/invertase/react-native-apple-authentication/blob/main/docs/ANDROID_EXTRA.md).

You need to add two new environment variables to the `.env` file:

```
1EXPO_PUBLIC_APPLE_AUTH_SERVICE_ID="YOUR_APPLE_AUTH_SERVICE_ID"2EXPO_PUBLIC_APPLE_AUTH_REDIRECT_URI="YOUR_APPLE_AUTH_REDIRECT_URI"
```

#### iOS

Install the `@invertase/react-native-apple-authentication` library:

```
1npx expo install @invertase/react-native-apple-authentication
```

Then create the iOS specific button component `AppleSignInButton`:

components/social-auth-buttons/apple/apple-sign-in-button.ios.tsx

```
1import { supabase } from '@/lib/supabase'2import { AppleButton, appleAuth } from '@invertase/react-native-apple-authentication'3import type { SignInWithIdTokenCredentials } from '@supabase/supabase-js'4import { router } from 'expo-router'5import { Platform } from 'react-native'67async function onAppleButtonPress() {8  // Performs login request9  const appleAuthRequestResponse = await appleAuth.performRequest({10    requestedOperation: appleAuth.Operation.LOGIN,11    // Note: it appears putting FULL_NAME first is important, see issue #29312    requestedScopes: [appleAuth.Scope.FULL_NAME, appleAuth.Scope.EMAIL],13  })1415  // Get the current authentication state for user16  // Note: This method must be tested on a real device. On the iOS simulator it always throws an error.17  const credentialState = await appleAuth.getCredentialStateForUser(appleAuthRequestResponse.user)1819  console.log('Apple sign in successful:', { credentialState, appleAuthRequestResponse })2021  if (22    credentialState === appleAuth.State.AUTHORIZED &&23    appleAuthRequestResponse.identityToken &&24    appleAuthRequestResponse.authorizationCode25  ) {26    const signInWithIdTokenCredentials: SignInWithIdTokenCredentials = {27      provider: 'apple',28      token: appleAuthRequestResponse.identityToken,29      nonce: appleAuthRequestResponse.nonce,30      access_token: appleAuthRequestResponse.authorizationCode,31    }3233    const { data, error } = await supabase.auth.signInWithIdToken(signInWithIdTokenCredentials)3435    if (error) {36      console.error('Error signing in with Apple:', error)37    }3839    if (data) {40      console.log('Apple sign in successful:', data)41      router.navigate('/(tabs)')42    }43  }44}4546export default function AppleSignInButton() {47  if (Platform.OS !== 'ios') {48    return <></>49  }5051  return (52    <AppleButton53      buttonStyle={AppleButton.Style.BLACK}54      buttonType={AppleButton.Type.SIGN_IN}55      style={{ width: 160, height: 45 }}56      onPress={() => onAppleButtonPress()}57    />58  )59}
```

[View source](https://github.com/supabase/supabase/blob/462db7f633755ee69a5ea0c7d5f1d2268389cd3a/examples/auth/expo-social-auth/components/social-auth-buttons/apple/apple-sign-in-button.ios.tsx)

To test functionality on the simulator, remove the `getCredentialStateForUser` check:

components/social-auth-buttons/apple/apple-sign-in-button.ios.tsx

```
1…2const credentialState = await appleAuth.getCredentialStateForUser(appleAuthRequestResponse.user);3…
```

Enable the Apple authentication capability in iOS:

app.json

```
1{2  "expo": {3    …4    "ios": {5      …6      "usesAppleSignIn": true7      …8    },9    …10  }11}
```

Add the capabilities to the `Info.plist` file by following the [Expo documentation](https://docs.expo.dev/build-reference/ios-capabilities/#xcode).

Before testing the app, if you've already built the iOS app, clean the project artifacts:

```
1npx react-native-clean-project clean-project-auto
```

If issues persist, try completely cleaning the cache, as reported by many users in this [closed issue](https://github.com/invertase/react-native-apple-authentication/issues/23).

Finally, update the iOS project by installing the Pod library and running the Expo prebuild command:

```
1cd ios2pod install3cd ..4npx expo prebuild
```

Now test the application on a physical device:

```
1npx expo run:ios --no-build-cache --device
```

You should see the sign-in screen with the Apple authentication button.

If you get stuck while working through this guide, refer to the [full Invertase example on GitHub](https://github.com/invertase/react-native-apple-authentication?tab=readme-ov-file#react-native-apple-authentication).

#### Android

Install the required libraries:

```
1npx expo install @invertase/react-native-apple-authentication react-native-get-random-values uuid
```

Next, create the Android-specific `AppleSignInButton` component:

components/social-auth-buttons/apple/apple-sign-in-button.android.tsx

```
1import { supabase } from '@/lib/supabase'2import { appleAuthAndroid, AppleButton } from '@invertase/react-native-apple-authentication'3import { SignInWithIdTokenCredentials } from '@supabase/supabase-js'4import { Platform } from 'react-native'5import 'react-native-get-random-values'6import { v4 as uuid } from 'uuid'78async function onAppleButtonPress() {9  // Generate secure, random values for state and nonce10  const rawNonce = uuid()11  const state = uuid()1213  // Configure the request14  appleAuthAndroid.configure({15    // The Service ID you registered with Apple16    clientId: process.env.EXPO_PUBLIC_APPLE_AUTH_SERVICE_ID ?? '',1718    // Return URL added to your Apple dev console. We intercept this redirect, but it must still match19    // the URL you provided to Apple. It can be an empty route on your backend as it's never called.20    redirectUri: process.env.EXPO_PUBLIC_APPLE_AUTH_REDIRECT_URI ?? '',2122    // The type of response requested - code, id_token, or both.23    responseType: appleAuthAndroid.ResponseType.ALL,2425    // The amount of user information requested from Apple.26    scope: appleAuthAndroid.Scope.ALL,2728    // Random nonce value that will be SHA256 hashed before sending to Apple.29    nonce: rawNonce,3031    // Unique state value used to prevent CSRF attacks. A UUID will be generated if nothing is provided.32    state,33  })3435  // Open the browser window for user sign in36  const credentialState = await appleAuthAndroid.signIn()37  console.log('Apple sign in successful:', credentialState)3839  if (credentialState.id_token && credentialState.code && credentialState.nonce) {40    const signInWithIdTokenCredentials: SignInWithIdTokenCredentials = {41      provider: 'apple',42      token: credentialState.id_token,43      nonce: credentialState.nonce,44      access_token: credentialState.code,45    }4647    const { data, error } = await supabase.auth.signInWithIdToken(signInWithIdTokenCredentials)4849    if (error) {50      console.error('Error signing in with Apple:', error)51    }5253    if (data) {54      console.log('Apple sign in successful:', data)55    }56  }57}5859export default function AppleSignInButton() {60  if (Platform.OS !== 'android' || appleAuthAndroid.isSupported !== true) {61    return <></>62  }6364  return (65    <AppleButton66      buttonStyle={AppleButton.Style.BLACK}67      buttonType={AppleButton.Type.SIGN_IN}68      onPress={() => onAppleButtonPress()}69    />70  )71}
```

[View source](https://github.com/supabase/supabase/blob/462db7f633755ee69a5ea0c7d5f1d2268389cd3a/examples/auth/expo-social-auth/components/social-auth-buttons/apple/apple-sign-in-button.android.tsx)

You should now be able to test the authentication by running it on a physical device or simulator:

```
1npx expo run:android --no-build-cache
```

#### Prerequisites

Before proceeding, as per the mobile options you need an Apple Service ID. To obtain it you can follow the [Invertase Initial Setup Guide](https://github.com/invertase/react-native-apple-authentication/blob/main/docs/INITIAL_SETUP.md) and the [Invertase Android Setup Guide](https://github.com/invertase/react-native-apple-authentication/blob/main/docs/ANDROID_EXTRA.md) mentioned in the Invertase tab.

You also need to add two new environment variables to the `.env` file:

```
1EXPO_PUBLIC_APPLE_AUTH_SERVICE_ID="YOUR_APPLE_AUTH_SERVICE_ID"2EXPO_PUBLIC_APPLE_AUTH_REDIRECT_URI="YOUR_APPLE_AUTH_REDIRECT_URI"
```

#### Web

Install the required libraries:

```
1npx expo install react-apple-signin-auth
```

Next, create the Web-specific `AppleSignInButton` component:

components/social-auth-buttons/apple/apple-sign-in-button.web.tsx

```
1import { supabase } from '@/lib/supabase'2import type { SignInWithIdTokenCredentials } from '@supabase/supabase-js'3import { useEffect, useState } from 'react'4import AppleSignin, { type AppleAuthResponse } from 'react-apple-signin-auth'5import { Platform } from 'react-native'67export default function AppleSignInButton() {8  const [nonce, setNonce] = useState('')9  const [sha256Nonce, setSha256Nonce] = useState('')1011  async function onAppleButtonSuccess(appleAuthRequestResponse: AppleAuthResponse) {12    console.debug('Apple sign in successful:', { appleAuthRequestResponse })13    if (14      appleAuthRequestResponse.authorization &&15      appleAuthRequestResponse.authorization.id_token &&16      appleAuthRequestResponse.authorization.code17    ) {18      const signInWithIdTokenCredentials: SignInWithIdTokenCredentials = {19        provider: 'apple',20        token: appleAuthRequestResponse.authorization.id_token,21        nonce,22        access_token: appleAuthRequestResponse.authorization.code,23      }2425      const { data, error } = await supabase.auth.signInWithIdToken(signInWithIdTokenCredentials)2627      if (error) {28        console.error('Error signing in with Apple:', error)29      }3031      if (data) {32        console.log('Apple sign in successful:', data)33      }34    }35  }3637  useEffect(() => {38    function generateNonce(): string {39      const array = new Uint32Array(1)40      window.crypto.getRandomValues(array)41      return array[0].toString()42    }4344    async function generateSha256Nonce(nonce: string): Promise<string> {45      const buffer = await window.crypto.subtle.digest('sha-256', new TextEncoder().encode(nonce))46      const array = Array.from(new Uint8Array(buffer))47      return array.map((b) => b.toString(16).padStart(2, '0')).join('')48    }4950    let nonce = generateNonce()51    setNonce(nonce)5253    generateSha256Nonce(nonce).then((sha256Nonce) => {54      setSha256Nonce(sha256Nonce)55    })56  }, [])5758  if (Platform.OS !== 'web') {59    return <></>60  }6162  return (63    <AppleSignin64      authOptions={{65        clientId: process.env.EXPO_PUBLIC_APPLE_AUTH_SERVICE_ID ?? '',66        redirectURI: process.env.EXPO_PUBLIC_APPLE_AUTH_REDIRECT_URI ?? '',67        scope: 'email name',68        state: 'state',69        nonce: sha256Nonce,70        usePopup: true,71      }}72      uiType="dark"73      onSuccess={onAppleButtonSuccess}74      onError={(error: any) => console.error('Apple sign in error:', error)}75    />76  )77}
```

[View source](https://github.com/supabase/supabase/blob/462db7f633755ee69a5ea0c7d5f1d2268389cd3a/examples/auth/expo-social-auth/components/social-auth-buttons/apple/apple-sign-in-button.web.tsx)

Test the authentication in your browser using the tunneled HTTPS URL:

```
1npx expo start --tunnel
```

#### Prerequisites

Before proceeding, ensure you have followed the Expo prerequisites documented in the [Expo Setup Guide](https://docs.expo.dev/versions/latest/sdk/apple-authentication/).

#### iOS

Install the `expo-apple-authentication` library:

```
1npx expo install expo-apple-authentication
```

Enable the Apple authentication capability in iOS and the plugin in `app.json`:

app.json

```
1{2  "expo": {3    …4    "ios": {5      …6      "usesAppleSignIn": true7      …8    },9    "plugins": ["expo-apple-authentication"]10    …11  }12}
```

Then create the iOS specific button component `AppleSignInButton`:

components/social-auth-buttons/apple/apple-sign-in-button.tsx

```
1import { supabase } from '@/lib/supabase'2import { AppleButton, appleAuth } from '@invertase/react-native-apple-authentication'3import type { SignInWithIdTokenCredentials } from '@supabase/supabase-js'4import { router } from 'expo-router'5import { Platform } from 'react-native'67async function onAppleButtonPress() {8  // Performs login request9  const appleAuthRequestResponse = await appleAuth.performRequest({10    requestedOperation: appleAuth.Operation.LOGIN,11    // Note: it appears putting FULL_NAME first is important, see issue #29312    requestedScopes: [appleAuth.Scope.FULL_NAME, appleAuth.Scope.EMAIL],13  })1415  // Get the current authentication state for user16  // Note: This method must be tested on a real device. On the iOS simulator it always throws an error.17  const credentialState = await appleAuth.getCredentialStateForUser(appleAuthRequestResponse.user)1819  console.log('Apple sign in successful:', { credentialState, appleAuthRequestResponse })2021  if (22    credentialState === appleAuth.State.AUTHORIZED &&23    appleAuthRequestResponse.identityToken &&24    appleAuthRequestResponse.authorizationCode25  ) {26    const signInWithIdTokenCredentials: SignInWithIdTokenCredentials = {27      provider: 'apple',28      token: appleAuthRequestResponse.identityToken,29      nonce: appleAuthRequestResponse.nonce,30      access_token: appleAuthRequestResponse.authorizationCode,31    }3233    const { data, error } = await supabase.auth.signInWithIdToken(signInWithIdTokenCredentials)3435    if (error) {36      console.error('Error signing in with Apple:', error)37    }3839    if (data) {40      console.log('Apple sign in successful:', data)41      router.navigate('/(tabs)')42    }43  }44}4546export default function AppleSignInButton() {47  if (Platform.OS !== 'ios') {48    return <></>49  }5051  return (52    <AppleButton53      buttonStyle={AppleButton.Style.BLACK}54      buttonType={AppleButton.Type.SIGN_IN}55      style={{ width: 160, height: 45 }}56      onPress={() => onAppleButtonPress()}57    />58  )59}
```

[View source](https://github.com/supabase/supabase/blob/462db7f633755ee69a5ea0c7d5f1d2268389cd3a/examples/auth/expo-social-auth/components/social-auth-buttons/apple/apple-sign-in-button.tsx)

The Expo Apple Sign In button does not support the Simulator, so you need to test it on a physical device.

### Google authentication

Start by adding the button to the sign-in screen:

app/login.tsx

```
1…2import GoogleSignInButton from '@/components/social-auth-buttons/google/google-sign-in-button';3…4export default function LoginScreen() {5  return (6    <>7      <Stack.Screen options={{ title: 'Login' }} />8      <ThemedView style={styles.container}>9        …10        <GoogleSignInButton />11        …12      </ThemedView>13    </>14  );15}16…
```

For Google authentication, you can choose between the following options:

- [GN Google Sign In Premium](https://react-native-google-signin.github.io/docs/install#sponsor-only-version) - that supports iOS, Android, and Web by using the latest Google's One Tap sign-in (but [it requires a subscription](https://universal-sign-in.com/))
- [@react-oauth/google](https://github.com/MomenSherif/react-oauth#googlelogin) - that supports Web (so it's not a good option for mobile, but it works)
- Relying on the [`signInWithOAuth`](https://supabase.com/docs/reference/javascript/auth-signinwithoauth) function of the Supabase Auth - that also supports iOS, Android and Web (useful also to manage any other OAuth provider)

The [GN Google Sign In Free](https://react-native-google-signin.github.io/docs/install#public-version-free) doesn't support iOS or Android, as [it doesn't allow to pass a custom nonce](https://github.com/react-native-google-signin/google-signin/issues/1176) to the sign-in request.

For either option, you need to obtain a Web Client ID from the Google Cloud Engine, as explained in the [Google Sign In](https://supabase.com/docs/guides/auth/social-sign-in/auth-google?queryGroups=platform&platform=react-native) guide.

This guide only uses the [@react-oauth/google@latest](https://github.com/MomenSherif/react-oauth#googlelogin) option for the Web, and the [`signInWithOAuth`](https://supabase.com/docs/reference/javascript/auth-signinwithoauth) for the mobile platforms.

Before proceeding, add a new environment variable to the `.env` file:

```
1EXPO_PUBLIC_GOOGLE_AUTH_WEB_CLIENT_ID="YOUR_GOOGLE_AUTH_WEB_CLIENT_ID"
```

MobileWeb

Create the mobile generic button component `GoogleSignInButton`:

components/social-auth-buttons/google/google-sign-in-button.tsx

```
1import { supabase } from '@/lib/supabase'2import { useEffect } from 'react'3import { TouchableOpacity } from 'react-native'45import { expo } from '@/app.json'6import { Text } from '@react-navigation/elements'7import { Image } from 'expo-image'8import * as WebBrowser from 'expo-web-browser'910WebBrowser.maybeCompleteAuthSession()1112export default function GoogleSignInButton() {13  function extractParamsFromUrl(url: string) {14    const parsedUrl = new URL(url)15    const hash = parsedUrl.hash.substring(1) // Remove the leading '#'16    const params = new URLSearchParams(hash)1718    return {19      access_token: params.get('access_token'),20      expires_in: parseInt(params.get('expires_in') || '0'),21      refresh_token: params.get('refresh_token'),22      token_type: params.get('token_type'),23      provider_token: params.get('provider_token'),24      code: params.get('code'),25    }26  }2728  async function onSignInButtonPress() {29    console.debug('onSignInButtonPress - start')30    const res = await supabase.auth.signInWithOAuth({31      provider: 'google',32      options: {33        redirectTo: `${expo.scheme}://google-auth`,34        queryParams: { prompt: 'consent' },35        skipBrowserRedirect: true,36      },37    })3839    const googleOAuthUrl = res.data.url4041    if (!googleOAuthUrl) {42      console.error('no oauth url found!')43      return44    }4546    const result = await WebBrowser.openAuthSessionAsync(47      googleOAuthUrl,48      `${expo.scheme}://google-auth`,49      { showInRecents: true }50    ).catch((err) => {51      console.error('onSignInButtonPress - openAuthSessionAsync - error', { err })52      console.log(err)53    })5455    console.debug('onSignInButtonPress - openAuthSessionAsync - result', { result })5657    if (result && result.type === 'success') {58      console.debug('onSignInButtonPress - openAuthSessionAsync - success')59      const params = extractParamsFromUrl(result.url)60      console.debug('onSignInButtonPress - openAuthSessionAsync - success', { params })6162      if (params.access_token && params.refresh_token) {63        console.debug('onSignInButtonPress - setSession')64        const { data, error } = await supabase.auth.setSession({65          access_token: params.access_token,66          refresh_token: params.refresh_token,67        })68        console.debug('onSignInButtonPress - setSession - success', { data, error })69        return70      } else {71        console.error('onSignInButtonPress - setSession - failed')72        // sign in/up failed73      }74    } else {75      console.error('onSignInButtonPress - openAuthSessionAsync - failed')76    }77  }7879  // to warm up the browser80  useEffect(() => {81    WebBrowser.warmUpAsync()8283    return () => {84      WebBrowser.coolDownAsync()85    }86  }, [])8788  return (89    <TouchableOpacity90      onPress={onSignInButtonPress}91      style={{92        flexDirection: 'row',93        alignItems: 'center',94        backgroundColor: '#ffffff',95        borderWidth: 1,96        borderColor: '#dbdbdb',97        borderRadius: 4,98        paddingVertical: 10,99        paddingHorizontal: 15,100        justifyContent: 'center',101        shadowColor: '#000',102        shadowOffset: { width: 0, height: 1 },103        shadowOpacity: 0.1,104        shadowRadius: 2,105        elevation: 2, // For Android shadow106      }}107      activeOpacity={0.8}108    >109      <Image110        source={{ uri: 'https://developers.google.com/identity/images/g-logo.png' }}111        style={{ width: 24, height: 24, marginRight: 10 }}112      />113      <Text114        style={{115          fontSize: 16,116          color: '#757575',117          fontFamily: 'Roboto-Regular', // Assuming Roboto is available; install via expo-google-fonts or similar if needed118          fontWeight: '500',119        }}120      >121        Sign in with Google122      </Text>123    </TouchableOpacity>124  )125}
```

[View source](https://github.com/supabase/supabase/blob/462db7f633755ee69a5ea0c7d5f1d2268389cd3a/examples/auth/expo-social-auth/components/social-auth-buttons/google/google-sign-in-button.tsx)

Finally, update the iOS and Android projects by running the Expo prebuild command:

```
1npx expo prebuild --clean
```

Now test the application on both iOS and Android:

```
1npx expo run:ios && npx expo run:android
```

You should see the sign-in screen with the Google authentication button.

![The app's home screen after sign-in in a web browser, an Android emulator, and an iPhone simulator. Each screen shows a Welcome heading, the username and full name, a sign-out button, and Home and Explore tabs.](https://supabase.com/docs/img/supabase-expo-social-auth-tabs.png)

Install the `@react-oauth/google` library:

```
1npx expo install @react-oauth/google
```

Enable the `expo-web-browser` plugin in `app.json`:

app.json

```
1{2  "expo": {3    …4    "plugins": [5      …6      [7        "expo-web-browser",8        {9          "experimentalLauncherActivity": false10        }11      ]12      …13    ],14    …15  }16}
```

Then create the iOS specific button component `GoogleSignInButton`:

components/social-auth-buttons/google/google-sign-in-button.web.tsx

```
1import { supabase } from '@/lib/supabase'2import { CredentialResponse, GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google'3import { SignInWithIdTokenCredentials } from '@supabase/supabase-js'4import { useEffect, useState } from 'react'56import 'react-native-get-random-values'78export default function GoogleSignInButton() {9  // Generate secure, random values for state and nonce10  const [nonce, setNonce] = useState('')11  const [sha256Nonce, setSha256Nonce] = useState('')1213  async function onGoogleButtonSuccess(authRequestResponse: CredentialResponse) {14    console.debug('Google sign in successful:', { authRequestResponse })15    if (authRequestResponse.clientId && authRequestResponse.credential) {16      const signInWithIdTokenCredentials: SignInWithIdTokenCredentials = {17        provider: 'google',18        token: authRequestResponse.credential,19        nonce: nonce,20      }2122      const { data, error } = await supabase.auth.signInWithIdToken(signInWithIdTokenCredentials)2324      if (error) {25        console.error('Error signing in with Google:', error)26      }2728      if (data) {29        console.log('Google sign in successful:', data)30      }31    }32  }3334  function onGoogleButtonFailure() {35    console.error('Error signing in with Google')36  }3738  useEffect(() => {39    function generateNonce(): string {40      const array = new Uint32Array(1)41      window.crypto.getRandomValues(array)42      return array[0].toString()43    }4445    async function generateSha256Nonce(nonce: string): Promise<string> {46      const buffer = await window.crypto.subtle.digest('sha-256', new TextEncoder().encode(nonce))47      const array = Array.from(new Uint8Array(buffer))48      return array.map((b) => b.toString(16).padStart(2, '0')).join('')49    }5051    let nonce = generateNonce()52    setNonce(nonce)5354    generateSha256Nonce(nonce).then((sha256Nonce) => {55      setSha256Nonce(sha256Nonce)56    })57  }, [])5859  return (60    <GoogleOAuthProvider61      clientId={process.env.EXPO_PUBLIC_GOOGLE_AUTH_WEB_CLIENT_ID ?? ''}62      nonce={sha256Nonce}63    >64      <GoogleLogin65        nonce={sha256Nonce}66        onSuccess={onGoogleButtonSuccess}67        onError={onGoogleButtonFailure}68        useOneTap={true}69        auto_select={true}70      />71    </GoogleOAuthProvider>72  )73}
```

[View source](https://github.com/supabase/supabase/blob/462db7f633755ee69a5ea0c7d5f1d2268389cd3a/examples/auth/expo-social-auth/components/social-auth-buttons/google/google-sign-in-button.web.tsx)

Test the authentication in your browser using the tunnelled HTTPS URL:

```
1npx expo start --tunnel
```

To allow the Google Sign In to work, as you did before for Apple, you need to register the tunnelled URL (e.g., `https://arnrer1-anonymous-8081.exp.direct`) obtained to the Authorized JavaScript origins list of your [Google Cloud Console's OAuth 2.0 Client IDs](https://console.cloud.google.com/auth/clients/) configuration.