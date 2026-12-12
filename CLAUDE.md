# CLAUDE.md

Guidance for Claude (and other AI agents) working in this repository.

## What this is

A hobby system that records a home's solar, battery and grid power flows and shows them on a free-tier Azure website, in the spirit of Fronius solarweb.com. The house is in Perth, Western Australia (`Timezone: Australia/Perth`).

Two halves:

1. **Local publisher** (runs at home on a Raspberry Pi 4 under Mono, as `LocalPublisher.Framework` / .NET Framework 4.7.2; the earlier Pi Zero W kept crashing the whole system, the Pi 4 has had flawless uptime with the same code). Polls devices on the LAN every few seconds, rolls the readings up into summaries and writes them to Azure Cosmos DB.
   - SENEC Home V2 battery: `SenecSource` posts to `https://<SenecIP>/lala.cgi` (the battery's own web UI API).
   - Tesla Powerwall 2: `TeslaPowerwallSource` (local gateway API with login, credential cache and back-off).
   - Fronius inverter: `FroniusSource`.
2. **Cloud web app** (`Cloud.WebApp`, ASP.NET Core 6 + Angular 14 SPA in `ClientApp`). Reads the summaries from Cosmos DB and charts energy, home consumption, power movement (solar / battery / grid), voltages, temperatures and equipment state. Hosted on Azure App Service (free tier).

## Projects (`LocalPublisher.sln`)

| Area | Projects |
| --- | --- |
| Device sources and raw entities | `SenecSource`, `SenecEntities`, `SenecEntitesAdapter`, `TeslaPowerwallSource`, `TeslaEntities`, `TeslaEntitesAdapter`, `FroniusSource`, `FroniusEntities` |
| Shared model | `Entities`, `Shared`, `Repository.Model`, `ReadRepository.ReadModel` |
| Local publisher logic | `LocalPublisher.Domain` (MediatR commands such as `SenecPollCommand`, summary functions, `TimedHostedSvc`) |
| Local publisher hosts | `LocalPublisher.Framework` (.NET Framework 4.7.2 console, `LocalPublisherMono.exe`, the one actually deployed to the Pi), `LocalPublisher.WebApp` (.NET 6 host; has not run since 2020) |
| Persistence | `Repository.Cosmos`, `Repository.EFCore` (EF Core Cosmos provider), `ReadRepository.Cosmos` |
| Cloud | `Cloud.Domain` (MediatR query commands, including the Synergy power plan cost comparisons), `Cloud.WebApp` (API controllers + Angular) |
| Tests | `Test` (MSTest + SpecFlow, local side), `Cloud.Test` (MSTest, cloud side, reads `appsettings.json`) |

Libraries are mostly `netstandard2.0` so the Mono host can use them. Composition is Autofac (`AutofacModule.cs` per project) + MediatR. Time handling uses NodaTime.

## Build and run

- NuGet restore is in **locked mode** (`Directory.Build.props`: `RestoreLockedMode=true`). If you change a package, regenerate the lock files (`dotnet restore --force-evaluate`) and commit `packages.lock.json` too.
- Whole solution: open `LocalPublisher.sln` in Visual Studio (the .NET Framework project needs VS / MSBuild, not just `dotnet build`).
- Cloud web app: `cd Cloud.WebApp/ClientApp && npm install && ng serve`, then run `Cloud.WebApp` from Visual Studio.
- Tests: `dotnet test Test` and `dotnet test Cloud.Test`.
- Raspberry Pi setup notes are in `README.md`.

## Configuration and secrets

- **Never commit real secrets.** Cosmos DB `AccountKey`, endpoint and the Tesla password belong in .NET user secrets, not `appsettings.json`.
  - `Cloud.WebApp` and `LocalPublisher.WebApp` share UserSecretsId `3cb2bdd1-0362-4d3a-b417-134f4f4c7439`; `Test` uses `8ae950a5-52e7-49ca-a098-498d23e46b96`.
  - `LocalPublisher.Framework` does not use user secrets yet (wanted: see goals below). Today it reads `appsettings.json` then environment variables prefixed `LP_` (for example `LP_CosmosDB__AccountKey`). Keep the committed value as the `****` placeholder.
- Agents: never print, cat, diff or echo secret values. Check presence or equality without displaying them.

## Git conventions

- `main` is the default branch; feature work on `feature/*`, maintenance on `maint/*`, merged by PR.
- Any branch under `local/` is personal work that must **never be pushed** (it holds machine-specific settings). `git config branch.<name>.pushRemote DO_NOT_PUSH` is set on them as a guard.

## Modernisation goals

- **Characterisation tests first.** There are almost no real tests. Before changing frameworks, add tests that pin down today's behaviour (they should pass against the current code unless they expose a bug, which gets flagged, not silently fixed). This is the safety net for the modernisation.
- **Secrets for `LocalPublisher.Framework`.** It should read Cosmos and Tesla credentials from user secrets rather than `appsettings.json`.
- Upgrade off .NET 6, .NET Framework 4.7.2 and Angular 14, using the AI-DLC workflow (github.com/awslabs/aidlc-workflows).

## Known rough edges

- `LocalPublisher.WebApp` has drifted from `LocalPublisher.Framework` and has not run since 2020 (see README todo).
- `AzureInfrastructure` is only an empty placeholder; there is no infrastructure-as-code or CI pipeline yet (`.github/workflows` is empty).
- Angular 14, .NET 6 and .NET Framework 4.7.2 are all out of support.
