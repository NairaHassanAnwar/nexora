# ADR-0001: Database architecture

Status: Accepted (Phase 04)

## Context

Nexora stores personal data, hiring decisions, and audit evidence. The database must enforce
rules that the application can otherwise break by mistake.

## Decisions

1. **Prisma 7 with the PostgreSQL driver adapter.** The schema contains no connection URL.
   The URL lives in `prisma.config.ts`. CLI commands use `DIRECT_URL`, and the application uses
   `DATABASE_URL`.
2. **UUID v7 identifiers** on all models, stored as native `uuid` values.
3. **Tenant isolation at the database level.** Composite foreign keys make an application's
   company equal its job's company, and make an applied resume belong to the applicant. Internal
   notes must reference an application in their own company.
4. **One application per candidate per job**, enforced by a unique constraint.
5. **One default resume per candidate**, enforced by a partial unique index.
6. **Append-only records.** `ApplicationStatusHistory`, `ApplicationNote`, and `AuditLog` reject
   `UPDATE`, `DELETE`, and `TRUNCATE` through triggers.
7. **No hard deletion of people, companies, jobs, or applications.** Users are anonymized,
   companies are suspended, jobs are closed or archived. Child records of a user (tokens,
   notifications, saved jobs) cascade.
8. **Immutable resume versions.** A resume row never changes content. Applications and analyses
   point at the exact version they used.
9. **Job versions.** `Job.version` increments on edit, and each application stores the version it
   applied to.
10. **Extracted resume text in its own table**, so ordinary queries do not load personal content.
11. **Guards migration** holds what Prisma cannot express: partial indexes, CHECK constraints,
    triggers, and trigram indexes.

## Consequences

- Prisma does not know about the guards objects. Running `migrate dev` may propose dropping them.
  Such proposals must be rejected, not accepted.
- Status transition rules remain in the service layer (Phase 06). The database guarantees
  history is complete and immutable, not that each transition is valid.
- Recruiter membership for internal notes is enforced by the service layer, because the
  composite key already uses the company column.
