# PLAYFIND Firestore Security Specification

## 1. Data Invariants

1. **Public vs. Private Split (PII Isolation):** Athlete directory documents at `/athletes/{athleteId}` contain only non-PII fields (`fullName`, `age`, `city`, `state`, `preferredSport`, `experienceLevel`, `isPublic`, `isDemo`, `ownerUid`, `createdAt`, `updatedAt`). Contact details (`contactInfo`) live strictly under `/athletes/{athleteId}/private/contact`.
2. **Owner-Only Mutations:** Only an authenticated user with a verified email (`request.auth.token.email_verified == true`) may create, update, or delete an athlete profile, and `ownerUid` must equal `request.auth.uid`.
3. **Immutable Ownership & Timestamps:** `ownerUid` and `createdAt` cannot be modified after creation. `createdAt` (on create) and `updatedAt` (on create/update) must equal `request.time`.
4. **Atomic Registration:** Creating `/athletes/{athleteId}` requires `/athletes/{athleteId}/private/contact` to exist after the write batch (`existsAfter`), and creating the contact doc requires the parent athlete doc to exist after the batch with matching `ownerUid` (`getAfter`).
5. **Bounded Directory Reads:** `allow list` on `/athletes` enforces `resource.data.isPublic == true`. Clients must query with `where('isPublic', '==', true)` and a `limit(50)` bound.

## 2. The "Dirty Dozen" Test Payloads

1. **Unauthenticated Create:** Creating `/athletes/test1` with `auth: null` -> `PERMISSION_DENIED`.
2. **Unverified Email Create:** Creating `/athletes/test2` with `email_verified: false` -> `PERMISSION_DENIED`.
3. **Identity Spoofing:** Signed-in user `u1` creates `/athletes/test3` with `ownerUid: "u2"` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection (Create):** Adding `isAdmin: true` or `contactInfo: "leak@example.com"` to `/athletes/test4` -> `PERMISSION_DENIED` (`hasOnly` check).
5. **Invalid Sport Enum:** Setting `preferredSport: "Chess"` -> `PERMISSION_DENIED`.
6. **Invalid Age Range:** Setting `age: 2` or `age: 120` or `age: "18"` -> `PERMISSION_DENIED`.
7. **Orphan Athlete Without Private Contact:** Creating `/athletes/test5` without batch-creating `/athletes/test5/private/contact` -> `PERMISSION_DENIED` (`existsAfter`).
8. **Spoofed Client Timestamp:** Setting `createdAt` to a past client `Timestamp` instead of `request.time` -> `PERMISSION_DENIED`.
9. **ID Poisoning:** Creating `/athletes/invalid$id!with*badchars` or a 200-character doc ID -> `PERMISSION_DENIED` (`isValidId`).
10. **PII Leak (Cross-User Read):** Signed-in user `u2` reading `/athletes/u1_athlete/private/contact` -> `PERMISSION_DENIED`.
11. **Shadow Field Injection / Owner Mutation (Update):** Updating `/athletes/u1_athlete` to change `ownerUid` or `createdAt` or add `verified: true` -> `PERMISSION_DENIED`.
12. **Blanket Unfiltered List Query:** Listing `/athletes` without `where('isPublic', '==', true)` -> `PERMISSION_DENIED`.
