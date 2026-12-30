import { DesignContent } from '../../../shared/models';
import { KAFKA_INTERVIEW_META } from './kafka-interview.meta';

const content: DesignContent = {
  meta: KAFKA_INTERVIEW_META,
  sections: [
    {
      id: 'overview',
      title: 'Overview',
      blocks: [
        {
          type: 'markdown',
          value:
            'A practical Kafka interview guide, from core concepts to production failures, now paired with an expanded set of topic-by-topic questions. Each answer explains the guarantee Kafka gives you, where that guarantee stops applying, and the trade-off you take on in practice.',
        },
        {
          type: 'callout',
          variant: 'info',
          title: 'Interview anchor',
          body: 'Kafka only guarantees ordering **within a single partition** — never across a whole topic. In practice, "reliable" usually means **at-least-once delivery** (a message might arrive twice) **plus idempotent processing** (processing it twice has the same effect as once).',
        },
      ],
    },
    {
      id: 'interview-questions',
      title: 'Interview Questions and Answers',
      blocks: [
        {
          type: 'interviewQa',
          variant: 'sketch',
          items: [
            {
              question: 'Producer vs Consumer?',
              answer:
                'A **producer** sends (publishes) records to a topic. It decides which partition each record goes to, using a key, round-robin, or a custom rule.\n\nA **consumer** reads records, processes them, and keeps track of which ones it has already read using offsets (a position marker per partition). Consumers can share the same `group.id`; when they do, Kafka splits up the partitions between them so each partition is only read by one consumer in that group at a time.',
            },
            {
              question: 'What is a Kafka partition?',
              answer:
                'A partition is an ordered, append-only log — you can only add new records to the end, never edit old ones. It is the basic unit Kafka uses to spread work in parallel. Each record gets an increasing number called an offset.\n\nOrdering only holds **inside one partition**, not across an entire topic. Replication (copying data to other brokers for safety) and consumer assignment also happen at the partition level, not the topic level.',
            },
            {
              question: 'At-most-once vs at-least-once vs exactly-once?',
              answer:
                "**At-most-once** means a message might get lost, but it will never be processed twice.\n\n**At-least-once** means a message is never lost, but it might be processed more than once (a duplicate).\n\n**Exactly-once** (Kafka calls this EOS) uses idempotent producers and transactions, but this guarantee only covers operations happening **inside Kafka**. If your consumer also writes to a database or calls an external API, you still have to make those steps idempotent yourself — Kafka can't do that part for you.",
            },
            {
              question: 'What is a Dead Letter Queue (DLQ/DLT)?',
              answer:
                'A DLT is a separate topic where you send records that still fail even after a limited number of retries. Store the original payload, the source topic/partition/offset, a unique event ID, and details about the error alongside it. That way, an operator can later inspect why it failed and safely replay it.',
            },
            {
              question: 'How do you increase Kafka throughput?',
              answer:
                "A few levers work together:\n\n- Increase the number of partitions actually being used in parallel.\n- Batch and compress what producers send instead of sending one record at a time.\n- Send asynchronously, without waiting on each write.\n- Scale up consumers, but only up to the number of partitions — beyond that, extra consumers sit idle.\n- Keep slow or blocking work out of the consumer's poll loop.\n\nBefore tuning any of this, measure first: check for hot keys, broker disk/network limits, consumer lag, and downstream latency, so you fix the actual bottleneck.",
            },
            {
              question: 'What happens when a broker goes down?',
              answer:
                'For every partition that broker was leading, Kafka elects a new leader from the in-sync replicas (followers that were fully caught up). Partitions where the broker was only a follower become temporarily unavailable until it comes back.\n\nIf a producer uses `acks=all` (wait for all in-sync replicas to confirm), writes can start failing if too many replicas fall out of sync, dropping below `min.insync.replicas`. Clients notice the change, refresh their view of the cluster, and reconnect to the new leader automatically.',
            },
            {
              question: 'How do you retry failed messages?',
              answer:
                "Only retry failures that look temporary — a brief network blip, not a bad message. Use backoff that increases with each retry, with some randomness added (jitter) so retries don't all pile up at once.\n\nFor longer delays, route the message to a separate retry topic instead of blocking the main consumer. Once retries run out, or the error clearly isn't retryable, send the record to a dead letter topic.\n\nBecause retries can cause the same message to run twice, every handler must be idempotent — running it twice should have the same effect as running it once.",
            },
            {
              question: 'How do you scale Kafka consumers?',
              answer:
                "Add more consumers to the same consumer group, and Kafka automatically rebalances (redistributes) partitions across them.\n\nThere's a limit though: you can't usefully have more active consumers than partitions, since each partition is only read by one consumer in a group at a time. If you need more parallelism, add more partitions — but be aware this can affect ordering (records sharing a key must still land on the same partition) and rebalances take some time to settle.",
            },
            {
              question: 'Explain Event-Driven Architecture.',
              answer:
                "Services publish facts about things that happened — for example, a `PaymentCaptured` event — and other services react to them independently, without a direct call between them.\n\nBenefits: services stay loosely coupled, work can be buffered during spikes, one event can be delivered to many consumers (fan-out), and you can replay past events if needed.\n\nTrade-offs: data isn't instantly consistent everywhere (this is called eventual consistency), and you now have to manage schema changes over time, duplicate processing, ordering, and monitoring across services.",
            },
            {
              question: 'When do you choose synchronous calls over asynchronous messaging?',
              answer:
                'Use a synchronous call (direct request, wait for response) when the caller needs an answer immediately, or needs to validate something before moving on.\n\nUse asynchronous messaging when the work can happen later, needs to fan out to multiple consumers, benefits from buffering, or needs automatic retries.\n\nA common middle ground: write to the database (often alongside an "outbox" record) synchronously, and let everything downstream happen asynchronously.',
            },
            {
              question: 'How would you design a high-throughput Kafka architecture?',
              answer:
                'Start with one topic per domain event. Choose a partition key based on the smallest scope you actually need ordering for (for example, per customer, not globally) — a narrower key spreads load better.\n\nUse schemas that stay compatible as they evolve, make producers idempotent and send in batches, and give each independent workload its own consumer group.\n\nAdd auto-scaling driven by consumer lag, set replication factor to 3 for durability, add dead letter topics for failures, use the outbox pattern or CDC (Change Data Capture) for reliable publishing, and add tracing/metrics/logging across the whole flow.',
            },
            {
              question:
                'A consumer crashes after processing but before committing its offset. What happens?',
              answer:
                "Kafka will redeliver that record, because it never recorded the offset as committed. This is expected behavior with at-least-once delivery — it's not a bug.\n\nTo handle it safely, give each event a stable, unique ID, and save that ID together with the business update in one atomic step. When the duplicate arrives, your code recognizes the ID and does nothing the second time.",
            },
            {
              question: 'How do you stop one Kafka event being processed twice?',
              answer:
                'Store the event\'s unique ID (`eventId`) in a "processed events" table with a uniqueness constraint, inside the same database transaction as the business change. If the same event shows up again, inserting its ID will fail with a conflict — that tells you it was already handled, so you skip it.\n\nIf the event also triggers a call to an external API, pass that same ID along as an idempotency key so the external system can also detect duplicates.',
            },
            {
              question:
                'The DB transaction succeeds but Kafka publishing fails. How do you maintain consistency?',
              answer:
                'Use the **transactional outbox** pattern: in one database transaction, save both the business row and a record of the event to publish (in an "outbox" table). A separate process then reads the outbox, publishes to Kafka, and marks the row as sent.\n\nTools like Debezium can do this relay automatically using CDC (Change Data Capture), which reads database change logs instead of a custom publisher. Either way, consumers should still deduplicate, since the relay might occasionally publish the same event more than once.',
            },
            {
              question: 'A consumer is running but lag keeps increasing. What do you check?',
              answer:
                "First compare how fast records are being produced versus consumed — that tells you if it's a real backlog or a temporary spike.\n\nThen dig into: how long the handler takes at the p99 (99th percentile, i.e. near-worst-case latency), whether it's waiting on a slow downstream database or API, whether you have enough consumers for your partition count, whether one partition is getting more traffic than others, garbage collection pauses, frequent rebalances, the `max.poll.interval.ms` setting, whether a single bad message (\"poison message\") is stuck retrying forever, and whether the broker's disk or network is under pressure.",
            },
            {
              question:
                'A Kafka consumer group keeps rebalancing every few minutes. What could trigger it?',
              answer:
                'A rebalance occurs when group membership or subscribed partition metadata changes. Common triggers are a consumer exceeding `max.poll.interval.ms` because record processing, retries, blocking I/O, or GC pauses keep it from calling `poll`; missed heartbeats/session timeout from CPU starvation, network pauses, or broker issues; pod restarts/autoscaling/rolling deployments; consumers joining/leaving; topic partition-count changes; unstable `group.instance.id`; and application code repeatedly subscribing/unsubscribing.\n\nCorrelate consumer coordinator logs/rebalance reason with pod events, GC, processing p99, heartbeat/request latency, and deployment/HPA timestamps. Keep the poll loop responsive: reduce `max.poll.records`, offload processing with bounded ordering-aware workers, pause/resume partitions, add downstream timeouts, and set `max.poll.interval.ms` above worst legitimate batch time rather than masking hangs. Use cooperative-sticky assignment and static membership to reduce disruption, graceful `wakeup/close` on shutdown, and avoid autoscaling oscillation. Rebalances are normal on membership changes; frequent unexplained ones indicate liveness or lifecycle instability.',
            },
            {
              question: 'One partition is overloaded while others are idle. Why?',
              answer:
                "This usually means the partition key isn't spread evenly. Common causes: one tenant or entity sends far more traffic than others, records are missing a key (null keys often fall back to one partition), or a custom partitioner has a bug.\n\nFix it by choosing a key with more variety (higher cardinality), or by splitting up the busiest entities — while still keeping together only the records that genuinely need to stay in order with each other.",
            },
            {
              question: 'How do you safely reprocess records from a DLT?',
              answer:
                "Before replaying anything: find and fix the root cause, and confirm your handlers are idempotent so replays can't cause harm. Keep the original event IDs so duplicates can still be detected.\n\nThen replay selectively and at a controlled, slow rate, tracking the outcome of each record. Never wire a dead letter topic to automatically feed back into the main topic — that can turn into a retry storm that never stops.",
            },
            {
              question: 'How do you guarantee ordering and exactly-once processing?',
              answer:
                'Send related records to the same partition using a consistent key, and process that partition\'s records one at a time, in order.\n\nKafka transactions can give you exactly-once behavior for the "read, transform, write" steps that happen entirely inside Kafka. But once you also write to a database or call external services, you still need idempotent writes, or an outbox/inbox pattern, to avoid duplicate effects outside Kafka.',
            },
            {
              question:
                'How do you achieve exactly-once business processing over at-least-once delivery?',
              answer:
                'Give each event, or business action, a unique key. When processing it, check for and record that key in the same atomic step as your state update — this catches duplicates. Use that same key when triggering any external side effects, and publish follow-up events through an outbox.\n\nThe result: duplicate messages can still arrive, but they can never change your business state more than once.',
            },
          ],
        },
      ],
    },
    {
      id: 'additional-interview-questions',
      title: 'Additional Interview Questions',
      blocks: [
        {
          type: 'interviewQa',
          variant: 'sketch',
          title: 'Foundations',
          items: [
            {
              question: 'What is Apache Kafka, and when would you use it?',
              answer:
                'Kafka is a distributed event-streaming platform that stores ordered sequences of records and lets applications publish and read them. It is useful for event-driven services, data pipelines, activity tracking, and stream processing where replay and independent consumers matter.',
            },
            {
              question: 'What is an event or record in Kafka?',
              answer:
                'A record represents something to be communicated and contains a value, an optional key, a timestamp, and optional headers. Kafka stores serialized bytes; applications decide what those bytes mean and how to interpret them.',
            },
            {
              question: 'What is a topic?',
              answer:
                'A topic is a named category of records, such as orders or payments. Producers write to a topic and consumers subscribe to it; the topic is physically divided into partitions for storage and parallelism.',
            },
            {
              question: 'What is a partition and why does Kafka use them?',
              answer:
                'A partition is an append-only, ordered log within a topic. Multiple partitions distribute storage and work across brokers, but Kafka guarantees record order only within an individual partition. With three partitions, two events for order 42 can be ordered by routing both to the same partition. Offset 200 in another partition tells you nothing about which event occurred first.',
            },
            {
              question: 'What are a broker and a Kafka cluster?',
              answer:
                'A broker is a Kafka server that stores partition replicas and serves client requests. A cluster is a cooperating set of brokers, allowing partition replicas and client traffic to be distributed across machines.',
            },
            {
              question: 'How is Kafka different from a traditional message queue?',
              answer:
                "Traditional queues commonly remove messages after acknowledgment and distribute each message to one worker. Kafka retains records according to topic policy, allowing multiple independent consumer groups to read and replay the same data; exact behavior depends on the queue being compared. For example, billing and analytics use separate groups to see every order. Adding a second billing instance to the billing group splits that group's work instead of charging each order twice by design.",
            },
            {
              question: 'What is the role of a record key?',
              answer:
                'A key often identifies an entity such as a customer or order. With the default key-based partitioning behavior, records with the same serialized key normally land in the same partition, supporting per-key ordering while the partitioning scheme remains stable.',
            },
          ],
        },
        {
          type: 'interviewQa',
          variant: 'sketch',
          title: 'Storage & replication',
          items: [
            {
              question: 'What is an offset?',
              answer:
                'An offset is a position assigned to a record within one partition; it is not a global topic-wide sequence number. Consumers use offsets to track where to resume, although not every numerical offset must correspond to a currently readable record. If compaction removes offset 41, reading from 41 can return the next retained record at 42. Kafka does not renumber later records, so offsets are not reliable row counts.',
            },
            {
              question: 'What is a partition leader?',
              answer:
                "Each partition has one leader replica at a time. Producers always write to the leader, and consumers read from it by default. Followers replicate by fetching from the leader, and if the leader's broker fails the controller promotes an in-sync follower. Since Kafka 2.4 a consumer can optionally fetch from the closest in-sync follower (by setting `client.rack` on a cluster with a rack-aware replica selector), which reduces cross-zone traffic. Leadership is spread across brokers to balance load, and a preferred-leader election restores that balance after a broker returns.",
            },
            {
              question: 'What is the replication factor?',
              answer:
                'The replication factor is the number of copies of each partition, including its leader. A factor of three provides three replicas, but resilience still depends on their placement, in-sync status, and acknowledgment settings. With six partitions and replication factor three, the cluster holds 18 partition copies: six leaders and twelve followers. Budget roughly three times the retained log bytes before indexes and free space.',
            },
            {
              question: 'What does in-sync replica (ISR) mean?',
              answer:
                "The in-sync replica set is the leader plus every follower that has caught up with the leader's log within `replica.lag.time.max.ms` (30 seconds by default). A follower that stops fetching or falls behind for longer is removed from the ISR and re-added once it catches up. The ISR matters twice: with `acks=all`, a write is acknowledged only when every current ISR member has it, and on leader failure only an ISR member can be elected (unless unclean leader election is enabled), so no acknowledged record is lost. A shrinking ISR is therefore an early warning of reduced fault tolerance.",
            },
            {
              question: 'How do acks=all and min.insync.replicas work together?',
              answer:
                'With acks=all, the producer waits for the current ISR to acknowledge a write. min.insync.replicas sets the minimum ISR size required for such a write to succeed; if the ISR is too small, the write fails instead of silently accepting reduced durability. For example, with replication factor 3 and minimum ISR 2, all three must acknowledge while all three are in sync. After one drops out, two can still succeed; with only one left, these writes are rejected.',
            },
            {
              question: 'What happens when a partition leader fails?',
              answer:
                'The controller selects an eligible in-sync replica as the new leader and clients refresh their metadata and reconnect. There can be a short availability interruption; enabling unclean leader election may improve availability but risks losing acknowledged records.',
            },
            {
              question: 'What are retention and log segments?',
              answer:
                'A partition is stored as a sequence of segment files, and only the last (active) segment is written to. Retention deletes whole closed segments once they are older than `retention.ms` (7 days by default) or once the partition exceeds `retention.bytes` (unlimited by default). It never deletes the active segment or individual records, so data can outlive the configured time until its segment rolls (at 1 GB or 7 days by default). Retention is independent of consumption: a record is not removed because it was read, and a consumer that stays offline longer than the retention period finds its committed offset pointing at deleted data and falls back to `auto.offset.reset`.',
            },
            {
              question: 'What is log compaction?',
              answer:
                'Compaction eventually retains at least the latest known value for each key within a partition, making it useful for rebuilding current state. It is asynchronous, so older versions may temporarily remain and consumers must not assume a single record per key. For a key with values A, B and C, a caught-up consumer might have observed all three while a rebuilding consumer sees only C. A compacted topic is therefore a poor sole source for a complete change audit.',
            },
            {
              question: 'What is a tombstone record?',
              answer:
                'In a compacted topic, a record with a key and a null value acts as a deletion marker for that key. The marker is retained for a configured period before cleanup, so consumers rebuilding state need to keep up with the deletion-retention window. A consumer resuming an old local snapshot after the marker has been removed may keep a deleted key forever. Rebuild from an empty store if you cannot guarantee the snapshot covered those deletes.',
            },
            {
              question: 'What are the log end offset and the high watermark?',
              answer:
                "The log end offset (LEO) is the offset of the next record to be written to a replica's log. The high watermark is the highest offset that has been replicated to every in-sync replica; everything below it is committed. Consumers can read only up to the high watermark, never records that exist solely on the leader, so a consumer never sees a record that could vanish if the leader failed before followers copied it. After a leader change, replicas truncate any records beyond what the new leader has (using leader epochs) to stay consistent. With transactions, `read_committed` consumers are limited further, to the last stable offset below any still-open transaction.",
            },
            {
              question: 'Why is Kafka fast?',
              answer:
                "Several design choices compound. Writes are sequential appends to a log, which disks and SSDs handle far better than random I/O. Kafka relies on the operating system's page cache instead of an in-process cache, so recent data is served from memory. Brokers send log data to consumers with zero-copy transfer (`sendfile`) when TLS is not in use, skipping copies through application memory. Producers batch and compress records, and the broker stores and forwards those batches without re-encoding them. Partitions let producers, brokers, and consumers work in parallel. Finally, the broker does little per-message bookkeeping: a consumer group tracks its position with one offset per partition.",
            },
          ],
        },
        {
          type: 'interviewQa',
          variant: 'sketch',
          title: 'Producers',
          items: [
            {
              question: 'What does a Kafka producer do?',
              answer:
                'A producer serializes records, chooses a partition, batches data, and sends requests to the appropriate broker. Sending is normally asynchronous: applications should inspect callbacks or futures to detect delivery failures.',
            },
            {
              question: 'How is a partition selected for a record?',
              answer:
                'In order: an explicitly set partition wins. Otherwise, if the record has a key, the default partitioner hashes the serialized key (murmur2) modulo the number of partitions, so equal keys go to the same partition. If there is no key, the producer uses sticky partitioning — it fills a batch for one partition and then switches to another — which spreads load while keeping batches large (older clients used round-robin). A custom `Partitioner` can replace this logic. Two consequences follow: records without keys have no ordering relationship, and changing the partition count changes where keyed records land.',
            },
            {
              question: 'What do acks=0, acks=1, and acks=all mean?',
              answer:
                '`acks=0`: the producer does not wait for any acknowledgment — fastest, but records can be lost silently. `acks=1`: the leader acknowledges after writing to its own log, so a record is lost if the leader fails before followers copy it. `acks=all` (or `-1`): the leader acknowledges only after all in-sync replicas have the record, which together with `min.insync.replicas` of at least 2 protects against a single broker failure. Since Kafka 3.0 the producer defaults to `acks=all` with idempotence enabled. Stronger settings cost some latency, and with too few in-sync replicas the producer receives errors instead of silently weaker durability.',
            },
            {
              question: 'Why do producers batch and compress records?',
              answer:
                'Batching combines records into fewer requests, reducing network and protocol overhead; compression can reduce network and disk usage. Larger batches or additional compression can increase latency or CPU cost, so measure against workload requirements. batch.size limits the target batch size per partition, while linger.ms lets a partially filled batch wait for more records. A busy partition can fill its batch and send before that wait expires.',
            },
            {
              question: 'What is an idempotent producer?',
              answer:
                'With `enable.idempotence=true` (the default since Kafka 3.0), the broker assigns the producer an ID and the producer numbers each batch per partition. If a retry resends a batch that the broker has already appended — for example because the acknowledgment was lost — the broker recognizes the sequence number and discards the duplicate; it also keeps retried batches in order. Idempotence requires `acks=all` and at most five in-flight requests per connection. The guarantee is scoped to one producer session and one partition: it does not deduplicate two separate `send()` calls for the same business event, does not survive a producer restart without a `transactional.id`, and says nothing about side effects outside Kafka.',
            },
            {
              question: 'How can retries affect message ordering?',
              answer:
                'With several requests in flight, batch 1 can fail while batch 2 succeeds; when batch 1 is retried it lands after batch 2, reordering records within the partition. Historically the fix was `max.in.flight.requests.per.connection=1`, at a throughput cost. With idempotence enabled, the broker uses sequence numbers to reject out-of-order batches, so ordering is preserved with up to five in-flight requests. Retries are bounded by `delivery.timeout.ms` (two minutes by default) rather than by a small retry count.',
            },
            {
              question: 'What happens to key ordering when partitions are added?',
              answer:
                'Adding partitions can change the key-to-partition mapping under common hash partitioning. New records for a key may then land in a different partition from older records, so ordering across that change requires a migration or a stable custom mapping.',
            },
          ],
        },
        {
          type: 'interviewQa',
          variant: 'sketch',
          title: 'Consumers',
          items: [
            {
              question: 'What is a consumer group?',
              answer:
                'A consumer group is a set of consumers cooperating to process a subscription. Within a group, each assigned partition is owned by at most one consumer at a time; different groups can consume the same topic independently.',
            },
            {
              question: 'Can a consumer group have more consumers than partitions?',
              answer:
                'Yes, but for a given group subscription a consumer cannot share ownership of one partition with another group member. If there are more consumers than assigned partitions, some consumers remain idle until assignments change.',
            },
            {
              question: 'What is an offset commit?',
              answer:
                "A commit records the next offset a consumer group intends to read for a partition, usually in Kafka's internal offsets topic. It is a progress checkpoint, not proof that an external database write or side effect was completed. After completing offset 42, commit 43. If parallel workers finished 42 but 41 is still outstanding, committing 43 would skip 41 on recovery; advance only past a contiguous completed prefix.",
            },
            {
              question: 'What is the difference between auto-commit and manual commit?',
              answer:
                "Auto-commit periodically commits offsets managed by the client, which is convenient but requires careful processing boundaries. Manual commit lets an application choose when progress is recorded, for example after successful processing, but the application must handle failures and rebalances correctly. For a poll returning 100 records, committing the poll's final position after handling only ten risks skipping ninety on restart. Track progress separately per partition when processing partial batches.",
            },
            {
              question: 'What causes a consumer group rebalance?',
              answer:
                "A rebalance changes partition assignments when membership or the subscribed topic's partition set changes, among other triggers. Depending on the assignment protocol, partitions may be revoked eagerly or moved incrementally; processing must handle revoked assignments safely. During partition revocation, stop dispatching work for the affected partitions and checkpoint completed work while ownership permits. Cooperative assignment can move only the partitions that need a new owner.",
            },
            {
              question: 'What is consumer lag?',
              answer:
                "Consumer lag is commonly the difference between a partition's latest relevant offset and the group's committed or current offset. It indicates backlog but is not directly a time measurement, and its interpretation depends on which offsets the monitoring tool compares. For example, 10,000 offsets of backlog with 1,200 records/s consumed and 1,000/s arriving takes about 50 seconds to drain if each offset represents one record and rates stay constant.",
            },
            {
              question: 'What does auto.offset.reset control?',
              answer:
                'It decides where a consumer group starts when it has no usable committed offset for a partition: `latest` (the default) starts at the end and sees only new records, `earliest` starts from the oldest retained record, and `none` raises an error. It applies to a brand-new group, to a committed offset that points at data already deleted by retention, and to a group whose committed offsets have expired (`offsets.retention.minutes`, 7 days by default once the group is empty). It does not apply on an ordinary restart, when the group resumes from its committed offset. Leaving `latest` on a new consumer of business events silently skips everything produced before it first connected.',
            },
            {
              question: 'Why must a consumer keep calling poll?',
              answer:
                'A consumer proves liveness in two ways. A background thread sends heartbeats; if none arrive within `session.timeout.ms`, the process is considered dead. Separately, the application must call `poll()` again within `max.poll.interval.ms` (5 minutes by default); if processing a batch takes longer, the consumer is assumed stuck, is removed from the group, and its partitions are reassigned — after which its late offset commit fails and another consumer reprocesses the records. With the default `max.poll.records` of 500 and 200 ms per record, a batch takes about 100 seconds, which leaves limited margin for slow calls and retries. Reduce the batch size, or speed up or offload processing (pausing the partition while work is outstanding), rather than simply raising the interval.',
            },
            {
              question:
                'Why do Kafka consumers pull records instead of having the broker push them?',
              answer:
                'With pull, each consumer fetches at the rate it can handle, so a slow consumer falls behind (its lag grows) rather than being overwhelmed — backpressure is built in. Pull also allows efficient batching (a fetch returns as much as is available, up to a size limit), lets a consumer rewind or replay by choosing its offset, and keeps the broker simple because it does not track per-consumer delivery state. The weakness of naive pull is busy-polling an empty topic. Kafka avoids that with long polling: a fetch waits up to `fetch.max.wait.ms` for at least `fetch.min.bytes` of data.',
            },
            {
              question: 'How do you replay or reprocess records?',
              answer:
                "Because records stay in the log until retention removes them, reprocessing is a matter of moving the consumer's position. Options: start a new consumer group with `auto.offset.reset=earliest`; reset a stopped group's offsets with `kafka-consumer-groups --reset-offsets` to the earliest offset, a specific offset, or a timestamp; or call `seek()` / `offsetsForTimes()` in code. Before replaying, make sure processing is idempotent or writes to a fresh destination, because every side effect will happen again, and remember that only data still within retention (or the latest value per key in a compacted topic) is available. Prefer replaying into a new, versioned output and switching readers over, rather than mutating live results in place.",
            },
          ],
        },
        {
          type: 'interviewQa',
          variant: 'sketch',
          title: 'Delivery & ordering',
          items: [
            {
              question: 'What is at-most-once delivery?',
              answer:
                'At-most-once means a record is processed zero or one time: loss is possible, but duplicate processing is avoided. Committing progress before processing is one way to create this trade-off, since a crash afterward can skip work.',
            },
            {
              question: 'What is at-least-once delivery?',
              answer:
                'At-least-once favors avoiding loss but permits duplicate processing after a failure. For example, processing before committing can replay a record if the application crashes after the side effect but before the commit.',
            },
            {
              question: 'What does exactly-once processing mean in Kafka?',
              answer:
                'Kafka transactions can atomically write output records and consumed offsets for a Kafka-to-Kafka workflow, so committed results are visible once to appropriately configured consumers. This guarantee does not automatically cover external databases, HTTP calls, or non-transactional consumers. If a worker crashes before commit, its output transaction is aborted during recovery and the input can be reprocessed. The computation can run twice even though read_committed consumers see only one committed result.',
            },
            {
              question: 'How do Kafka transactions work at a high level?',
              answer:
                "A transactional producer groups writes across partitions and optionally consumer offsets into a transaction, then commits or aborts it. Consumers use read_committed to exclude aborted transactional records. A replacement producer reuses the same logical worker's transactional.id so Kafka can reject further writes from the old instance. Two workers that should operate independently need distinct transactional IDs.",
            },
            {
              question: 'What ordering guarantees does Kafka provide?',
              answer:
                'Consumers see the order in which records were appended to an individual partition. There is no built-in total ordering across partitions, and application-side parallel processing can introduce additional reordering.',
            },
            {
              question: "How do you make a consumer's external side effects safe to retry?",
              answer:
                'Design the destination operation to be idempotent, for example by enforcing a unique event ID and recording processed events in the same database transaction as the business update. Coordinate offset commits with processing, but do not assume an offset commit makes the external write atomic.',
            },
            {
              question: 'What is the transactional outbox pattern?',
              answer:
                'An application writes its business change and an outgoing event to an outbox table in one database transaction. A separate relay or change-data-capture connector publishes the event to Kafka; downstream consumers should still tolerate duplicate publication. After a relay publishes an outbox row, it might crash before marking it sent. Keep the original event ID on retry so the destination can distinguish redelivery from a second legitimate update.',
            },
          ],
        },
        {
          type: 'interviewQa',
          variant: 'sketch',
          title: 'Ecosystem',
          items: [
            {
              question: 'What is Kafka Connect?',
              answer:
                'Kafka Connect is a framework for running reusable connectors that move data between Kafka and external systems. It manages connector and task execution, configuration, and distributed worker coordination; individual connectors determine supported guarantees.',
            },
            {
              question: 'What is the difference between source and sink connectors?',
              answer:
                'A source connector reads from an external system and writes records to Kafka. A sink connector reads Kafka topics and writes to an external system; throughput and delivery guarantees depend on the connector and destination.',
            },
            {
              question: 'What is Kafka Streams?',
              answer:
                'Kafka Streams is a client library for building applications that transform and process Kafka data. It supports stateful operations, joins, and event-time windows while storing fault-tolerant application state with Kafka-backed changelogs. For a five-minute count per merchant, a task updates a local state store instead of querying a database for every event. When that task moves, the new instance restores its store from the changelog before catching up.',
            },
            {
              question: 'What is the difference between a KStream and a KTable?',
              answer:
                'A KStream models a sequence of individual events, where multiple records for a key are separate facts. A KTable models the latest value per key as updates to a table, making it useful for current-state joins and aggregations. Two events for cart A with totals 10 and 15 represent two observations in a stream but a current value of 15 in a table. Summing both events would overstate the current cart value.',
            },
            {
              question: 'Why use a schema registry?',
              answer:
                'A schema registry is a separate service that stores and manages schemas for serialized events, commonly with Avro, Protobuf, or JSON Schema. Compatibility rules help producers and consumers evolve independently, but the registry itself is not a Kafka broker feature.',
            },
            {
              question: 'What is schema evolution and compatibility?',
              answer:
                "Schema evolution changes a record's structure over time. Compatibility policies define which readers can handle which writer versions; for example, adding a field with a suitable default may be backward-compatible depending on the format and rules. Backward compatibility means a new reader can consume old data. Forward compatibility means an old reader can consume new data. The distinction determines whether consumers or producers can safely be upgraded first.",
            },
            {
              question: 'What is the difference between event time and processing time?',
              answer:
                "Event time is when something actually happened, carried in the record's timestamp; processing time is when the application handles it. They diverge whenever records are delayed, replayed, or arrive out of order. Windowed aggregations based on event time give the same answer on replay and attribute a late record to the window it belongs to; processing-time windows are simpler but change with load and restarts. Kafka Streams windows use event time and accept out-of-order records until the window's grace period ends, after which late records are dropped. Results can be emitted as they update or, with suppression, once when the window closes. Choosing the grace period is a trade-off between completeness and how long results stay provisional.",
            },
          ],
        },
        {
          type: 'interviewQa',
          variant: 'sketch',
          title: 'Operations & security',
          items: [
            {
              question: 'What is KRaft?',
              answer:
                "KRaft is Kafka's built-in consensus mode for cluster metadata: a quorum of controller nodes runs a Raft protocol and stores metadata (topics, partitions, leaders, configuration) in an internal replicated log, replacing ZooKeeper. It became production-ready in Kafka 3.3, and ZooKeeper mode was removed in Kafka 4.0. The benefits are one system to operate instead of two, faster controller failover, and support for many more partitions. The controller quorum and partition replication are separate concerns: with three controllers, two must be available to elect a leader and change metadata; if only one remains, existing partition leaders keep serving traffic, but leader elections and topic changes stall.",
            },
            {
              question: 'How do you choose a partition count?',
              answer:
                'Estimate required throughput and consumer parallelism, then account for broker capacity and expected growth. More partitions increase concurrency but also increase metadata, file handles, recovery work, and operational overhead; changing the count later can affect key mapping. If one partition sustains 8 MB/s of writes and a consumer handles 5 MB/s, a 40 MB/s stream needs at least five partitions for writes and eight for that consumer group, assuming balanced keys and one worker per partition.',
            },
            {
              question: 'What is a hot partition and how can it be addressed?',
              answer:
                'A hot partition receives disproportionately more traffic, often because a few keys dominate. Inspect per-key and per-partition metrics, then consider key redesign, controlled key salting, or workload isolation; salting can sacrifice straightforward per-key ordering.',
            },
            {
              question: 'How do you investigate growing consumer lag?',
              answer:
                'Compare production and consumption rates, then inspect slow processing, downstream dependencies, partition skew, rebalance frequency, and consumer errors. Scaling consumers helps only when spare partitions exist and the bottleneck is actually consumer capacity. If just one partition falls behind, compare its key distribution and handler latency with its peers. If all partitions lag after a release, inspect processing time and downstream saturation before repartitioning.',
            },
            {
              question: 'How is Kafka traffic encrypted and clients authenticated?',
              answer:
                'TLS can encrypt network connections and optionally authenticate clients with certificates. SASL provides additional authentication mechanisms; authentication verifies identity, while authorization is a separate decision about what that identity may do.',
            },
            {
              question: 'What are Kafka ACLs?',
              answer:
                'Access control lists grant or deny principals operations on resources such as topics, consumer groups, and the cluster, depending on the configured authorizer. Apply least privilege and review both read and write permissions for the appropriate resources.',
            },
            {
              question: 'What is a dead-letter topic?',
              answer:
                'A dead-letter topic stores records that could not be processed, along with diagnostic context, for later investigation or replay. It is an application or connector pattern, not an automatic guarantee; decide how failures affect ordering, retries, and offset commits. Include the source topic, partition, offset and failure reason. Moving a failed payment event aside lets later events overtake it, so decide whether to pause that key instead.',
            },
            {
              question: 'What is MirrorMaker 2 used for?',
              answer:
                'MirrorMaker 2 replicates topics between Kafka clusters, commonly for disaster recovery, migration, or regional data distribution. Replication is asynchronous, so failover planning must account for replication lag, offset translation, and potential data loss.',
            },
            {
              question: 'How would you troubleshoot under-replicated partitions?',
              answer:
                'Check broker availability, network and disk saturation, follower fetch performance, and replica lag. Under-replication reduces fault tolerance and can prevent acks=all writes when the ISR falls below the required minimum.',
            },
            {
              question: 'What is rack awareness?',
              answer:
                "Setting `broker.rack` on each broker (for example to its availability zone) makes Kafka spread a partition's replicas across racks when topics are created or reassigned, so that losing one zone does not remove every copy. With replication factor 3 and `min.insync.replicas=2` across three zones, the cluster tolerates a zone outage without losing acknowledged data or write availability. Consumers can set `client.rack` to fetch from a replica in their own zone, cutting cross-zone network cost. Rack awareness affects placement only; it does not move existing partitions by itself.",
            },
            {
              question: 'What is tiered storage?',
              answer:
                'Tiered storage lets a broker move closed log segments to cheaper remote storage, such as an object store, while keeping only recent data on local disk. Consumers read old data transparently: the broker fetches it from the remote tier. This decouples retention from broker disk size, so long retention no longer needs large disks, and it speeds up adding or replacing brokers because less local data has to be copied. Reads from the remote tier are slower than local reads, and compacted topics are not supported. The feature is production-ready from Kafka 3.9.',
            },
          ],
        },
      ],
    },
  ],
};

export default content;
