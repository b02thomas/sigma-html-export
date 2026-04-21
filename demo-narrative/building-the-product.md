# Building the Product

A walkthrough of the five decisions that shape any new product — from pricing through architecture to implementation. Each step builds on the previous one. Scroll slowly, the sidebar tracks where you are.

## Pricing

Pricing is the first lie every founder tells themselves. You don't pick a price — you pick a *customer*. And whoever you price for is who you're building for.

Three questions to answer before writing a single line of code:

- **Who is hurting right now?** Not "who might want this" — who loses money or sleep today because this problem is unsolved?
- **How much is the pain costing them per month?** Your price is a fraction of that number. Usually 10–30%.
- **How will they find you?** If the answer is "we'll run Google Ads," the price must cover CAC + payback. If it's "referral from trusted source," you can charge more and convert faster.

> A good product at the wrong price dies quietly. A mediocre product at the right price can fund the rewrite.

## Architecture

Once pricing tells you who the customer is, architecture tells you what you *can't* do cheaply. A €9/month B2C tool cannot afford a Kubernetes cluster. A €2000/month enterprise tool cannot afford a shared SQLite database.

The architecture decisions that bend the cost curve:

| Decision | Cheap | Expensive |
|----------|-------|-----------|
| Storage | SQLite + file system | Managed Postgres cluster |
| Compute | Single VPS | K8s + autoscale |
| Auth | Magic links | Enterprise SSO + SCIM |
| Deploy | Fly.io / Render | Custom infra team |

The rule: **every 10× in price allows roughly one 10× in infra complexity.** Don't skip rungs.

## Implementation

With pricing + architecture locked, implementation becomes boring — and boring is the goal. The creative work happened upstream. Writing the code is compression.

A good implementation phase looks like this:

```
1. Scaffold (1 day)
2. Happy path end-to-end (3 days)
3. Auth + payment + deploy (2 days)
4. Three real users try it (ongoing)
5. Only then: edge cases, polish, marketing copy
```

Shipping the happy path in a week matters more than covering every edge case before launch. Real users surface the edges you couldn't have predicted — the rest is imagined work.

## Distribution

Even the best product dies if nobody finds it. Distribution is the silent co-founder of every successful tool. The question isn't *"will people want this"* — it's *"through which channel do the people who want this already travel."*

Map your first ten users before you launch:

- Three from your own network
- Three from a specific community (Discord, Subreddit, forum)
- Three from a content channel (blog post, Twitter thread, YouTube)
- One from cold outbound — because if cold converts, you have a business

If any of the ten slots feel impossible to fill, you have a distribution problem, not a product problem.

## Iteration

Launch is the starting line, not the finish. Iteration is where products become irreplaceable. The iteration loop that compounds:

1. **Watch** — sessions, logs, support tickets. Not dashboards.
2. **Ask** — 10-minute calls with 5 new users per week.
3. **Write** — ship one real improvement per week based on what you heard.
4. **Measure** — retention, not signups.
5. **Repeat** — forever.

Most products die not from lacking features, but from not answering the question *"did last week's change make anything better."* Build that answer into your week, and the product almost designs itself.
