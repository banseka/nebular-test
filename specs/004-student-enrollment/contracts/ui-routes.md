# UI Route Contracts: Student Browse & Enroll

## `GET /programs`

Audience:

- Any authenticated role.

Behavior:

- Shows all and only PUBLISHED programs.
- Supports filters:
  - `title`: partial match.
  - `domain`: exact enum match.
  - `coach`: partial coach-name match.
- When multiple filters are present, results must match all active filters.
- Draft and archived programs are absent for every role.

Expected data per visible program:

- Program title.
- Description or summary.
- Domain.
- Difficulty.
- Target audience.
- Coach name.
- Link to `/programs/[id]`.

Unauthorized:

- Logged-out users redirect to signin.

## `GET /programs/[id]`

Audience:

- Any authenticated role, but only for PUBLISHED programs.

Behavior:

- If the program is PUBLISHED, render detail.
- If the program is DRAFT or ARCHIVED, return not found or redirect for every authenticated role, including owning coach and admin.
- Existing coach management routes remain responsible for unpublished program access.

Expected data:

- Program title.
- Description.
- Domain.
- Target audience.
- Difficulty.
- Learning outcomes.
- Coach name.
- Cohorts with status, date range, current enrollment count, and max participants.

Enrollment controls:

- Visible/enabled only for STUDENT users where cohort status is OPEN.
- Server action remains authoritative if UI state is stale or tampered.

Unauthorized:

- Logged-out users redirect to signin.

## `GET /my-programs`

Audience:

- STUDENT only.

Behavior:

- Shows only the logged-in student's enrolled cohorts.
- COACH and ADMIN users are blocked or redirected server-side.

Expected data per enrollment:

- Program title.
- Coach name.
- Cohort date range.
- Current participant count and max participants.
- Full ordered session schedule:
  - session title
  - date/time
  - duration
  - order

Empty state:

- If the student has no enrollments, show a clear empty state with a path back to `/programs`.
