# Security Specification: CleanExpert

## 1. Data Invariants
- A `Booking` must have a valid `userId` matching the authenticated user.
- A `Booking` must have a `serviceId`.
- Users can only read their own `UserProfile` and `Booking` records.
- Admins (explicitly checked against a collection) can read/write everything.
- `address`, `date`, and `timeSlot` are required for any booking.
- `totalPrice` must be a positive number.
- `status` transitions are restricted (e.g., users cannot set completions).

## 2. The Dirty Dozen Payloads (Target: Deny)

1. **Identity Spoofing**: User A tries to create a booking for User B.
   - `payload`: `{ userId: "user_b_id", serviceId: "gen", address: "...", ... }`
2. **State Shortcutting**: User tries to create a booking already marked as 'completed'.
   - `payload`: `{ ..., status: "completed" }`
3. **Price Poisoning**: User tries to set service price to 0 or negative.
   - `payload`: `{ ..., totalPrice: -100 }`
4. **Shadow Field Injection**: Adding `isVerified: true` to a booking.
   - `payload`: `{ ..., address: "...", isVerified: true }`
5. **ID Poisoning**: Using a 2KB string as a booking ID.
6. **Malicious Date**: Setting a date in the past (though client handles, rules should guard if possible, or at least validate format/size).
7. **Privilege Escalation**: User tries to change their own role to 'admin' in their profile.
8. **PII Leak**: Authenticated User B tries to `get` User A's profile.
9. **Blanket Read**: User tries to fetch ALL bookings without a filter.
10. **Resource Exhaustion**: Sending a 1MB string in `additionalNotes`.
11. **Immutable Violation**: Trying to change the `userId` of an existing booking.
12. **Status Hijack**: User tries to move status from 'pending' to 'confirmed' (Admin only).

## 3. Test Runner (Draft Logic)
The `firestore.rules` will be tested against these invariants.
