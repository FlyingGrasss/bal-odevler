# product.md — BAL Ödevler

## What it is

A homework board for Bornova Anadolu Lisesi students. It answers one question:
**what do I have due, and when?**

Deployed at `odevler.balogrenci.org`. Separate repo and deployment from BAL Notes
(`notlar.balogrenci.org`), sharing the same Supabase database and BAL ID login.

## The problem

Before this, nobody tracked homework consistently. A notebook existed for some people
but was never reliable. The failure mode repeated weekly:

- Someone asks in the WhatsApp group the night before, and the class panics.
- Or the truth surfaces in the last lesson before the homework is checked.
- Anyone absent that day simply loses the information.

There was no single place to look. Not a motivation problem — a missing record.

## Users

| Who | What they do |
|---|---|
| Students (~30, one class today) | Read what is due and the exam topics (senaryo) |
| Teachers | Publish and edit **their own** homework for their assigned class — built |
| Class representative | Manages homework for the class(es) assigned to their BAL ID email — built |
| Absent students | Read after missing school |

## What it does

- Lists homework with due dates, per class.
- Lists exam topics under *senaryo*.
- Calendar view: monthly, with per-day homework and day selection.
- Students can mark homework completed; completed cards collapse and can be hidden.
- Default class is 11/C; additional classes live under `/sinif/[slug]` and a class switcher appears when there is more than one.
- Two ways in:
  - **Students:** BAL ID OAuth, same account as BAL Notes.
  - **Teachers:** an invite link carrying a secret key. It is used once, sets a 365-day session cookie, and grants publishing rights for that teacher's class and subject.
  - **Class representatives:** BAL ID login; their email is assigned to one or more classes by a global admin.
- Teachers see and edit only the homework they published.
- Representatives see and edit only homework in their assigned classes.
- Global admins (`ADMIN_EMAILS`) manage classes, representatives, writers, and all homework.

## What it is not

- Not a grade tracker.
- Not a chat or announcement feed.
- Not a "who did it" tracker. The completion checkbox is a personal checklist for the student; the "who didn't do their homework" field was removed. The app is a record of what is due, not surveillance of who did it.
- Not multi-school, and not teacher analytics.
- Not a scheduling or timetable app. The timetable is only used to suggest which weekdays a selected subject meets when picking a due date.

## Design rule

If a feature does not help a student answer "what do I have due, and when?", it does not
belong. Simplicity is the product, not a phase.

## Current state

- Live, used by one class (~30 students); multi-class structure is built.
- Teacher publishing is built, including class-scoped writer accounts and per-teacher ownership.
- Class representatives are assigned by BAL ID email and scoped to their classes.
- The leftover "who didn't do their homework" data is archived in `db-backups/` and no longer read.

## Decisions

- **Completion tracker:** kept as a personal student checklist (cookie-based, collapsible cards, hide-completed filter). The "who didn't do their homework" field was removed; existing not-done text is archived in the directory and no longer read.
- **Representatives:** BAL ID email assignment by a global admin. No separate invite flow; the email is the verification.
- **Teachers:** only their own homework for their assigned class, editable by them.
- **Classes:** one `Class` row per class, default 11/C; writers and homework carry a class id.
