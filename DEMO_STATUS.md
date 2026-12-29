## Rockstar rehearsal

Open [the standalone rehearsal](rockstar/rehearsal.html) in Chrome or visit /rockstar in the development app. The [presenter guide](rockstar/README.md) covers the missing rejection route, two simulated runs, JSON export and live local Author execution. Both routes completed on version 1.1 using the standalone helper. See the [verification record](rockstar/VERIFY.md).

## Current Status

- ✅ **Frontend demo runnable** from `ui.frontend/` with `npm run dev`.
- ⚠️ **Backend build requires Adobe repo access** and AEM SDK artifacts.
- ⚠️ **Frontend-backend integration** still needs validation in a real AEM environment.

## Suggested Demo Path

### Option A: Frontend-Only Demo (Fast)
- Use the visual workflow builder with template data.
- Demonstrate simulation, analytics, and export flows.

### Option B: Full AEM Demo (Slower)
- Build and deploy the `core` bundle and `ui.*` packages to AEM.
- Validate REST endpoints and end-to-end workflow execution.

## Next Steps
1. Decide whether the demo is frontend-only or full-stack.
2. If full-stack, ensure AEM SDK is available and resolve Maven repo access.
