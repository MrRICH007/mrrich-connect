# MR RICH MYSTERY BOX setup

The Mystery Box uses a transparent participation-based schedule rather than a random prize draw. All members see the same daily letter. A member unlocks that day's letter by publishing an answer to the existing Question of the Day, then opening the box. Collected slots are permanent and stored in Supabase.

## Install the database migration

1. Open the Supabase project for MR RICH CONNECT.
2. Open **SQL Editor**.
3. Paste and run `supabase/MR_RICH_MYSTERY_BOX_SETUP.sql`.
4. Confirm the migration completes successfully before testing the feature.

## Daily schedule

The schedule starts on 31 December 2026 and repeats every six days: M, R, R, I, C, H. It uses the Africa/Lagos calendar date. Every user gets the same letter on a given day; a user can claim each slot only once. Users who miss a day can collect that slot when the schedule cycles around again.

The current implementation records collection completion only. It does not automatically award or promise a physical prize; any prize should be separately verified and administered by the project owner.
