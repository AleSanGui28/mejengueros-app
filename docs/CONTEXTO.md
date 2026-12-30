# mejenguerOS · Architecture and development guide

mejenguerOS lets a group organize pickup soccer games and share a link so players can reserve a spot as an outfield player or goalkeeper. **The organizer signs in with group credentials. Players join through a public link without creating an account.** This distinction shapes routing, permissions, and data storage.

Contributors, Codex, and Claude share this guide. It describes the current implementation and lists known issues and proposed improvements separately. Check what has changed on your branch since the last review.

## Local environment

Use Node.js and pnpm. The initial review used Node.js 22.13.0. The repository tracks `pnpm-lock.yaml`. Avoid creating a second lockfile when installing dependencies.

Create `.env.local` in the repository root if it does not already exist. Replace the example values and use an isolated development database for tests that write data.

```dotenv
MONGODB_URI=mongodb://127.0.0.1:27017/mejengueros_dev
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=<private-random-secret>
```

The sample URI assumes MongoDB is running locally. You can also use a hosted development instance. Keep credentials, recovery tokens, and the contents of `.env.local` out of Git, chats, and logs.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000). If you change the port, update `NEXTAUTH_URL` and restart the server. The public page uses this URL to fetch event data on the server. A failed request can trigger the “Event not found” message even when the event exists.

## Architecture

The app is a full-stack Next.js 15 monolith using the **Pages Router**, React 19, and TypeScript in strict mode. The `@/` alias points to the repository root. During development, Next.js serves pages and API routes in one process. MongoDB runs separately.

```mermaid
flowchart TD
    A[Organizer] --> B[Admin pages]
    C[Player] --> D["Public page /e/[code]"]
    B --> E[Admin and event creation APIs]
    E --> F[NextAuth session]
    D --> G[Public event API]
    F --> H[Business rules and Mongoose models]
    G --> H
    H --> I[(MongoDB)]
```

API routes coordinate validation, authorization, business rules, and persistence. Enrollment rules live in [events-domain.ts](../lib/events-domain.ts) and [events-admin.ts](../lib/events-admin.ts). The older `lib/event-domain.ts` path re-exports the shared rules. Other domain logic lives in `lib/`, while individual handlers still make some decisions. To understand a behavior, trace the request from the page to the model.

| Area | Start here | Also check |
|---|---|---|
| Sign-in | [Home page](../pages/index.tsx) | `pages/api/auth/[...nextauth].ts` and [session types](../types/next-auth.d.ts) |
| Group registration | [Registration form](../pages/admin/register.tsx) | [Registration API](../pages/api/groups/create.ts) and [Group](../models/Group.ts) |
| Admin overview | [Dashboard](../pages/admin/index.tsx) | Metrics use sample data and lists are empty |
| Event list and filters | [Event list](../pages/admin/events/index.tsx) | [Admin query](../pages/api/admin/events/index.ts) |
| Event creation | [Event form](../pages/admin/events/new.tsx) | [Creation API](../pages/api/events/index.ts) and [Event](../models/Event.ts) |
| Capacity, states, and players | `pages/admin/events/[id].tsx` | `pages/api/admin/events/[id]/` and [admin rules](../lib/events-admin.ts) |
| Joining and leaving | `pages/e/[code].tsx` | `pages/api/events/[code]/` and [event rules](../lib/events-domain.ts) |
| Global appearance | [MUI theme](../styles/theme.ts) and [components](../components/) | [Session and theme providers](../pages/_app.tsx) and [HTML document](../pages/_document.tsx) |
| MongoDB connection | [connectDB](../lib/db.ts) | A global cache stores the connection and the initial connection promise for reuse |

## From group registration to player enrollment

1. The organizer registers a group at `/admin/register`. The server validates input with Zod and stores Argon2 hashes of the password and recovery token. The form displays the token on creation. The rest of the recovery flow is pending.
2. At `/`, NextAuth verifies the group credentials and creates a JWT session. `/admin/login` redirects to `/`. The dashboard and event creation page check the session on the server through `getServerSideProps`.
3. At `/admin/events/new`, the browser converts local time to an ISO string. The server reads the group from the session, creates an open event, and returns its ID and public code. The organizer lands on `/e/[code]` to share the link.
4. The public page loads initial data on the server. The browser generates a UUID and stores it in `localStorage` under `deviceKey`. It fetches the event again after a player joins or leaves. Other tabs can show stale data until refreshed.
5. The organizer browses `/admin/events` and opens `/admin/events/[id]`. Both views use SWR and call `mutate()` to revalidate data after changes. The API checks the session and verifies that the event belongs to the group.

## Data and identity

A group can have many events. Each event embeds its sign-ups in the `enrollments` array. Players have no separate collection. A confirmed enrollment reserves a spot. Actual attendance remains untracked.

| Field | Meaning |
|---|---|
| `Group.groupId` and `session.groupId` | Human-readable login identifier, such as `mejenga-miercoles` |
| `Group._id` and `session.groupDbId` | Internal MongoDB group ID and its representation in the session |
| `Event.groupId` | Reference to `Group._id`. Scope admin queries to the group in the session |
| `Event._id` | Event ID used by admin routes |
| `Event.publicCode` | Unique code used to look up the event through its public link |
| `enrollments[]._id` | ID of an enrollment within the event |
| `deviceKey` | Browser identifier that can be lost when clearing storage or switching devices |

