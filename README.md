# Service health dashboard

The page an operations lead opens first: what is getting worse, three numbers, and the detail behind them.

## Run

Needs Node 20.19+ (tested on Node 22).

```bash
npm run demo     # install, build, start → http://localhost:3001
npm test         # data handling tests
```

## What is on the page
- **Needs attention**: last 7 days against the 7 before, so weekdays and weekends line up. A service is flagged if its error rate rose at least 1.5× and 0.2 points, or its typical p95 rose at least 25% and 50 ms.
- **Three numbers**: error rate, latency (slowest service, or the selected service's p95) and spend.
- Service filter, date range, search, daily trends, and a list of data problems affecting the view.

On this data, `search` is the one to look at: for the 7 days to 30 Oct, error rate went from 0.84% to 2.70% and typical p95 from 264 ms to 1,102 ms.

## Data problems and what I did

| Problem | Handling |
|---|---|
| `payments-api`, 12 Oct, appears twice (identical) | Dropped the repeat |
| `Payments-API`, 19 Oct, is a second and very different row | Excluded. Its volume, latency and cost look like `web-gateway`, which is missing that day. I did not reassign it, because that is a guess. Merging by lowercase name would have invented a payments problem |
| `web-gateway`, 19 Oct, missing | Left as a gap, with a warning on spend |
| `search`, 9 Oct, cost is -130.28 | Read as 130.28. It matches that service's usual cost per request, but it could be a real credit |
| `p95_ms` is null twice | Kept the rows; left out of latency only, never counted as 0 |
| Some rows are out of date order | Sorted |

## Choices and limits
- Error rate is total errors / total requests, not an average of rates.
- Daily p95s cannot be combined into a true p95, so "typical p95" is their median.
- No p95 trend for all services together, because mixing them would hide the slow one.
- The attention rule follows the "To" date and service filter, but always uses 7-day windows.
- A slow, steady decline can stay under the thresholds. A service that is always bad is not flagged as "getting worse".
- The thresholds are my judgement, not tuned against real incidents.
- The data is read once at startup.

## Structure
```
server/    clean.js (data rules), metrics.js (maths), app.js (API)
src/components/  atoms, molecules, organisms, templates
src/pages/       DashboardPage
test/            data handling tests
```

API: `GET /api/dashboard?service=&from=&to=` (all optional).

## One thing I would change
Flag services against a per-service target (error rate and p95 limits agreed with the owners) as well as week on week change. Today a service that has been bad for a month shows as "Steady".

## How this was built
Built with AI assistance (Claude).
