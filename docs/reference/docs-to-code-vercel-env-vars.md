---
source_url: https://vercel.com/docs/environment-variables
project: EstatePilot
category: docs-to-code
fetched_at: 2027-01-02T13:08:28+00:00
engine: local-fetch
---

[Projects](https://vercel.com/docs/projects)

Menu

Ask AI about this page

# Environment variables

Copy for LLMView MarkdownAsk AI about this page

Environment variables are key-value pairs you configure outside your source code. You can set a different value for each [environment](https://vercel.com/docs/deployments/environments). Vercel encrypts these values at rest.

When you add a variable in the dashboard or CLI, choose [**Config** or **Secret**](https://vercel.com/docs/environment-variables/sensitive-environment-variables). Team members whose [role](https://vercel.com/docs/rbac/access-roles) grants access can read Config values. Secret values are write-only after you save them. To replace an API key or token without downtime, follow the steps for [rotating environment variables](https://vercel.com/docs/environment-variables/rotating-secrets).

## [Build-time and runtime environment variables](https://vercel.com/docs/environment-variables#build-time-and-runtime-environment-variables)

You can read the same project environment variable at build time and at runtime. For example, a blog can use one API key for its content service:

| Phase | When to read the variable | Example |
| --- | --- | --- |
| At build time | Your [build step](https://vercel.com/docs/builds/configure-a-build) needs the value to generate files. | Fetch blog posts with the API key and save each post as an HTML page. |
| At runtime | Your [Vercel Function](https://vercel.com/docs/functions) needs the value to handle a request. | Use the API key to search for posts that match a visitor's query. |

Keep credentials out of generated HTML, browser JavaScript, and API responses. Use your [framework's public prefix](https://vercel.com/docs/environment-variables/framework-environment-variables) only for values visitors can see. For example, Next.js replaces `process.env.NEXT_PUBLIC_ANALYTICS_ID` in client code with its value at build time.

After changing a variable, [redeploy your project](https://vercel.com/docs/deployments/managing-deployments#redeploy-a-project) in the affected environment. Existing deployments keep their original values, even when a function reads the variable at runtime.

## [Creating environment variables](https://vercel.com/docs/environment-variables#creating-environment-variables)

Environment variables can either be declared at the team or project level. When declared at the team level, they are available only to the projects that you [link them to](https://vercel.com/docs/environment-variables/shared-environment-variables#linking-to-projects). When declared at the project level, they are only available to that project.

To learn how to create and manage environment variables, see [Managing environment variables](https://vercel.com/docs/environment-variables/managing-environment-variables).

### [Add variables in bulk](https://vercel.com/docs/environment-variables#add-variables-in-bulk)

To add many variables at once, such as when you move a project from another platform, use an existing `.env` file. In the **Add Environment Variable** form, paste the file's contents into the **Key** field, or select **Import .env** and choose the file. Vercel creates one variable for each line. Review the type and environments for each variable before you save.

### [Choose Config or Secret from the CLI](https://vercel.com/docs/environment-variables#choose-config-or-secret-from-the-cli)

[`vercel env add`](https://vercel.com/docs/cli/env#type) accepts these flags to set a variable's type. `vercel env update` accepts `--type` and `--sensitive`:

| Type | Flag | Equivalent flag |
| --- | --- | --- |
| Config | `--type config` | `--no-sensitive` |
| Secret | `--type secret` | `--sensitive` |

`--visibility` is a deprecated alias for `--type`, so `--visibility secret` still creates a Secret. Passing `--sensitive` or `--no-sensitive` with a conflicting `--type` returns an error. If you omit all of these flags, the CLI uses the [default type for the target environment](https://vercel.com/docs/cli/env#type).

## [Environment variable size](https://vercel.com/docs/environment-variables#environment-variable-size)

Developers on all plans using the runtimes stated below can use a total of **64 KB** in Environment Variables **per-Deployment** on Vercel. This [limit](https://vercel.com/docs/limits#environment-variables) is for all variables combined, and so no **single** variable can be larger than 64 KB. The total size includes any variables configured through the dashboard or the [CLI](https://vercel.com/docs/cli).

With support for 64 KB of environment variables, you can add large values for authentication tokens, JWTs, or certificates.

Deployments using the following runtimes can support environment variables up to 64 KB:

- Node.js
- Python
- Ruby
- Go

Vercel also provides support for custom runtimes, through the Build Output API. For information on creating custom runtime support, see the following guides:

- [Guides for runtime builders](https://github.com/vercel/vercel/blob/main/DEVELOPING_A_RUNTIME.md#supporting-large-environment)
- [Build Output API documentation](https://vercel.com/docs/build-output-api/primitives#base-config)

Note

While Vercel allows environment variables up to a total of 64KB in size, functions and Middleware using the `edge` runtime are limited to 5KB per Environment Variable.

## [Environments](https://vercel.com/docs/environment-variables#environments)

For each Environment Variable, you can select one or more Environments to apply the Variable to:

| Environment | Description |
| --- | --- |
| [**Production**](https://vercel.com/docs/deployments/environments#production-environment) | When selected, the Environment Variable will be applied to your next Production Deployment. To create a Production Deployment, push a commit to the [Production Branch](https://vercel.com/docs/git#production-branch) (usually `main`) or run `vercel --prod`. |
| [**Preview**](https://vercel.com/docs/environment-variables#preview-environment-variables) | The Environment Variable is applied to your next Preview Deployment. Preview Deployments are created when you push to a branch that is not the [Production Branch](https://vercel.com/docs/git#production-branch) or run `vercel`. |
| [**Custom environments**](https://vercel.com/docs/deployments/environments#custom-environments) | With custom environments you can choose to [import environment variables](https://vercel.com/docs/deployments/environments#custom-environments) from another environment and [detach](https://vercel.com/docs/deployments/environments#custom-environments) when you need to update the environment variable for your custom environment |
| **[Development](https://vercel.com/docs/environment-variables#development-environment-variables)** | The Environment Variable is used when running your project locally with `vercel dev` or your preferred development command. To download Development Environment Variables, run [`vercel env pull`](https://vercel.com/docs/cli/env). |

### [Preview environment variables](https://vercel.com/docs/environment-variables#preview-environment-variables)

Note

You need Vercel CLI version 22.0.0 or higher to use the features described in this section.

Preview environment variables are applied to deployments from any Git branch that does not match the [Production Branch](https://vercel.com/docs/git#production-branch). When you add a preview environment variable, you can choose to apply to all non-production branches or you can select a specific branch.

![Adding an Environment Variable](https://vercel.com/vc-ap-docs-geistdocs/_next/image?url=https%3A%2F%2F7nyt0uhk7sse4zvn.public.blob.vercel-storage.com%2Fdocs-assets%2Fstatic%2Fdocs%2Fconcepts%2Fprojects%2Fenvironment-variables%2Fenv-var-section-light.png&w=1920&q=75)![Adding an Environment Variable](https://vercel.com/vc-ap-docs-geistdocs/_next/image?url=https%3A%2F%2F7nyt0uhk7sse4zvn.public.blob.vercel-storage.com%2Fdocs-assets%2Fstatic%2Fdocs%2Fconcepts%2Fprojects%2Fenvironment-variables%2Fenv-var-section-dark.png&w=1920&q=75)

Adding an Environment Variable

Any branch-specific variables will override other preview environment variables with the same name. This means you don't need to replicate all your existing preview environment variables for each branch – you only need to add the values you wish to override.

### [Development environment variables](https://vercel.com/docs/environment-variables#development-environment-variables)

Note

You need Vercel CLI version 21.0.1 or higher to use the features described in this section.

Environment variables for local development are defined in the `.env.local` file. This is a plain text file that contains `key=value` pairs of environment variables, that you can manually create in your project's root directory to define specific variables.

You can use the `vercel env pull` command to automatically create and populate the `.env.local` file with the environment variables from your Vercel project:

```
vercel env pull
Downloading Development Environment Variables for Project my-lovely-project
✅ Created .env.local file [510ms]
```

This command creates a `.env.local` file in your project's current directory with the environment variables from your Vercel project's **Development** environment.

If you're using [`vercel dev`](https://vercel.com/docs/cli/dev), there's no need to run `vercel env pull`, as `vercel dev` automatically downloads the Development Environment Variables into memory. For more information on the `vercel env` command, see the [CLI](https://vercel.com/docs/cli/env) docs.

For more information, see [Environment variables for local development](https://vercel.com/docs/deployments/environments#local-development-environment).

## [Integration environment variables](https://vercel.com/docs/environment-variables#integration-environment-variables)

[Integrations](https://vercel.com/docs/integrations) can automatically add environment variables to your Project Settings. In that case, the Integration that added the Variable will be displayed in your project settings:

![An Environment Variable added by the MongoDB Integration.](https://vercel.com/vc-ap-docs-geistdocs/_next/image?url=https%3A%2F%2F7nyt0uhk7sse4zvn.public.blob.vercel-storage.com%2Fdocs-assets%2Fstatic%2Fdocs%2Fconcepts%2Fprojects%2Fenvironment-variables%2Fintegration-env-variable-light.png&w=1920&q=75)![An Environment Variable added by the MongoDB Integration.](https://vercel.com/vc-ap-docs-geistdocs/_next/image?url=https%3A%2F%2F7nyt0uhk7sse4zvn.public.blob.vercel-storage.com%2Fdocs-assets%2Fstatic%2Fdocs%2Fconcepts%2Fprojects%2Fenvironment-variables%2Fintegration-env-variable-dark.png&w=1920&q=75)

An Environment Variable added by the MongoDB Integration.

For Native Marketplace resources, the variable scope matches the environments on the project connection. The scope can include Production, Preview, Development, and individual Custom Environments. A Custom Environment uses the provider's Preview secret value when one exists. Otherwise, the Custom Environment uses the default secret value.

## [Troubleshooting environment variables](https://vercel.com/docs/environment-variables#troubleshooting-environment-variables)

If a variable doesn't have the value you expect, find your symptom in the following table:

| Symptom | Cause | Fix |
| --- | --- | --- |
| A change in the dashboard has no effect | The deployment serving the request predates the change. | [Redeploy](https://vercel.com/docs/deployments/managing-deployments#redeploy-a-project) the project and check that the new deployment serves the request. |
| A `NEXT_PUBLIC_` variable is `undefined` in the browser | Next.js doesn't inline dynamic lookups such as `process.env[name]`. | Reference the public variable by its full name, check that it's set for the environment you build, and redeploy. |
| A preview deployment reads the wrong values | The variable isn't scoped to Preview, or code that branches on `VERCEL_ENV` runs in a [custom environment](https://vercel.com/docs/deployments/environments#custom-environments), where `VERCEL_ENV` is `preview`. | Check the variable's environments. To identify a custom environment, read [`VERCEL_TARGET_ENV`](https://vercel.com/docs/environment-variables/system-environment-variables), which returns the custom environment's name. |
| A Turborepo build uses values from another environment | Turborepo leaves environment variables out of its cache key unless `turbo.json` lists them, so it can reuse a build made with different values. | List the variables in `env` for each task or in `globalEnv` in `turbo.json`. |
| System environment variables are empty in local development | Deployment-specific [system environment variables](https://vercel.com/docs/environment-variables/system-environment-variables), such as `VERCEL_GIT_REPO_OWNER`, are set only when Vercel builds a deployment. | Set the values you need in `.env.local` for local development. |

Last updated November 8, 2026

[PreviousTransferring a project](https://vercel.com/docs/projects/transferring-projects)[NextFramework Environment Variables](https://vercel.com/docs/environment-variables/framework-environment-variables)

[Loading status…](https://www.vercel-status.com/)

Select a display theme:systemlightdark