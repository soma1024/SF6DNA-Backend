# SF6DNA Backend v2 Foundation

## Status
This repository has a dedicated `sf6dna-v2` development branch for the SF6DNA v2 rebuild.

## Safety rule
Do not delete or consolidate the existing backend implementations until the active deployment and responsibilities of each implementation are verified.

## Known structure issue
The repository contains backend code at the repository root and another backend implementation under a nested `SF6DNA-Backend/` directory.

This creates ambiguity around:
- canonical `package.json`
- canonical `src/server.js`
- active Render root directory / start command
- YouTube API implementation
- OpenAI / AI prototype implementation

## Phase 2 objective
Determine the canonical backend and define a single target architecture before modifying production behavior.

Required investigation:
1. Compare both `package.json` files.
2. Compare both server entry points.
3. Identify APIs/routes unique to each implementation.
4. Identify environment variables required by each implementation.
5. Verify which implementation is deployed externally.
6. Preserve reusable YouTube/cache/AI code.
7. Define migration plan to one canonical backend.

## Prohibited during Phase 1
- deleting either backend tree
- changing production API behavior
- rotating or embedding API keys
- changing deployment configuration without verification
- merging nested backend code by assumption

## v2 direction
The backend will eventually serve structured SF6DNA data, search, administration, authentication, video integration, and future AI coaching. The exact stack is not locked until Phase 2 architecture review is complete.
