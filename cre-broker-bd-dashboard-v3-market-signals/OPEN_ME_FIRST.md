# CRE Broker BD Dashboard

This is a live prototype for a commercial real estate broker business development dashboard.

It helps track expiring tenant leases, contacts, activity history, pipeline status, and a daily priority list for outreach.

## What Is Included

- Expiring lease dashboard
- Company records
- Contact records
- Activity logging for calls, emails, meetings, and notes
- Pipeline stages: cold, engaged, pitching, won, lost, not a fit
- Priority scoring based on lease timing and follow-up gaps
- 25 fictional San Diego tenant records for demo purposes
- OM text parser
- Property map links
- Contact discovery search workflow
- Company market movement/news signal watchlist
- CSV import/export
- Team ownership view
- Follow-up reminders and email-sync readiness screen

## Important Note About the Data

All companies, contacts, emails, phone numbers, LinkedIn URLs, lease dates, and activity history are fictional sample data.

This is meant to demonstrate the workflow, not provide real prospect data.

## How to Run It

You need Node.js installed first.

1. Unzip the folder.
2. Open Terminal.
3. Go into the unzipped folder.
4. Run:

```bash
npm install -g pnpm
pnpm install
pnpm setup
pnpm build
pnpm start
```

5. Open this in your browser:

```text
http://localhost:3000
```

## If You Are Not Technical

The easiest way to review this is to ask someone technical to run the commands above. Once it is running, you can use it like a normal web app in your browser.

## Suggested Demo Flow

1. Open the Leases dashboard.
2. Review the highest-priority tenants.
3. Click the plus button next to a company to expand the lease row.
4. Review contacts, notes, and activity history.
5. Add an activity.
6. Open the Pipeline page to see deal stages.
