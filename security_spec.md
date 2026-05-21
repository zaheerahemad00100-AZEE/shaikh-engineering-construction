# Security Specification - Shaikh Engineering Admin Dashboard

## Data Invariants
1. An inquiry must have a valid `fullName`, `email`, `subject`, and `message`.
2. The `status` of an inquiry must be one of `['pending', 'contacted', 'completed']`.
3. Only authenticated administrators can read, update, or delete inquiries.
4. Users can only create inquiries; they cannot read them.
5. Administrators are defined in the `/admins/` collection.

## The Dirty Dozen Payloads (Target: inquiries)

1. **Identity Spoofing**: Attempt to create an inquiry with a fake status that isn't `pending`.
2. **Shadow Field injection**: Attempt to add `isApproved: true` to an inquiry.
3. **Massive Payload**: Attempt to send a message > 50kb.
4. **ID Poisoning**: Attempt to create a document with a 1MB string ID.
5. **Unauthorized Read**: Attempt to list inquiries without being in the `admins` collection.
6. **Self-Promotion**: Attempt to write to the `admins` collection as a guest.
7. **Temporal Fraud**: Attempt to set `createdAt` to a date in 1990.
8. **Status Bypass**: Attempt to update an inquiry from `pending` to `completed` without being logged in.
9. **Email Spoofing**: Attempt to delete an inquiry using a non-admin auth token.
10. **Resource Exhaustion**: Send 10,000 inquiries in a single batch (Rate limiting is handled at infra level, but rules should verify atomic increments if we had them). 
11. **PII Leak**: Querying inquiries collection with a wildcard (denied for non-admins).
12. **Update Gap**: Updating `fullName` of an existing inquiry (should be immutable or restricted).

## Test Runner (Draft)
```typescript
// firestore.rules.test.ts (logic summary)
// 1. guest cannot list inquiries -> PERMISSION_DENIED
// 2. guest can create inquiry with status='pending' and valid message -> ALLOW
// 3. guest cannot update status -> PERMISSION_DENIED
// 4. admin can list inquiries -> ALLOW
// 5. admin can delete inquiry -> ALLOW
```
