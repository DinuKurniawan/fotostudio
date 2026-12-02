-- A room cannot host two active sessions at the same start time.
-- PENDING is excluded so the 24-hour hold can expire and free the slot;
-- writers serialise PENDING slots with an advisory lock instead.
CREATE UNIQUE INDEX "bookings_active_slot_key" ON "bookings"("tanggal", "waktu", "ruang")
WHERE "status" IN ('CONFIRMED', 'IN_PROGRESS');
