# Permission Matrix (Updated)

This matrix extends the approved matrix in the requirements. Rows not listed here are unchanged.

| Action                                | Candidate | Company Owner | Recruiter                                          | Admin                                          |
| ------------------------------------- | --------- | ------------- | -------------------------------------------------- | ---------------------------------------------- |
| View own company profile              | -         | Yes           | Yes (read-only)                                    | -                                              |
| Edit company profile                  | -         | Yes           | No (`COMPANY_OWNER_REQUIRED`)                      | -                                              |
| View company team members             | -         | Yes           | No (hidden in UI, `COMPANY_OWNER_REQUIRED` in API) | -                                              |
| Invite or remove team members         | -         | Yes           | No (`COMPANY_OWNER_REQUIRED`)                      | -                                              |
| View masked user email in admin lists | -         | -             | -                                                  | Yes                                            |
| Reveal full user email                | -         | -             | -                                                  | Yes, with reason, audited (`admin:pii:reveal`) |
| View candidate AI analysis            | Own only  | No            | No                                                 | No                                             |
| View internal application notes       | -         | Yes           | Yes                                                | No                                             |

## Enforcement Rules

1. Authorization is checked on the backend for every request. UI hiding is an experience feature, not a control.
2. Company identity comes from the membership record loaded on the server, never from the request body or query.
3. An unauthorized request to an existing company resource returns `403` with a specific code when the user is a member with insufficient role. A request for a resource outside the user's company returns `404`.
4. Every reveal of sensitive personal data is audited.

## New Error Codes

| Code                         | HTTP | Meaning                                |
| ---------------------------- | ---- | -------------------------------------- |
| `COMPANY_OWNER_REQUIRED`     | 403  | Action requires the company owner role |
| `PII_REVEAL_REASON_REQUIRED` | 400  | Reveal request has no valid reason     |
