import { DesignContent } from '../../../shared/models';
import { ELASTICSEARCH_INTERVIEW_META } from './elasticsearch-interview.meta';

const content: DesignContent = {
  meta: ELASTICSEARCH_INTERVIEW_META,
  sections: [
    {
      id: 'overview',
      title: 'Overview',
      blocks: [
        {
          type: 'markdown',
          value:
            'Elasticsearch is a distributed search engine built on Lucene. Interviews focus on how documents become searchable, how shards and replicas scale reads and writes, and how mappings, analyzers, and refresh intervals trade freshness for throughput.',
        },
        {
          type: 'table',
          headers: ['Concept', 'Role'],
          rows: [
            ['Index', 'Logical collection of documents, like a database table with a mapping'],
            ['Shard', 'A Lucene index; the unit of parallelism and data placement'],
            ['Replica', 'Copy of a primary shard for read scale and failover'],
            ['Analyzer', 'Tokenizer + filters that turn text into terms'],
            ['Inverted index', 'Term → document IDs, the structure that makes search fast'],
          ],
          caption: 'Core building blocks.',
        },
      ],
    },
    {
      id: 'indexing-and-search',
      title: 'Indexing and Search',
      blocks: [
        {
          type: 'interviewQa',
          variant: 'sketch',
          items: [
            {
              question: 'What is an inverted index?',
              answer:
                'Instead of scanning every document, Lucene stores each **term** and the list of documents (and positions) where it appears. A query for `redis cache` looks up those posting lists and intersects them. Analyzers decide the terms: lowercasing, stemming, stop words, and language-specific tokenization.',
            },
            {
              question: 'Query context vs filter context?',
              answer:
                "A **query** clause contributes to the relevance score. A **filter** clause is yes/no and is cacheable. Put structured constraints (`status: published`, date ranges, tenant IDs) in filters. Reserve scoring queries for the user's search text.",
            },
            {
              question: 'Why can a search miss a document that was just indexed?',
              answer:
                'Writes land in an in-memory buffer and a translog. They become searchable only after a **refresh**, by default every second. That near-real-time gap is why Elasticsearch is not a primary transactional store. `refresh=wait_for` or an explicit refresh makes a document searchable sooner at a throughput cost.',
            },
            {
              question: 'text vs keyword mappings?',
              answer:
                '`text` is analyzed for full-text search. `keyword` is stored as a single exact value for filters, aggregations, and sorting. A common pattern is a `text` field with a `.keyword` subfield. Mapping explosions from dynamic fields can exhaust cluster state; define mappings explicitly for production indexes.',
            },
            {
              question: 'How does BM25 ranking work at interview depth?',
              answer:
                '**BM25** scores a document higher when query terms are frequent in that document (with saturation), rare across the corpus, and the document is not extremely long. Tuning `k1` and `b` changes term-frequency saturation and length normalization. For product search you usually combine BM25 with filters, function scores, and business ranking.',
            },
          ],
        },
      ],
    },
    {
      id: 'cluster-ops',
      title: 'Cluster Design and Operations',
      blocks: [
        {
          type: 'interviewQa',
          variant: 'sketch',
          items: [
            {
              question: 'How do you choose shard count?',
              answer:
                'Each shard has overhead: heap, file handles, and cluster state. Too many tiny shards hurt more than they help. Size shards toward tens of gigabytes, not hundreds of tiny indexes. Plan for growth: you cannot change primary shard count without reindexing. Replicas can be changed live and scale reads.',
            },
            {
              question: 'What do cluster health colors mean?',
              answer:
                '**Green**: all primaries and replicas assigned. **Yellow**: all primaries assigned, some replicas missing — searches work, redundancy does not. **Red**: at least one primary is missing — some data is unavailable. Investigate unassigned shards, disk watermarks, and node drops.',
            },
            {
              question: 'How do you avoid a split brain?',
              answer:
                'Modern Elasticsearch uses a voting configuration of master-eligible nodes. Keep an odd number of dedicated masters (usually 3) and do not make every data node master-eligible in a large cluster. Discovery and quorum prevent two masters from accepting writes.',
            },
            {
              question: 'What is ILM and why use hot-warm-cold?',
              answer:
                'Index Lifecycle Management rolls indexes by age or size: **hot** nodes ingest and serve recent queries, **warm** holds read-only older data, **cold/frozen** stores rarely searched history on cheaper disks. Time-based indexes (`logs-2026.12.30`) make deletion and rollover cheap.',
            },
            {
              question: 'When should Elasticsearch not be the source of truth?',
              answer:
                'Elasticsearch favors search and aggregations over transactions, joins, and strong consistency. Keep the system of record in a database. Index via CDC or an outbox so search can be rebuilt. If the cluster is lost, you must be able to rehydrate from the primary store.',
            },
          ],
        },
      ],
    },
  ],
};

export default content;