For admin operations on a specific event, query by both `_id` and `groupId: session.groupDbId` on the server. Read the group from the verified session. The public code identifies the game. It cannot prove ownership of an enrollment.

## API reference

Bracketed path segments are dynamic. The admin read methods below describe the intended usage. The list and detail handlers currently lack explicit HTTP method checks.

| Method and path | Access | Operation |
|---|---|---|
| `POST /api/groups/create` | Public | Register a group |
| `GET/POST /api/auth/*` | NextAuth | Handle credentials and sessions |
| `POST /api/events` | Group session | Create an event |
| `GET /api/events/[code]` | Public | Read capacity, confirmed players, and waitlists |
| `POST /api/events/[code]/enroll` | Public | Join an event |
| `POST /api/events/[code]/leave` | Public | Leave an event |
| `GET /api/admin/events` | Group session | Filter by title, dates, and state. Returns up to 100 events sorted by date descending |
| `GET /api/admin/events/[id]` | Group session | Get event details |
| `PATCH /api/admin/events/[id]/state` | Group session | Open, lock, or close an event |
| `PATCH /api/admin/events/[id]/slots` | Group session | Adjust capacity by position |
| `POST /api/admin/events/[id]/move` | Group session | Change a player’s position |
| `POST /api/admin/events/[id]/remove` | Group session | Remove an enrollment |

Several forms send `JSON.stringify(...)` and their handlers call `JSON.parse(req.body)` before validating with Zod. If you change `Content-Type` to `application/json`, check both sides because Next.js may already have parsed the body into an object.

## Game rules

- **Separate capacities.** The defaults are 12 outfield spots (`field`) and 2 goalkeeper spots (`goalkeeper`). Only `confirmed` enrollments count toward capacity. Additional players join the `waitlist` for their position.
- **Duplicates.** The enrollment handler checks for a matching device key or a matching name after trimming whitespace and converting to lowercase. A match returns success without adding an enrollment. This can conflate two players with the same name.
- **Waitlists.** When a confirmed player leaves, the first waiting player in array order for that position moves up. Increasing capacity fills available spots. Removing a waiting player leaves the confirmed count unchanged.
- **Event states.** Only `open` events accept sign-ups. Organizers can select `open`, `locked`, or `closed`. Players can currently leave in any state. The schema includes `scheduled`, but automatic scheduling is pending.
- **Dates.** The form uses the browser’s local time, public codes use UTC, and several views display `America/Costa_Rica` time. Check for day changes when working with dates. Some parts of the flow still ignore `Group.timezone`.

## Known issues and pending work

These findings come from the initial review. Reproduce each case on your branch before assuming it still applies.

| Priority | Finding and verification |
|---|---|
| High | The public query returns full enrollment subdocuments, including `deviceKey`. The leave endpoint accepts an ID or device key without independent ownership verification. Limit the public response and verify that players can only withdraw their own reservations. |
| High | The capacity check and database write are separate. Test two concurrent sign-ups for the last spot in an isolated database. Exactly one additional player should be confirmed. This risk still needs verification against MongoDB. |
| High | In `moveEnrollment()`, the reference to the original enrollment reflects later mutations. An in-memory test showed that moving a confirmed outfield player to goalkeeper can leave the first outfield substitute waiting despite the vacancy. |
| Medium | Reducing capacity can leave more confirmed players than spots. Agree on a policy before displacing anyone. |
| Medium | The dashboard uses sample statistics. The models include fields for group defaults, recurring events, and automatic scheduling. Integration into the workflow is pending. |

## Checks before handing off changes

```sh
git status --short
pnpm exec tsc --noEmit --incremental false
pnpm lint
pnpm build
git diff --check
```

During the initial review, TypeScript reported two errors related to the type of `recent` in the dashboard. ESLint reported 58 errors and 3 warnings, including a conditional `useMemo` on the public page. These figures are historical. Compare results before and after your change. The initial review did not verify the production build.

The project has no `test` script yet. To check the main workflow with disposable data, use one browser profile for the organizer and separate profiles for each player.

1. Register a group, sign in, and create an event with one outfield spot and one goalkeeper spot.
2. Sign up Ana and Luis as outfield players from separate profiles. Verify that Ana is confirmed and Luis is waitlisted. Sign up a third player as goalkeeper and verify that the goalkeeper spot is independent.
3. Withdraw Ana. Luis should move up to confirmed and the goalkeeper should remain confirmed.
4. Lock the event and verify that new sign-ups do not persist. Reopen it, add players to the waitlist, increase capacity, and check the promotion order.
5. Sign in with another test group. Confirm that the original event is absent from its list and that the second group cannot manage it.

See the [branch and commit conventions](CONVENTIONS.md) and [GitHub Projects workflow](PROJECTS.md). When handing off a task, explain what changed, what you verified, and what remains open. Update this guide whenever a documented behavior changes so the next contributor has accurate context.
