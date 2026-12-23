---
trigger: model_decision
description: Apply when working on queries, caching, rendering, images or bundle size.
---
# Performance
- Targets (75th percentile): LCP <= 2.5s, INP <= 200ms, CLS <= 0.1.
- Select only needed columns; paginate and filter in the database.
- Check slow queries with `explain analyze` before adding indexes.
- Cache public data deliberately with a stated invalidation rule.
- Use `next/image` and `next/font`; lazy-load heavy client parts.
