import { DesignContent } from '../../../shared/models';
import { SYSTEM_DESIGN_PRACTICE_META } from './system-design-practice.meta';

const content: DesignContent = {
  meta: SYSTEM_DESIGN_PRACTICE_META,
  sections: [
    {
      id: 'overview',
      title: 'Overview',
      blocks: [
        {
          type: 'markdown',
          value:
            'Use these prompts as timed rehearsals. For each one, spend 5 minutes on scope, 5 on estimation, 15 on the diagram and data flow, and 10 on a deep dive. The notes below are **starting points**, not canonical answers. Existing catalog pages such as URL shortener, rate limiter, and WhatsApp cover some classic prompts in full; these exercises are intentionally different.',
        },
        {
          type: 'callout',
          variant: 'tip',
          title: 'Rehearsal rule',
          body: 'If you cannot draw the write path and the read path separately, the design is not done. Label the source of truth, the cache, and the async side effects.',
        },
      ],
    },
    {
      id: 'practice-autocomplete',
      title: 'Design typeahead autocomplete',
      blocks: [
        {
          type: 'markdown',
          value:
            'Users type a prefix and expect suggestions in under 100 ms. Scope: top 10 completions, personalized vs global popularity, and freshness of new queries. Scale: 100k QPS peak, prefixes are highly skewed. Architecture: trie or prefix index in memory, CDN/edge cache for popular prefixes, async aggregation of query logs. Trade-off: exact personalization vs a precomputed global top-k.',
        },
        {
          type: 'bestPractices',
          title: 'What the interviewer listens for',
          practices: [
            'A scoped MVP and an explicit out-of-scope list',
            'Peak QPS and storage with stated assumptions',
            'A source of truth and a cache/invalidation story',
            'One failure mode and the mitigation',
          ],
        },
      ],
    },
    {
      id: 'practice-pastebin',
      title: 'Design a pastebin',
      blocks: [
        {
          type: 'markdown',
          value:
            'Users store text or code and share a short URL, optionally with expiry. Scope: create, read, expire, optional syntax highlighting. Scale: read-heavy, pastes can be large. Architecture: API, object storage for bodies, SQL/KV for metadata, cache for hot pastes, TTL sweeper. Trade-off: storing bodies in the DB simplifies transactions but blows up storage cost.',
        },
        {
          type: 'bestPractices',
          title: 'What the interviewer listens for',
          practices: [
            'A scoped MVP and an explicit out-of-scope list',
            'Peak QPS and storage with stated assumptions',
            'A source of truth and a cache/invalidation story',
            'One failure mode and the mitigation',
          ],
        },
      ],
    },
    {
      id: 'practice-job-scheduler',
      title: 'Design a distributed job scheduler',
      blocks: [
        {
          type: 'markdown',
          value:
            "Internal services submit one-off and recurring jobs. Scope: at-least-once execution, retries, delayed jobs, and a dashboard. Scale: millions of jobs per day, some long-running. Architecture: API, durable queue or log, worker pool, lease/heartbeat so a dead worker's job is retried, unique job keys for idempotency. Trade-off: exactly-once execution is not realistic; exactly-once **effects** need idempotent handlers.",
        },
        {
          type: 'bestPractices',
          title: 'What the interviewer listens for',
          practices: [
            'A scoped MVP and an explicit out-of-scope list',
            'Peak QPS and storage with stated assumptions',
            'A source of truth and a cache/invalidation story',
            'One failure mode and the mitigation',
          ],
        },
      ],
    },
    {
      id: 'practice-metrics',
      title: 'Design a metrics ingestion pipeline',
      blocks: [
        {
          type: 'markdown',
          value:
            'Services emit counters and timings; dashboards query the last 24 hours and 13 months of rollups. Scope: write path, downsampling, and alert queries. Scale: millions of samples per second. Architecture: agents, Kafka, stream aggregators, time-series store, object storage for cold rollups. Trade-off: high-cardinality labels make storage explode.',
        },
        {
          type: 'bestPractices',
          title: 'What the interviewer listens for',
          practices: [
            'A scoped MVP and an explicit out-of-scope list',
            'Peak QPS and storage with stated assumptions',
            'A source of truth and a cache/invalidation story',
            'One failure mode and the mitigation',
          ],
        },
      ],
    },
    {
      id: 'practice-live-comments',
      title: 'Design live comments on a video',
      blocks: [
        {
          type: 'markdown',
          value:
            'Viewers post comments that other viewers see within a second. Scope: post, list recent, like, and moderation. Scale: a popular stream can have hundreds of thousands of concurrent viewers. Architecture: write to a queue, fan-out to pub/sub channels sharded by video ID, cache the latest window, persist to a store partitioned by video. Trade-off: global ordering vs per-shard ordering.',
        },
        {
          type: 'bestPractices',
          title: 'What the interviewer listens for',
          practices: [
            'A scoped MVP and an explicit out-of-scope list',
            'Peak QPS and storage with stated assumptions',
            'A source of truth and a cache/invalidation story',
            'One failure mode and the mitigation',
          ],
        },
      ],
    },
    {
      id: 'practice-nearby',
      title: 'Design nearby friends',
      blocks: [
        {
          type: 'markdown',
          value:
            'A mobile app shows friends within 5 km, updated every few seconds. Scope: location ingest, privacy controls, and query. Scale: tens of millions of location pings per minute. Architecture: location service, geospatial index (geohash or S2), cache of friend lists, fan-out only to online friends. Trade-off: precise live tracking vs battery and privacy; coarser updates reduce write load.',
        },
        {
          type: 'bestPractices',
          title: 'What the interviewer listens for',
          practices: [
            'A scoped MVP and an explicit out-of-scope list',
            'Peak QPS and storage with stated assumptions',
            'A source of truth and a cache/invalidation story',
            'One failure mode and the mitigation',
          ],
        },
      ],
    },
    {
      id: 'practice-rate-limited-api',
      title: 'Design a public API with quotas',
      blocks: [
        {
          type: 'markdown',
          value:
            'Third-party developers call your API with keys and plans. Scope: authenticate, enforce per-key QPS and daily quotas, and return 429 with retry hints. Scale: 50k QPS. Architecture: gateway, Redis token buckets, async usage accounting, durable billing store. Trade-off: local in-memory limiters are fast but leak quota across gateway nodes; a central Redis limiter is accurate but is a dependency.',
        },
        {
          type: 'bestPractices',
          title: 'What the interviewer listens for',
          practices: [
            'A scoped MVP and an explicit out-of-scope list',
            'Peak QPS and storage with stated assumptions',
            'A source of truth and a cache/invalidation story',
            'One failure mode and the mitigation',
          ],
        },
      ],
    },
    {
      id: 'practice-news-digest',
      title: 'Design a daily news digest',
      blocks: [
        {
          type: 'markdown',
          value:
            'Users follow topics and receive a morning email of ranked stories. Scope: ingest articles, rank per user, send email, and handle unsubscribes. Scale: 20M users, send window of two hours. Architecture: crawler/ingest, search index, ranking service, fan-out workers, email provider with bounce handling. Trade-off: precompute digests overnight vs ranking at send time.',
        },
        {
          type: 'bestPractices',
          title: 'What the interviewer listens for',
          practices: [
            'A scoped MVP and an explicit out-of-scope list',
            'Peak QPS and storage with stated assumptions',
            'A source of truth and a cache/invalidation story',
            'One failure mode and the mitigation',
          ],
        },
      ],
    },
  ],
};

export default content;
