import { DesignContent } from '../../../shared/models';
import { HLD_INTERVIEW_GUIDE_META } from './hld-interview-guide.meta';

const content: DesignContent = {
  meta: HLD_INTERVIEW_GUIDE_META,
  sections: [
    {
      id: 'overview',
      title: 'Overview',
      blocks: [
        {
          type: 'markdown',
          value:
            'A high-level design interview is a **45–60 minute architecture conversation**. You are scored on scoping, estimation, a coherent diagram, data flow, and explicit trade-offs — not on naming every AWS product. Pair this guide with the [System Design Interview Framework](/designs/interview-framework) and the practice prompts.',
        },
        {
          type: 'metrics',
          items: [
            { label: 'Typical length', value: '45–60 min', hint: 'Leave 5 min for wrap-up' },
            { label: 'Scope first', value: '5–8 min', hint: 'Functional + non-functional' },
            { label: 'Diagram', value: '1 page', hint: 'Clients, edge, services, data' },
            { label: 'Deep dives', value: '2–3', hint: "Follow the interviewer's interest" },
          ],
        },
      ],
    },
    {
      id: 'interview-flow',
      title: 'Interview Flow',
      blocks: [
        {
          type: 'table',
          headers: ['Step', 'What to produce', 'Common miss'],
          rows: [
            [
              'Clarify',
              'Users, core use cases, out of scope',
              'Designing Twitter when they asked for a news feed',
            ],
            [
              'Estimate',
              'QPS, storage, bandwidth with stated assumptions',
              'Silent math or fake precision',
            ],
            ['API + data', 'Main endpoints and entities', 'Jumping to Kafka before the data model'],
            [
              'High-level diagram',
              'Clients, gateway, services, stores, async path',
              "A box labeled 'backend'",
            ],
            ['Deep dive', 'Hot path, bottleneck, failure mode', 'Staying at buzzword level'],
            [
              'Trade-offs',
              'What you chose and what you gave up',
              'Claiming the design has no downsides',
            ],
          ],
          caption: 'A repeatable HLD sequence.',
        },
        {
          type: 'mermaid',
          caption: 'A generic read-heavy architecture to adapt, not copy.',
          definition: `flowchart LR
  Client --> CDN
  Client --> LB[LoadBalancer]
  LB --> API[APIService]
  API --> Cache
  API --> DB[(PrimaryDB)]
  API --> Queue
  Queue --> Worker
  Worker --> Search[(SearchIndex)]`,
        },
      ],
    },
    {
      id: 'core-concepts',
      title: 'Core Concepts',
      blocks: [
        {
          type: 'interviewQa',
          variant: 'sketch',
          items: [
            {
              question: 'How do you estimate QPS from DAU?',
              answer:
                'Start with DAU, actions per user per day, and seconds per day (~86,400, often rounded to 10^5). Average QPS ≈ DAU × actions / 10^5. Peak is often 2–5× average; state the multiplier. Then split read vs write. Example: 50M DAU × 20 reads / 10^5 ≈ 10k read QPS average, ~30–50k peak.',
            },
            {
              question: 'When do you add a cache?',
              answer:
                'Add a cache when reads dominate, the working set fits in memory, and staleness is acceptable. Choose cache-aside for most product reads, write-through when you need the cache to stay closer to the DB, and TTLs plus invalidation for correctness. Call out stampedes, hot keys, and what happens on a cache miss storm.',
            },
            {
              question: 'SQL or NoSQL?',
              answer:
                'Use **SQL** when you need transactions, relations, and ad-hoc queries. Use **NoSQL** when the access pattern is a known key lookup at huge scale, or the data is naturally a document, wide-column, or graph. Many designs use both: SQL for the source of truth, Redis for sessions, object storage for blobs, and Elasticsearch for search.',
            },
            {
              question: 'How do you scale writes?',
              answer:
                'Vertical scale first if it is enough. Then partition by a key that matches the access pattern, accept that cross-shard queries get expensive, and move fan-out work to queues. For counters and feeds, consider batching, CRDTs, or approximate counts. Always name the hot partition risk.',
            },
            {
              question: 'What availability numbers should you quote?',
              answer:
                '99.9% is about 8.8 hours of downtime per year; 99.99% is about 53 minutes. Quote the target, then the design: multiple AZs, health checks, retries with budgets, and backups. Do not claim five nines for a single-region prototype.',
            },
          ],
        },
      ],
    },
    {
      id: 'trade-offs',
      title: 'Trade-offs',
      blocks: [
        {
          type: 'bestPractices',
          title: 'Sentences that score well',
          practices: [
            'I am optimizing for **read latency**; the cost is **eventual consistency** on the replica.',
            'The queue absorbs write spikes; the cost is **asynchronous completion** and the need for idempotent workers.',
            "Sharding by user ID keeps a user's data together; the cost is **hot celebrities** if one user dominates traffic.",
            'A CDN handles static and cacheable GETs; personalized responses still hit the origin.',
          ],
        },
        {
          type: 'callout',
          variant: 'warning',
          title: 'Failure modes to mention unprompted',
          body: 'Cache outage, primary database failover, poison messages, thundering herds after deploys, and a dependency timeout. Interviewers listen for whether your diagram can survive one box dying.',
        },
      ],
    },
  ],
};

export default content;
