# Nexora Design Decisions

Status: Approved
Scope: Design system, candidate and employer UX, admin console, brand assets
Numbering: continues from the architecture ADR list (ADR-01 to ADR-15).

## Decision Records

### ADR-16: Emerald text rule (D-01)

- **Decision:** `#15966B` is the primary brand emerald for graphics, illustrations, decorative elements, icons, charts, and focus rings. Text links and emerald-colored text on light backgrounds use `#0E7A57`.
- **Status:** Approved. `#0E7A57` is an official accessible semantic brand color. It does not replace the primary emerald.
- **Reason:** `#15966B` on white is about 3.7:1, which fails WCAG AA for text.
- **Implementation:** Token `brand.emerald` = `#15966B`. Token `brand.emerald-text` = `#0E7A57`. Lint or review rule: `text-brand-emerald` is not allowed on light surfaces; use `text-brand-emerald-text`.

### ADR-17: Dark-mode emerald (D-02)

- **Decision:** `#3DD6A0` is the lifted emerald accent in dark mode, used for accents, focus rings, and primary button fill (with text `#06130F`).
- **Status:** Approved.
- **Implementation:** Dark theme token `brand.emerald` = `#3DD6A0`. Contrast must stay at or above 4.5:1 for text and 3:1 for UI components on the dark surfaces `#0A1412` and `#111E1B`.

### ADR-18: Candidate-facing status labels (D-03)

- **Decision:** Candidate screens show neutral labels. Employer, admin, API, database, and audit records use the canonical status values.
- **Status:** Approved.
- **Rule:** The canonical value is always the source of truth. Labels are a presentation mapping in `packages/contracts`. A label is never stored in the database and never used in an API filter.
- **Mapping:** See the table below.

| Canonical value | Candidate label    | Employer and admin label |
| --------------- | ------------------ | ------------------------ |
| `SUBMITTED`     | Application sent   | Submitted                |
| `UNDER_REVIEW`  | Under review       | Under review             |
| `SHORTLISTED`   | Shortlisted        | Shortlisted              |
| `INTERVIEW`     | Interview stage    | Interview                |
| `OFFERED`       | Offer made         | Offered                  |
| `HIRED`         | Hired              | Hired                    |
| `REJECTED`      | Not moving forward | Rejected                 |
| `WITHDRAWN`     | Withdrawn          | Withdrawn                |

### ADR-19: Recruiter access to company profile (D-04)

- **Decision:** Recruiters can view the company profile in read-only mode. Editing is limited to owners. Team management is hidden from recruiters.
- **Status:** Approved.
- **Backend enforcement:**
  - `GET /api/v1/company/profile`: owner and recruiter, read.
  - `PATCH /api/v1/company/profile`: owner only. A recruiter receives `403` with code `COMPANY_OWNER_REQUIRED`.
  - All `/company/members*` routes: owner only. A recruiter receives `403` with code `COMPANY_OWNER_REQUIRED`.
- **UI:** Read-only fields with the note "Only company owners can edit this profile." Team management is not rendered for recruiters.

### ADR-20: AI coverage is not a measure of suitability (D-05)

- **Decision:** The AI report uses the label "Skill coverage". Its bar is neutral and never red or green. The "How this is calculated" link is mandatory, and the limitations block is mandatory.
- **Status:** Approved, with these mandatory elements: coverage label, non-colored bar, calculation link, limitations block.
- **Documented calculation:** coverage = (weighted matched items) / (total weighted required items). Weights: required skills 70%, preferred skills 20%, experience 10%.
- **Rules:**
  - The coverage number is never called a score, match rate for hiring, or probability of acceptance.
  - The report states that it covers only the text extracted from the resume.
  - Employers never see AI results (ADR from the architecture document).
  - The calculation is deterministic code. The model only extracts evidence.

### ADR-21: Logo asset set (D-06)

- **Decision:** Three production SVG assets: `nexora_logo_light.svg`, `nexora_logo_dark.svg`, `nexora_icon.svg`.
- **Status:** Approved.
- **Requirements:**
  - Genuine editable vector paths. No embedded PNG or base64 image.
  - Transparent background.
  - Approved proportions, typography, colors, and tagline.
  - The icon stays recognizable at 16px.
  - No filters, drop shadows, or complex effects.
  - Approved colors are written into the SVG files.
- **Verification:** Automated checks in Phase 03, Group 3 (see that group).

### ADR-22: Admin email masking and audited reveal (D-07)

- **Decision:** Admin interfaces and admin APIs show masked emails by default. An administrator can reveal a full address only with a stated reason. Every reveal is audited.
- **Status:** Approved.
- **Masking format:** first character of the local part, then `***`, then `@` and the full domain. Example: `s***@example.com`.
- **Backend rules:**
  - `GET /api/v1/admin/users` and `GET /api/v1/admin/users/:id` return `emailMasked` only.
  - Full email is returned only by `POST /api/v1/admin/users/:id/email-reveals` with body `{ "reason": string }` (minimum 10 characters).
  - Permission required: `admin:pii:reveal`. Only the ADMIN role holds it.
  - The endpoint writes an `AuditLog` entry in the same transaction as the response. The entry records `actorUserId`, `targetUserId`, `action = USER_EMAIL_REVEALED`, `reason`, `ip`, and `createdAt`.
  - The full email never appears in list responses, logs, error messages, or exports.
- **UI:** The reveal action opens a dialog that requires a reason. The revealed value stays visible for the current view only.

### ADR-23: Desktop-first admin console with mobile fallback (D-08)

- **Decision:** The admin console is designed desktop-first. The mobile layout supports dashboards, report review, and urgent moderation actions (hide job, suspend account). It does not reproduce the full table-based administration experience.
- **Status:** Approved.
- **Mobile scope:** Overview, Reports (queue and detail), Users (search and suspend), Jobs (hide and unhide).
- **Desktop-only:** Bulk tables with many columns, Categories editing, Audit Log filtering, Platform Settings. The mobile view shows a notice with a link to open the page on desktop.
- **Backend:** No separate mobile endpoints. The same authorization rules apply.

## Changes to Existing Documents

- Section 2.2 of the design specification: emerald text rule confirmed (ADR-16).
- Section 2.5: dark emerald confirmed (ADR-17).
- Section 8.3 C-04: candidate labels confirmed (ADR-18).
- Section 5.4: recruiter read-only profile confirmed (ADR-19).
- Section 8.3 C-07: AI report requirements confirmed (ADR-20).
- Section 8.5 AD-02: email masking confirmed (ADR-22).
- Section 5.5: mobile admin scope confirmed (ADR-23).
