# CRE Broker BD Dashboard Memory

## Project Direction

Build a practical commercial real estate broker business development tool around expiring tenant leases. The first MVP is intentionally focused on an "Expiring Lease Tracker + Daily Priority List" so brokers can quickly see who to call today and why.

## Current Features

- Next.js app with a clean broker-friendly navigation shell.
- SQLite database managed through Prisma ORM.
- Seeded San Diego tenant dataset with 25 companies, leases, contacts, and activity history.
- Main Leases dashboard excludes won, lost, and not-a-fit accounts.
- Expandable lease rows show contacts, lease notes, priority reason, and recent activity.
- Priority scoring rules:
  - Cold leads are prioritized by closest lease expiration date, with a size boost.
  - Engaged accounts become urgent after 14 days without activity.
  - Pitching accounts become urgent after 7 days without activity.
  - Won, lost, and not-a-fit accounts are hidden from the main dashboard.
- Companies page links each company to contacts, leases, and recent activity.
- Contacts page lists name, title, company, email, phone, LinkedIn URL, and notes.
- Activities page logs calls, emails, meetings, and notes linked to company, contact, and lease when applicable.
- Pipeline page shows cold, engaged, pitching, won, lost, and not-a-fit lanes.
- Forms are available for Add Activity, Add Contact, and Edit Lease.

## Not Built Yet

- OM parsing.
- Maps.
- Outside contact discovery APIs.
- Authentication or multi-user brokerage/team permissions.
- CSV import/export.
- Automated reminders or email sync.

## Next Steps

- Add CSV import for lease records.
- Add company and lease creation forms.
- Add dashboard filters by expiration window, status, square footage, and broker owner.
- Add inline pipeline status changes from the pipeline board.
- Add a "reason to call" daily digest view.
- Add richer activity follow-up fields, including next action date and owner.

## Features Added After MVP

- OM Parser page for pasting offering memorandum text and creating a first-pass lease record.
- Maps page with direct Google Maps search links for each active lease address.
- Contact Discovery page with company-specific Google and LinkedIn search workflows for likely decision-maker roles.
- CSV Import / Export page with pasted CSV import and downloadable lease CSV export.
- Team page with broker/associate/admin role records and lease ownership visibility.
- Reminders page for follow-up reminders linked to companies, contacts, and leases.
- Email sync status panel showing the integration-ready reminder workflow.
- Companies page now includes a Market Movement Watchlist and company-level news/signal cards.
- Added MarketSignal records for expansion, relocation, hiring, lease event, and active pursuit signals.
- Added a Refresh Signals action that creates broker-relevant demo news signals from tenant context.

## Still Needs Real External Integrations

- Real OM PDF/document extraction rather than pasted text.
- True map pins/geocoding through a maps API.
- Paid/contact-enrichment API connection.
- Real news scraping/news API connection beyond the prototype signal generator and verification links.
- Full login/session authentication and permission enforcement.
- Real mailbox/calendar sync.
