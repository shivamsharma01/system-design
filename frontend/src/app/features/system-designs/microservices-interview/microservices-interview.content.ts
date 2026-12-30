import { DesignContent } from '../../../shared/models';
import { MICROSERVICES_INTERVIEW_META } from './microservices-interview.meta';

const content: DesignContent = {
  meta: MICROSERVICES_INTERVIEW_META,
  sections: [
    {
      id: 'overview',
      title: 'Overview',
      blocks: [
        {
          type: 'markdown',
          value:
            'Microservices interviews are about **boundaries and failure**, not the number of repositories. A good answer starts from team ownership and data, then covers communication, consistency, and the operational cost of a distributed system.',
        },
        {
          type: 'prosCons',
          title: 'Microservices vs a modular monolith',
          pros: [
            'Independent deploy and scale per bounded context',
            'Fault isolation when bulkheads and timeouts are real',
            'Technology choice per service when the domain needs it',
          ],
          cons: [
            'Distributed transactions, latency, and partial failure',
            'Operational overhead: tracing, CI, contracts, on-call',
            'Easy to build a distributed monolith with a shared database',
          ],
        },
      ],
    },
    {
      id: 'boundaries-and-data',
      title: 'Boundaries and Data',
      blocks: [
        {
          type: 'interviewQa',
          variant: 'sketch',
          items: [
            {
              question: 'How do you draw a service boundary?',
              answer:
                'Start from a **bounded context**: a language and data model owned by one team. A service should own its write model. If two modules need the same tables and deploy together, they are not separate services yet. Prefer a modular monolith until independent deploy or scale is worth the network.',
            },
            {
              question: 'Why database-per-service?',
              answer:
                "If services share a database, schema changes couple deploys and a noisy query in one service can lock another's tables. Each service owns its store and publishes facts other services may copy. Cross-service joins become API composition or materialized views, not SQL joins.",
            },
            {
              question: 'Synchronous HTTP vs asynchronous messaging?',
              answer:
                'Use **sync** when the caller needs an immediate answer: read a profile, authorize a request. Use **async** for work that can complete later: email, search indexing, fan-out. Sync chains amplify latency and outages. Async needs idempotent consumers and a story for poison messages.',
            },
            {
              question: 'How do you keep data consistent across services?',
              answer:
                'Avoid distributed 2PC for business workflows. Use a **saga**: a sequence of local transactions with compensating actions. The **transactional outbox** writes the business row and the event in one local transaction, then a relay publishes the event. Consumers must be idempotent because delivery is at least once.',
            },
          ],
        },
      ],
    },
    {
      id: 'runtime-and-resilience',
      title: 'Runtime and Resilience',
      blocks: [
        {
          type: 'interviewQa',
          variant: 'sketch',
          items: [
            {
              question: 'What belongs in an API gateway?',
              answer:
                'TLS termination, authentication, routing, rate limiting, and request shaping. Keep business rules out of the gateway or it becomes a new monolith. Internal service-to-service calls may use mTLS and a mesh, while external clients see one public API.',
            },
            {
              question: 'How do circuit breakers, timeouts, and retries interact?',
              answer:
                'Every outbound call needs a **timeout**. Retry only idempotent operations, with backoff and jitter. A **circuit breaker** opens after repeated failures so callers fail fast instead of piling onto a sick dependency. Without timeouts, retries make an outage worse.',
            },
            {
              question: 'How do you debug a request that crossed eight services?',
              answer:
                'Propagate a **correlation / trace ID** on every hop. Use distributed tracing, structured logs, and RED metrics (rate, errors, duration) per service. A service mesh can add this uniformly, but application logs still need the same ID.',
            },
            {
              question: 'How do you version APIs without breaking clients?',
              answer:
                'Prefer additive changes. For breaking changes, version the contract (`/v2` or a media type) and run both until consumers migrate. Consumer-driven contract tests catch accidental breaks. Database schema changes should be expand/contract: add the new column, dual-write or backfill, then remove the old one.',
            },
            {
              question: 'How would you migrate a monolith to microservices?',
              answer:
                'Use the **strangler fig**: put a facade in front, extract one bounded context at a time, and keep the monolith serving the rest. Extract read-heavy or independently scaled edges first. Do not start with a big-bang rewrite. Measure whether the extracted service can deploy without coordinating five other teams.',
            },
          ],
        },
      ],
    },
  ],
};

export default content;
