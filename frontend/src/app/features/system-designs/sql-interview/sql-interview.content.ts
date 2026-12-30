import { DesignContent } from '../../../shared/models';
import { SQL_INTERVIEW_META } from './sql-interview.meta';

const content: DesignContent = {
  meta: SQL_INTERVIEW_META,
  sections: [
    {
      id: 'overview',
      title: 'Overview',
      blocks: [
        {
          type: 'markdown',
          value:
            'Production-oriented SQL practice combines advanced PostgreSQL interview patterns with hands-on query questions. The focus is not memorizing queries—it is recognizing ranking, sequence, cumulative-state, gaps-and-islands, and index-access problems.',
        },
        {
          type: 'callout',
          variant: 'tip',
          title: 'How to answer',
          body: 'Explain the data grain first, choose a deterministic window order, state tie/boundary semantics, then validate the execution plan with `EXPLAIN ANALYZE` on production-like data.',
        },
      ],
    },
    {
      id: 'advanced-sql-sketchnotes',
      title: 'Advanced SQL Sketchnotes',
      blocks: [
        {
          type: 'sketchnote',
          title: 'Five SQL Patterns Worth Knowing',
          intro:
            'Window functions express ranking, sequence, and cumulative state without repeated self-joins.',
          items: [
            {
              code: 'SQL-1',
              glyph: '#',
              title: 'N-th highest salary',
              subtitle: 'Rank distinct salary values without gaps',
              points: [
                'DENSE_RANK gives equal salaries the same rank',
                'Ranks continue 1, 2, 3—no gaps after ties',
                'Filter the ranked result by requested N',
              ],
              tip: 'ROW_NUMBER ranks employees; DENSE_RANK ranks salary levels.',
            },
            {
              code: 'SQL-2',
              glyph: '30m',
              title: 'Sessionize events',
              subtitle: 'New session after inactivity',
              points: [
                'LAG reads the previous event per user',
                'Mark a boundary when the gap exceeds 30 minutes',
                'Cumulative SUM turns boundaries into session IDs',
              ],
              tip: 'Add event_id to make equal timestamps deterministic.',
            },
            {
              code: 'SQL-3',
              glyph: '%',
              title: 'YoY + running total',
              subtitle: 'Aggregate once, compare adjacent years',
              points: [
                'CTE computes one row per year',
                'LAG supplies previous-year revenue',
                'SUM OVER computes cumulative revenue',
              ],
              tip: 'NULLIF(previous, 0) prevents divide-by-zero.',
            },
            {
              code: 'SQL-4',
              glyph: '5d',
              title: 'Consecutive login streak',
              subtitle: 'Gaps and Islands',
              points: [
                'Deduplicate to one login per user/day',
                'Subtract ROW_NUMBER days from each date',
                'Consecutive dates share an island key',
              ],
              tip: 'Keep islands whose day count is at least five.',
            },
            {
              code: 'SQL-5',
              glyph: 'Ix',
              title: 'SARGable predicates',
              subtitle: 'Let indexes search—not calculate each row',
              points: [
                'Functions on indexed columns often block normal index seeks',
                'Rewrite as ranges or raw-column comparisons',
                'Use an expression index when rewriting is impossible',
              ],
              tip: 'Confirm with EXPLAIN ANALYZE; a function is a risk, not automatic proof of slowness.',
            },
          ],
        },
      ],
    },
    {
      id: 'nth-highest-salary',
      title: '1. N-th Highest Salary Without Gaps',
      blocks: [
        {
          type: 'code',
          language: 'sql',
          filename: 'nth_highest_salary.sql',
          showLineNumbers: true,
          code: `WITH ranked AS (
  SELECT
    employee_id,
    employee_name,
    salary,
    DENSE_RANK() OVER (ORDER BY salary DESC) AS salary_rank
  FROM employees
  WHERE salary IS NOT NULL
)
SELECT employee_id, employee_name, salary
FROM ranked
WHERE salary_rank = :n;`,
        },
        {
          type: 'callout',
          variant: 'info',
          title: 'Why DENSE_RANK?',
          body: '`DENSE_RANK()` assigns the same rank to salary ties and leaves no gaps. A correlated `COUNT(DISTINCT salary)` can be logically correct, but it expresses repeated comparison and is harder to extend. The window query states the ranking intent directly and commonly needs one ordered window operation.',
        },
      ],
    },
    {
      id: 'sessionization',
      title: '2. User Sessions with a 30-Minute Gap',
      blocks: [
        {
          type: 'code',
          language: 'sql',
          filename: 'sessionize_events.sql',
          showLineNumbers: true,
          code: `WITH ordered AS (
  SELECT
    event_id,
    user_id,
    event_time,
    LAG(event_time) OVER (
      PARTITION BY user_id
      ORDER BY event_time, event_id
    ) AS previous_event_time
  FROM user_events
),
boundaries AS (
  SELECT *,
    CASE
      WHEN previous_event_time IS NULL
        OR event_time > previous_event_time + INTERVAL '30 minutes'
      THEN 1 ELSE 0
    END AS starts_new_session
  FROM ordered
),
sessionized AS (
  SELECT *,
    SUM(starts_new_session) OVER (
      PARTITION BY user_id
      ORDER BY event_time, event_id
      ROWS UNBOUNDED PRECEDING
    ) AS session_number
  FROM boundaries
)
SELECT
  user_id,
  session_number,
  MIN(event_time) AS session_start,
  MAX(event_time) AS session_end,
  COUNT(*) AS event_count
FROM sessionized
GROUP BY user_id, session_number;`,
        },
        {
          type: 'callout',
          variant: 'note',
          title: 'Boundary semantics',
          body: 'This query starts a new session when inactivity is **greater than** 30 minutes. Change `>` to `>=` if exactly 30 minutes should start a new session. Index `(user_id, event_time, event_id)` to support the partition/order access pattern.',
        },
      ],
    },
    {
      id: 'yoy-running-total',
      title: '3. YoY Growth and Running Totals',
      blocks: [
        {
          type: 'code',
          language: 'sql',
          filename: 'yoy_and_running_total.sql',
          showLineNumbers: true,
          code: `WITH annual AS (
  SELECT
    EXTRACT(YEAR FROM order_date)::int AS year,
    SUM(revenue) AS revenue
  FROM orders
  GROUP BY EXTRACT(YEAR FROM order_date)::int
),
compared AS (
  SELECT
    year,
    revenue,
    LAG(revenue) OVER (ORDER BY year) AS previous_year_revenue,
    SUM(revenue) OVER (
      ORDER BY year
      ROWS UNBOUNDED PRECEDING
    ) AS running_revenue
  FROM annual
)
SELECT
  year,
  revenue,
  previous_year_revenue,
  ROUND(
    100.0 * (revenue - previous_year_revenue)
    / NULLIF(previous_year_revenue, 0),
    2
  ) AS yoy_growth_percent,
  running_revenue
FROM compared
ORDER BY year;`,
        },
        {
          type: 'callout',
          variant: 'info',
          title: 'Why this shape?',
          body: 'Aggregate to the reporting grain once, then use `LAG` and windowed `SUM` over that small annual result. This is clearer than multiple self-joins and prevents detail rows from being multiplied accidentally.',
        },
      ],
    },
    {
      id: 'login-streak',
      title: '4. Five-Day Consecutive Login Streak',
      blocks: [
        {
          type: 'code',
          language: 'sql',
          filename: 'five_day_login_streak.sql',
          showLineNumbers: true,
          code: `WITH login_days AS (
  SELECT DISTINCT user_id, login_at::date AS login_day
  FROM logins
),
numbered AS (
  SELECT
    user_id,
    login_day,
    login_day
      - ROW_NUMBER() OVER (
          PARTITION BY user_id ORDER BY login_day
        ) * INTERVAL '1 day' AS island_key
  FROM login_days
)
SELECT
  user_id,
  MIN(login_day) AS streak_start,
  MAX(login_day) AS streak_end,
  COUNT(*) AS streak_days
FROM numbered
GROUP BY user_id, island_key
HAVING COUNT(*) >= 5
ORDER BY user_id, streak_start;`,
        },
        {
          type: 'callout',
          variant: 'info',
          title: 'Gaps and Islands',
          body: 'For consecutive dates, `date - row_number × one day` stays constant. That constant identifies an island. Deduplicating by user/day first prevents several logins on one day from inflating the streak.',
        },
      ],
    },
    {
      id: 'sargability',
      title: '5. Functions in WHERE and SARGability',
      blocks: [
        {
          type: 'callout',
          variant: 'tip',
          title: 'Related reading',
          body: 'Index types, B-trees, and when to create them: [Database Indexes](/designs/database-indexes).',
        },
        {
          type: 'code',
          language: 'sql',
          filename: 'sargable_predicates.sql',
          showLineNumbers: true,
          code: `-- Non-SARGable for a normal index on balance:
SELECT * FROM accounts WHERE ABS(balance) > 1000;

-- SARGable equivalent:
SELECT *
FROM accounts
WHERE balance > 1000 OR balance < -1000;

-- Avoid wrapping an indexed timestamp:
SELECT * FROM orders WHERE DATE(created_at) = DATE '2026-07-19';

-- Prefer a half-open range:
SELECT *
FROM orders
WHERE created_at >= TIMESTAMP '2026-07-19 00:00:00'
  AND created_at <  TIMESTAMP '2026-07-20 00:00:00';

-- If the expression is the real access pattern:
CREATE INDEX idx_accounts_abs_balance ON accounts ((ABS(balance)));`,
        },
        {
          type: 'callout',
          variant: 'warning',
          title: 'Why functions can be slow',
          body: 'A normal B-tree stores the original column value, not `ABS(column)` or `DATE(column)`. The database may have to evaluate the function for many rows instead of seeking into the normal index. Rewrite the predicate or create a matching expression index, then verify the chosen plan.',
        },
      ],
    },
    {
      id: 'production-plan-drift',
      title: '6. Fast in Development, Slow in Production',
      blocks: [
        {
          type: 'interviewQa',
          variant: 'sketch',
          items: [
            {
              question:
                "A SQL query is fast in development but slow in production. What's the first thing you compare?",
              answer:
                'Compare the **actual execution plans with representative bind values and row counts**—not the SQL text alone. Development’s tiny/uniform data may make a sequential scan or nested loop cheap; production may have skew, many more rows, stale statistics, different indexes, bloated tables, cold caches, spills, locks, or a parameter-sensitive generic plan. Use `EXPLAIN (ANALYZE, BUFFERS)` safely in a production-like environment (or capture the production plan without executing a dangerous query) and compare estimated versus actual rows at each node.\n\nThen compare schema/index definitions, database/version/configuration, statistics freshness, data distribution/cardinality, parameter types/implicit casts, partition pruning, memory/work settings, parallelism, cache state, I/O latency, lock/wait events, and connection-pool time. Confirm the application emits the same SQL and bindings—ORM fetch plans and tenant predicates often differ.\n\nThe first diagnosis is usually **plan + data shape**. Do not add an index based only on development timing; fix bad estimates/query shape/indexing and verify total load and p95/p99 after the change.',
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
          title: 'Ranking & salaries',
          items: [
            {
              question:
                'Write a SQL query to find the second highest salary from the Employees table.',
              answer:
                '```sql\nSELECT MAX(salary) AS second_highest_salary\nFROM employees\nWHERE salary < (SELECT MAX(salary) FROM employees);\n```\n\nMAX ignores NULLs. This finds the second distinct salary and returns NULL if fewer than two distinct non-NULL salaries exist. For salaries 100, 100, 90, the inner MAX finds 100. The strict inequality removes both copies, leaving 90 as the outer maximum.',
            },
            {
              question: 'Write a SQL query to find the top 5 highest salaries.',
              answer:
                '```sql\nSELECT DISTINCT salary\nFROM employees\nWHERE salary IS NOT NULL\nORDER BY salary DESC\nLIMIT 5;\n```\n\nDISTINCT returns salary levels, and LIMIT keeps at most five. For exactly five employees when available, select id and salary without DISTINCT and sort by salary DESC, id to break ties. To include everyone at the top five pay levels, use DENSE_RANK over salary alone and filter ranks 1–5.',
            },
            {
              question: 'Write a SQL query to find the Nth highest salary.',
              answer:
                '```sql\nWITH salaries AS (\n  SELECT DISTINCT salary\n  FROM employees\n  WHERE salary IS NOT NULL\n)\nSELECT salary\nFROM salaries\nORDER BY salary DESC\nOFFSET (:n - 1) LIMIT 1;\n```\n\nUse a positive integer for :n, a client-supplied parameter. OFFSET skips the preceding distinct salaries; no row is returned if N is out of range. For example, replace :n with 3 to skip two salary levels. With salaries 100, 100, 90, 80 the distinct result is 80, not 90.',
            },
            {
              question: 'Write a SQL query to find employees earning more than the average salary.',
              answer:
                '```sql\nSELECT *\nFROM employees\nWHERE salary > (SELECT AVG(salary) FROM employees);\n```\n\nAVG ignores NULL salaries. This compares each non-NULL salary with the overall employee average, not a department average.',
            },
            {
              question:
                'Write a SQL query to find employees earning more than their department average salary.',
              answer:
                '```sql\nSELECT *\nFROM (\n  SELECT e.*, AVG(salary) OVER (\n    PARTITION BY department_id\n  ) AS department_avg\n  FROM employees e\n  WHERE department_id IS NOT NULL\n) ranked\nWHERE salary > department_avg;\n```\n\nThe windowed AVG calculates an average without collapsing employee rows. Unassigned employees are excluded rather than treated as one department; NULL salaries are ignored. The outer query is needed because WHERE executes before window values are available at the same query level. Filtering employees before calculating AVG would change the comparison group.',
            },
            {
              question: 'Write a SQL query to rank employees within each department by salary.',
              answer:
                '```sql\nSELECT id, name, department_id, salary,\n       RANK() OVER (\n         PARTITION BY department_id ORDER BY salary DESC\n       ) AS salary_rank\nFROM employees\nWHERE department_id IS NOT NULL AND salary IS NOT NULL;\n```\n\nRANK gives ties the same rank and leaves gaps afterward (1, 1, 3). DENSE_RANK would leave no gaps; ROW_NUMBER would assign different positions to ties. For salaries 90, 90, 80, RANK gives 1, 1, 3. Add an employee ID only to the final display ordering if you want stable output without breaking salary ties.',
            },
            {
              question: 'Write a SQL query to find the top 3 salaries in each department.',
              answer:
                '```sql\nWITH ranked AS (\n  SELECT e.*, DENSE_RANK() OVER (\n    PARTITION BY department_id ORDER BY salary DESC\n  ) AS salary_rank\n  FROM employees e\n  WHERE department_id IS NOT NULL AND salary IS NOT NULL\n)\nSELECT *\nFROM ranked\nWHERE salary_rank <= 3;\n```\n\nDENSE_RANK selects employees at the three highest distinct salary levels per department. Ties are included, so a department may return more than three employees. If the requirement is exactly three people rather than three pay levels, use ROW_NUMBER ordered by salary DESC, id and keep the first three rows per department.',
            },
            {
              question: 'Write a SQL query to find employees with the same salary.',
              answer:
                '```sql\nSELECT e.*\nFROM employees e\nJOIN (\n  SELECT salary FROM employees\n  WHERE salary IS NOT NULL\n  GROUP BY salary HAVING COUNT(*) > 1\n) shared ON shared.salary = e.salary\nORDER BY e.salary DESC, e.id;\n```\n\nGROUP BY and HAVING find salary values shared by multiple employees; the join returns the employees themselves. NULL salaries are excluded.',
            },
            {
              question: 'Write a SQL query to find the highest paid employee in each department.',
              answer:
                '```sql\nWITH ranked AS (\n  SELECT e.*, RANK() OVER (\n    PARTITION BY department_id ORDER BY salary DESC\n  ) AS salary_rank\n  FROM employees e\n  WHERE department_id IS NOT NULL AND salary IS NOT NULL\n)\nSELECT *\nFROM ranked\nWHERE salary_rank = 1;\n```\n\nRANK returns every employee tied for the highest salary in a department. Unassigned employees and NULL salaries are excluded. Use ROW_NUMBER with a tie-breaker instead if exactly one employee per department is required.',
            },
            {
              question: 'Write a SQL query to find the second most frequent salary.',
              answer:
                '```sql\nWITH frequencies AS (\n  SELECT salary, COUNT(*) AS frequency\n  FROM employees\n  WHERE salary IS NOT NULL\n  GROUP BY salary\n), ranked AS (\n  SELECT *, DENSE_RANK() OVER (ORDER BY frequency DESC) AS rnk\n  FROM frequencies\n)\nSELECT salary, frequency\nFROM ranked\nWHERE rnk = 2;\n```\n\nDENSE_RANK finds the second distinct frequency, returning every salary tied at that frequency. If fewer than two frequency levels exist, no row is returned. For frequency counts 8, 8, 5, 5, 2 the query returns both salaries with count 5. RANK would skip position 2 after the tie at 8.',
            },
            {
              question: 'Write a SQL query to find employees who earn between 10k and 20k.',
              answer:
                '```sql\nSELECT *\nFROM employees\nWHERE salary BETWEEN 10000 AND 20000;\n```\n\nBETWEEN includes both endpoints. The query assumes salary is stored in the same currency and pay period for all employees.',
            },
          ],
        },
        {
          type: 'interviewQa',
          variant: 'sketch',
          title: 'Duplicates & sets',
          items: [
            {
              question: 'Write a SQL query to find the duplicate records in a table.',
              answer:
                '```sql\nSELECT name, email, COUNT(*) AS occurrences\nFROM people\nGROUP BY name, email\nHAVING COUNT(*) > 1;\n```\n\nGROUP BY collects equal values, including NULLs; HAVING filters the groups. Here, a duplicate is defined by the combination of name and email. To return the actual duplicate rows with IDs rather than one summary per group, calculate COUNT(*) OVER (PARTITION BY name, email) in a subquery and filter its result above one.',
            },
            {
              question: 'Write a SQL query to remove duplicate records from a table.',
              answer:
                '```sql\nWITH ranked AS (\n  SELECT id, ROW_NUMBER() OVER (\n    PARTITION BY name, email ORDER BY id\n  ) AS rn\n  FROM people\n)\nDELETE FROM people\nWHERE id IN (SELECT id FROM ranked WHERE rn > 1);\n```\n\nROW_NUMBER assigns a unique position within each name/email group. Assuming id is a unique primary key, this keeps the lowest id. DELETE changes data: preview the ranked rows first. If other tables reference the discarded IDs, redirect those references to the survivor first. After cleanup, enforce the same uniqueness rule, including a deliberate policy for NULL values.\n\n**Caution:** Review the affected rows and constraints before running this data-changing statement.',
            },
            {
              question: 'Write a SQL query to find common records between two tables.',
              answer:
                '```sql\nSELECT id, name FROM table_a\nINTERSECT\nSELECT id, name FROM table_b;\n```\n\nINTERSECT returns distinct rows common to both results. The selected columns must be compatible and represent the fields that define a matching record. If a matching row occurs three times in A and twice in B, INTERSECT returns one copy; INTERSECT ALL returns two, the smaller multiplicity.',
            },
            {
              question:
                'Write a SQL query to find records that are in one table but not in another.',
              answer:
                '```sql\nSELECT id, name FROM table_a\nEXCEPT\nSELECT id, name FROM table_b;\n```\n\nEXCEPT returns distinct selected rows in table_a that are absent from table_b. Compare only the columns that define equality for your use case. If ID 7 changed its name between tables, the old (id, name) pair still appears in this difference. For missing IDs only, compare IDs or use NOT EXISTS on the key.',
            },
            {
              question:
                'Write a SQL query to delete records having duplicate values based on one column.',
              answer:
                '```sql\nWITH ranked AS (\n  SELECT id, ROW_NUMBER() OVER (\n    PARTITION BY email ORDER BY id\n  ) AS rn\n  FROM people\n)\nDELETE FROM people\nWHERE id IN (SELECT id FROM ranked WHERE rn > 1);\n```\n\nThis keeps the lowest unique id for each email, including a single row for NULL emails. Add WHERE email IS NOT NULL in the CTE if NULLs should not be considered duplicates. Preview before deleting.\n\n**Caution:** Review the affected rows and constraints before running this data-changing statement.',
            },
            {
              question: 'Write a SQL query to insert only distinct records from another table.',
              answer:
                '```sql\nINSERT INTO target_people (id, name)\nSELECT DISTINCT s.id, s.name\nFROM source_people s\nWHERE NOT EXISTS (\n  SELECT 1 FROM target_people t\n  WHERE t.id IS NOT DISTINCT FROM s.id\n    AND t.name IS NOT DISTINCT FROM s.name\n);\n```\n\nDISTINCT removes duplicate source rows; NOT EXISTS avoids rows already in the target. IS NOT DISTINCT FROM treats two NULLs as equal. Use an appropriate unique constraint and conflict handling for concurrent inserts. If id alone is the target primary key, two source rows with the same id but different names still conflict. Choose one winner per id using a business rule before inserting.\n\n**Caution:** Review the affected rows and constraints before running this data-changing statement.',
            },
          ],
        },
        {
          type: 'interviewQa',
          variant: 'sketch',
          title: 'Aggregations',
          items: [
            {
              question:
                'Write a SQL query to fetch departments and their total salary expenditure.',
              answer:
                '```sql\nSELECT d.id, d.name, COALESCE(SUM(e.salary), 0) AS total_salary\nFROM departments d\nLEFT JOIN employees e ON e.department_id = d.id\nGROUP BY d.id, d.name;\n```\n\nLEFT JOIN includes departments with no employees. SUM ignores NULL salaries; COALESCE returns zero when there is no non-NULL salary. An empty department and one whose employees all have unknown salaries both show zero. Include COUNT(e.id) and COUNT(e.salary) if finance needs to distinguish those cases.',
            },
            {
              question:
                'Write a SQL query to find the total number of employees in each department.',
              answer:
                '```sql\nSELECT d.id, d.name, COUNT(e.id) AS employee_count\nFROM departments d\nLEFT JOIN employees e ON e.department_id = d.id\nGROUP BY d.id, d.name;\n```\n\nCOUNT(e.id) counts matched employees, not the NULL placeholder produced by a LEFT JOIN, so empty departments correctly show zero. A department with no staff still produces one joined row. COUNT(*) would count it as one; counting a non-null employee key avoids that. Put employee eligibility tests in ON to preserve empty departments.',
            },
            {
              question: 'Write a SQL query to pivot data to show department-wise employee count.',
              answer:
                '```sql\nSELECT\n  COUNT(*) FILTER (WHERE department_id = 1) AS dept_1,\n  COUNT(*) FILTER (WHERE department_id = 2) AS dept_2,\n  COUNT(*) FILTER (WHERE department_id = 3) AS dept_3\nFROM employees;\n```\n\nFILTER applies a condition to each aggregate. This is a fixed-column pivot for example department IDs 1, 2 and 3; unknown departments require dynamic SQL or a reporting tool. For a portable alternative, COUNT(CASE WHEN department_id = 1 THEN 1 END) counts only qualifying rows because omitted ELSE produces NULL. An ELSE 0 would incorrectly count every row.',
            },
            {
              question: 'Write a SQL query to unpivot data from a table.',
              answer:
                "```sql\nSELECT s.year, q.quarter, q.revenue\nFROM annual_sales s\nCROSS JOIN LATERAL (\n  VALUES ('Q1', s.q1), ('Q2', s.q2),\n         ('Q3', s.q3), ('Q4', s.q4)\n) AS q(quarter, revenue);\n```\n\nLATERAL allows VALUES to refer to the current annual_sales row, turning its quarterly columns into rows. NULL values are retained; add WHERE q.revenue IS NOT NULL to omit them. One annual row becomes four rows with the year repeated. The four revenue expressions need compatible types because they occupy one output column.",
            },
            {
              question: 'Write a SQL query to find the most frequently ordered product.',
              answer:
                '```sql\nWITH counts AS (\n  SELECT product_id, COUNT(DISTINCT order_id) AS order_count\n  FROM order_items\n  GROUP BY product_id\n), ranked AS (\n  SELECT *, RANK() OVER (ORDER BY order_count DESC) AS rnk\n  FROM counts\n)\nSELECT p.id, p.name, r.order_count\nFROM ranked r\nJOIN products p ON p.id = r.product_id\nWHERE r.rnk = 1;\n```\n\nThis defines frequency as the number of distinct orders containing a product, not units sold. RANK includes all products tied for the most orders. A product ordered once in quantity 100 loses to a product on two orders in quantity one each. For best-selling by volume, aggregate SUM(quantity) instead.',
            },
          ],
        },
        {
          type: 'interviewQa',
          variant: 'sketch',
          title: 'Dates & time',
          items: [
            {
              question: 'Write a SQL query to find employees who joined in the last 6 months.',
              answer:
                "```sql\nSELECT *\nFROM employees\nWHERE joined_at >= CURRENT_TIMESTAMP - INTERVAL '6 months'\n  AND joined_at <= CURRENT_TIMESTAMP;\n```\n\nINTERVAL '6 months' means six calendar months, not a fixed number of days. The upper bound excludes future joins; time zone depends on the column type and session.",
            },
            {
              question: 'Write a SQL query to find the first login date of each user.',
              answer:
                "```sql\nSELECT user_id, MIN(login_at)::date AS first_login_date\nFROM logins\nGROUP BY user_id;\n```\n\nMIN finds the earliest non-NULL timestamp per user; casting to date removes the time. Only users present in logins are returned. To include users who never logged in, LEFT JOIN from the users table. If login_at is a timestamptz, the cast uses the session time zone, so the same instant can fall on different dates; convert explicitly, for example `(MIN(login_at) AT TIME ZONE 'UTC')::date`, when the report needs a fixed zone.",
            },
            {
              question: 'Write a SQL query to find customers who bought in all months.',
              answer:
                "```sql\nSELECT c.id, c.name\nFROM customers c\nWHERE NOT EXISTS (\n  SELECT 1\n  FROM GENERATE_SERIES(1, 12) AS m(month_number)\n  WHERE NOT EXISTS (\n    SELECT 1 FROM orders o\n    WHERE o.customer_id = c.id\n      AND o.order_date >= MAKE_DATE(:year, m.month_number, 1)\n      AND o.order_date < MAKE_DATE(:year, m.month_number, 1)\n                         + INTERVAL '1 month'\n  )\n);\n```\n\nInterpret 'all months' as all 12 months of the supplied :year. GENERATE_SERIES creates the month numbers; the nested NOT EXISTS ensures no month lacks a purchase. Think of the inner query as looking for a missing month. A customer with 12 purchases in January still fails because February is missing. The half-open date range includes all times on the last day.",
            },
            {
              question: 'Write a SQL query to extract year, month and day from a date column.',
              answer:
                '```sql\nSELECT order_date,\n       EXTRACT(YEAR FROM order_date) AS year,\n       EXTRACT(MONTH FROM order_date) AS month,\n       EXTRACT(DAY FROM order_date) AS day\nFROM orders;\n```\n\nEXTRACT retrieves individual date or timestamp components. For timestamptz, components depend on the session time zone.',
            },
            {
              question: 'Write a SQL query to calculate age from date of birth.',
              answer:
                '```sql\nSELECT name, date_of_birth,\n       EXTRACT(YEAR FROM AGE(CURRENT_DATE, date_of_birth))::int\n         AS age_years\nFROM people;\n```\n\nAGE computes a calendar-aware interval; extracting its year gives completed years as of today. Future dates produce negative ages and may need validation. For a person born on 20 October 2000, a calculation on 19 October 2026 should yield 25, not 26. Subtracting birth years alone misses that distinction.',
            },
            {
              question: 'Write a SQL query to find the number of working days in a month.',
              answer:
                "```sql\nSELECT COUNT(*) AS working_days\nFROM GENERATE_SERIES(\n  DATE_TRUNC('month', :any_date::date),\n  DATE_TRUNC('month', :any_date::date) + INTERVAL '1 month - 1 day',\n  INTERVAL '1 day'\n) AS days(day)\nWHERE EXTRACT(ISODOW FROM day) BETWEEN 1 AND 5;\n```\n\nGENERATE_SERIES produces each date in the supplied month. ISODOW numbers Monday through Sunday as 1–7. This counts weekdays only; it does not exclude public holidays. For a holiday calendar, exclude dates with NOT EXISTS against holidays on day::date and the relevant region. A weekend holiday then does not reduce the weekday count a second time.",
            },
            {
              question: 'Write a SQL query to find the difference between two dates in days.',
              answer:
                '```sql\nSELECT start_date, end_date,\n       end_date::date - start_date::date AS days_between\nFROM projects;\n```\n\nSubtracting PostgreSQL dates returns an integer number of calendar days. The result is negative when end_date is earlier; timestamps are cast to dates before subtraction.',
            },
            {
              question: 'Write a SQL query to find overlapping date ranges.',
              answer:
                '```sql\nSELECT a.id AS first_id, b.id AS second_id\nFROM bookings a\nJOIN bookings b ON a.id < b.id\n  AND a.start_date <= b.end_date\n  AND b.start_date <= a.end_date;\n```\n\nThis treats both endpoints as inclusive, assumes non-NULL valid ranges and unique comparable IDs, and returns each pair once. Add a resource ID condition if overlaps matter only within a resource. Bookings [1,3] and [3,5] overlap here. For a checkout date that another guest may use as check-in, use half-open ranges and strict < comparisons on both date conditions.',
            },
            {
              question: 'Write a SQL query to generate a series of dates between two given dates.',
              answer:
                "```sql\nSELECT day::date AS day\nFROM GENERATE_SERIES(\n  :start_date::date, :end_date::date, INTERVAL '1 day'\n) AS dates(day)\nORDER BY day;\n```\n\nGENERATE_SERIES includes both endpoints when reached by the step. Supply :start_date and :end_date; a start later than the end produces no rows. For example, replace the parameters with DATE '2024-02-28' and DATE '2024-03-01' to get three rows, including leap day. The colon-prefixed names are client placeholders, not native PostgreSQL literals.",
            },
          ],
        },
        {
          type: 'interviewQa',
          variant: 'sketch',
          title: 'Joins & relationships',
          items: [
            {
              question: 'Write a SQL query to find employees who are not in any department.',
              answer:
                '```sql\nSELECT *\nFROM employees\nWHERE department_id IS NULL;\n```\n\nIS NULL tests for the absence of a department assignment. If invalid foreign keys are possible, use a LEFT JOIN to also identify references to missing departments.',
            },
            {
              question: 'Write a SQL query to find products that were never ordered.',
              answer:
                '```sql\nSELECT p.*\nFROM products p\nWHERE NOT EXISTS (\n  SELECT 1 FROM order_items oi\n  WHERE oi.product_id = p.id\n);\n```\n\nNOT EXISTS is an anti-join: it keeps products for which no matching order item exists. Unlike NOT IN, NULLs in the child table do not invalidate the comparison. For a large catalog, an index on order_items(product_id) can let PostgreSQL stop at the first matching item. Confirm the plan with EXPLAIN; a hash anti-join may be cheaper for broad scans.',
            },
            {
              question: 'Write a SQL query to find all managers and their reporting employees.',
              answer:
                '```sql\nSELECT m.id AS manager_id, m.name AS manager_name,\n       e.id AS employee_id, e.name AS employee_name\nFROM employees m\nJOIN employees e ON e.manager_id = m.id\nORDER BY m.id, e.id;\n```\n\nA self-join matches each employee to their manager in the same table. This returns direct reporting relationships only, not the full hierarchy. For indirect reports, use WITH RECURSIVE: start with direct reports, then join each level to employees whose manager_id matches the prior employee ID. Track visited IDs to avoid cycles in bad data.',
            },
          ],
        },
        {
          type: 'interviewQa',
          variant: 'sketch',
          title: 'Analytics & windows',
          items: [
            {
              question: 'Write a SQL query to find month-over-month revenue growth.',
              answer:
                "```sql\nWITH monthly AS (\n  SELECT DATE_TRUNC('month', order_date)::date AS month,\n         SUM(amount) AS revenue\n  FROM orders\n  WHERE order_date IS NOT NULL\n  GROUP BY 1\n), compared AS (\n  SELECT month, revenue,\n         LAG(revenue) OVER (ORDER BY month) AS previous_revenue,\n         LAG(month) OVER (ORDER BY month) AS previous_month\n  FROM monthly\n)\nSELECT month, revenue,\n       CASE WHEN previous_month = (month - INTERVAL '1 month')::date\n         THEN ROUND(100.0 * (revenue - previous_revenue)\n                    / NULLIF(previous_revenue, 0), 2)\n       END AS growth_pct\nFROM compared\nORDER BY month;\n```\n\nLAG accesses the previous observed month; the date check prevents treating a gap as the previous calendar month. NULLIF avoids division by zero. Missing months are not synthesized. For example, going from 80 to 100 gives (100 - 80) / 80 × 100 = 25%. The 100.0 factor preserves fractional division for integer amounts; the two-argument ROUND assumes a numeric result.",
            },
            {
              question: 'Write a SQL query to find the running total of sales by date.',
              answer:
                '```sql\nWITH daily AS (\n  SELECT sale_date::date AS day, SUM(amount) AS sales\n  FROM sales\n  WHERE sale_date IS NOT NULL\n  GROUP BY 1\n)\nSELECT day, sales,\n       SUM(sales) OVER (ORDER BY day) AS running_total\nFROM daily\nORDER BY day;\n```\n\nThe first step groups transactions by calendar day. The windowed SUM accumulates those daily totals in date order without collapsing the rows. If Monday has sales of 10 and 15 and Tuesday has 7, daily grouping yields 25 and 7; the running totals are 25 and 32. The final ORDER BY controls display, independently of the window ordering.',
            },
            {
              question: 'Write a SQL query to find gaps in a sequence of numbers.',
              answer:
                '```sql\nWITH ordered AS (\n  SELECT number,\n         LEAD(number) OVER (ORDER BY number) AS next_number\n  FROM (SELECT DISTINCT number FROM sequence_values\n        WHERE number IS NOT NULL) s\n)\nSELECT number + 1 AS gap_start, next_number - 1 AS gap_end\nFROM ordered\nWHERE next_number > number + 1;\n```\n\nLEAD looks at the next distinct integer. Each result describes an inclusive missing range between observed values; it does not infer gaps beyond the endpoints. For 2, 3, 7, 8 the pair 3 and 7 yields one range, 4 through 6. To list each missing number, expand each range with generate_series(gap_start, gap_end).',
            },
            {
              question:
                'Write a SQL query to find the longest streak of consecutive login days for a user.',
              answer:
                '```sql\nWITH days AS (\n  SELECT DISTINCT user_id, login_at::date AS day\n  FROM logins\n  WHERE login_at IS NOT NULL\n), islands AS (\n  SELECT user_id, day,\n         day - (ROW_NUMBER() OVER (\n           PARTITION BY user_id ORDER BY day\n         ))::int AS streak_group\n  FROM days\n), streaks AS (\n  SELECT user_id, MIN(day) AS start_day, MAX(day) AS end_day,\n         COUNT(*) AS streak_days\n  FROM islands\n  GROUP BY user_id, streak_group\n)\nSELECT user_id, MAX(streak_days) AS longest_streak\nFROM streaks\nGROUP BY user_id;\n```\n\nDistinct login dates prevent multiple logins on one day from inflating the result. Consecutive dates share the same date-minus-row-number value; this returns the longest length for each user. For days 10, 11 and 14 of one month, subtracting positions 1, 2 and 3 gives days 9, 9 and 11. The shared 9 groups the first two dates; the gap creates a new group.',
            },
            {
              question: 'Write a SQL query to find the last purchase of each customer.',
              answer:
                '```sql\nSELECT customer_id, id, order_date, amount\nFROM (\n  SELECT o.*, ROW_NUMBER() OVER (\n    PARTITION BY customer_id\n    ORDER BY order_date DESC NULLS LAST, id DESC\n  ) AS rn\n  FROM orders o\n  WHERE order_date IS NOT NULL\n) ranked\nWHERE rn = 1;\n```\n\nROW_NUMBER picks one latest order per customer; id breaks timestamp ties deterministically. Orders without a date and customers without dated orders are excluded. MAX(order_date) alone cannot identify the matching amount. Joining that maximum back to orders can produce multiple rows on a tie, whereas this query explicitly selects one. In PostgreSQL, `SELECT DISTINCT ON (customer_id) ... ORDER BY customer_id, order_date DESC, id DESC` is a concise equivalent.',
            },
            {
              question: 'Write a SQL query to calculate year-over-year growth.',
              answer:
                '```sql\nWITH yearly AS (\n  SELECT EXTRACT(YEAR FROM order_date)::int AS year,\n         SUM(amount) AS revenue\n  FROM orders\n  WHERE order_date IS NOT NULL\n  GROUP BY 1\n), compared AS (\n  SELECT year, revenue,\n         LAG(year) OVER (ORDER BY year) AS previous_year,\n         LAG(revenue) OVER (ORDER BY year) AS previous_revenue\n  FROM yearly\n)\nSELECT year, revenue,\n       CASE WHEN previous_year = year - 1\n         THEN ROUND(100.0 * (revenue - previous_revenue)\n                    / NULLIF(previous_revenue, 0), 2)\n       END AS growth_pct\nFROM compared\nORDER BY year;\n```\n\nThis compares annual revenue to the immediately preceding calendar year. LAG accesses the previous observed row; NULLIF prevents division by zero, and missing years yield NULL growth. For a year still in progress, compare year-to-date sales with the same elapsed period last year. Comparing a partial year with twelve full months can misrepresent the trend.',
            },
            {
              question: 'Write a SQL query to find the moving average of sales (3-day window).',
              answer:
                "```sql\nWITH daily AS (\n  SELECT sale_date::date AS day, SUM(amount) AS sales\n  FROM sales\n  WHERE sale_date IS NOT NULL\n  GROUP BY 1\n)\nSELECT day, sales,\n       AVG(sales) OVER (\n         ORDER BY day\n         RANGE BETWEEN INTERVAL '2 days' PRECEDING AND CURRENT ROW\n       ) AS moving_average\nFROM daily\nORDER BY day;\n```\n\nRANGE uses the current calendar day and preceding two days, averaging only dates with recorded sales. Missing dates are not treated as zero; the first days may have a partial window. If Monday has 30, Tuesday has no row and Wednesday has 60, Wednesday's result is 45. If no sale means zero, join to a generated daily calendar and fill gaps first; then it is 30.",
            },
          ],
        },
        {
          type: 'interviewQa',
          variant: 'sketch',
          title: 'Strings & nulls',
          items: [
            {
              question: 'Write a SQL query to split a full name into first name and last name.',
              answer:
                "```sql\nSELECT full_name,\n       SPLIT_PART(TRIM(full_name), ' ', 1) AS first_name,\n       CASE WHEN STRPOS(TRIM(full_name), ' ') > 0\n         THEN TRIM(SUBSTRING(TRIM(full_name)\n                   FROM STRPOS(TRIM(full_name), ' ') + 1))\n         ELSE NULL\n       END AS last_name\nFROM people;\n```\n\nSPLIT_PART takes the first space-delimited token; SUBSTRING takes the remainder as the last name. This is a simplified convention: real names do not always fit this model.",
            },
            {
              question:
                'Write a SQL query to concatenate first name and last name into a full name.',
              answer:
                "```sql\nSELECT CONCAT_WS(' ', first_name, last_name) AS full_name\nFROM people;\n```\n\nCONCAT_WS joins non-NULL arguments with a separator, so a missing name does not introduce an extra space. If both names are NULL, it returns an empty string.",
            },
            {
              question: 'Write a SQL query to reverse a string.',
              answer:
                '```sql\nSELECT REVERSE(name) AS reversed_name\nFROM people;\n```\n\nREVERSE reverses the characters in a string. Complex Unicode grapheme clusters may not display as expected when their component characters are reversed.',
            },
            {
              question: 'Write a SQL query to find the frequency of each word in a text column.',
              answer:
                "```sql\nSELECT word, COUNT(*) AS frequency\nFROM documents d\nCROSS JOIN LATERAL\n  REGEXP_MATCHES(LOWER(d.body), '[[:alnum:]]+', 'g') AS m(parts)\nCROSS JOIN LATERAL (SELECT m.parts[1] AS word) AS tokens\nGROUP BY word\nORDER BY frequency DESC, word;\n```\n\nREGEXP_MATCHES with the g flag returns each alphanumeric token; LOWER combines case variants. This simple definition splits punctuation and apostrophes and is not language-aware tokenization. Each match is returned as a text array, so parts[1] extracts the token. In 'SQL, sql! SQL', lowercasing and the global flag produce one group with frequency three.",
            },
            {
              question: 'Write a SQL query to find rows where a column is NULL.',
              answer:
                '```sql\nSELECT *\nFROM employees\nWHERE department_id IS NULL;\n```\n\nUse IS NULL, not = NULL. NULL represents an unknown or missing value, and ordinary equality with it yields unknown.',
            },
            {
              question: 'Write a SQL query to replace NULL values with a default value.',
              answer:
                "```sql\nSELECT name, COALESCE(phone, 'Not provided') AS phone\nFROM people;\n```\n\nCOALESCE returns the first non-NULL argument. This changes the query result only; it does not update the stored value.",
            },
            {
              question: 'Write a SQL query to trim spaces from the beginning and end of a string.',
              answer:
                '```sql\nSELECT TRIM(name) AS trimmed_name\nFROM people;\n```\n\nTRIM removes leading and trailing spaces by default, not spaces inside the string. Other whitespace characters require an explicit character set or a regular expression.',
            },
            {
              question: 'Write a SQL query to find employee name in UPPERCASE and lowercase.',
              answer:
                "```sql\nSELECT name, UPPER(name) AS uppercase_name,\n       LOWER(name) AS lowercase_name\nFROM employees;\n```\n\nUPPER and LOWER return transformed strings without changing stored data. Case conversion depends on the database's locale and collation.",
            },
          ],
        },
        {
          type: 'interviewQa',
          variant: 'sketch',
          title: 'Updates',
          items: [
            {
              question: 'Write a SQL query to update salary by 10% for a specific department.',
              answer:
                '```sql\nUPDATE employees\nSET salary = salary * 1.10\nWHERE department_id = :department_id;\n```\n\nThe client supplies :department_id. This permanently raises non-NULL salaries by 10%; preview the matching rows and use a transaction before committing. Running the statement twice compounds the raise: 10,000 becomes 11,000 and then 12,100. For a rerunnable payroll job, record a unique adjustment ID per employee in the same transaction.\n\n**Caution:** Review the affected rows and constraints before running this data-changing statement.',
            },
          ],
        },
        {
          type: 'interviewQa',
          variant: 'sketch',
          title: 'SQL concepts',
          items: [
            {
              question: 'In what logical order are the clauses of a SELECT evaluated?',
              answer:
                'Logically: `FROM` and `JOIN` build the row source → `WHERE` filters rows → `GROUP BY` forms groups → `HAVING` filters groups → window functions are computed → `SELECT` expressions are evaluated → `DISTINCT` → `ORDER BY` → `LIMIT` / `OFFSET`. This order explains several rules. `WHERE` cannot reference an aggregate or a window function, because neither exists yet; use `HAVING`, or wrap the query in a subquery or CTE. A column alias defined in `SELECT` cannot be used in `WHERE`, but `ORDER BY` can use it. The optimizer is free to execute in a different physical order as long as the result is the same.',
            },
            {
              question: 'What is the difference between WHERE and HAVING?',
              answer:
                "`WHERE` filters individual rows before grouping; `HAVING` filters groups after aggregation and can therefore use aggregate functions.\n\n```sql\nSELECT department_id, AVG(salary) AS avg_salary\nFROM employees\nWHERE status = 'ACTIVE'        -- row filter, before grouping\nGROUP BY department_id\nHAVING AVG(salary) > 50000;    -- group filter, after aggregation\n```\n\nPut every condition that does not need an aggregate in `WHERE`: it reduces the rows that must be grouped and can use indexes. A non-aggregate condition in `HAVING` gives the same result but usually does more work.",
            },
            {
              question: 'How do INNER, LEFT, RIGHT, FULL, and CROSS joins differ?',
              answer:
                "`INNER JOIN` returns only rows that have a match on both sides. `LEFT JOIN` returns every row from the left table, with NULLs for the right side where there is no match; `RIGHT JOIN` is the mirror image. `FULL OUTER JOIN` returns all rows from both sides, matched where possible. `CROSS JOIN` returns every combination of rows, with no join condition. A classic trap: filtering the right-hand table of a `LEFT JOIN` in `WHERE` (for example `WHERE o.status = 'PAID'`) discards the NULL-extended rows and silently turns it into an inner join — put that condition in the `ON` clause instead. Joining to a table with several matching rows multiplies rows, which inflates `SUM` and `COUNT` unless you aggregate first.",
            },
            {
              question: 'What is the difference between UNION and UNION ALL?',
              answer:
                'Both stack the results of two queries that have the same number of compatible columns. `UNION` removes duplicate rows from the combined result, which requires a sort or hash step. `UNION ALL` simply appends and keeps duplicates, so it is cheaper. Use `UNION ALL` whenever the inputs cannot overlap or duplicates are wanted — and note that `UNION` also removes duplicates that existed within a single input, which can silently change counts. Column names come from the first query, and an `ORDER BY` at the end applies to the whole combined result.',
            },
            {
              question: 'How do DELETE, TRUNCATE, and DROP differ?',
              answer:
                "`DELETE` removes the rows matching a `WHERE` clause (or all rows) one by one: it fires row triggers, can return the deleted rows, and is fully transactional, but it leaves dead rows to be cleaned up. `TRUNCATE` removes all rows by deallocating the table's storage: much faster on a large table, with no `WHERE` and no row-level triggers; it takes an exclusive lock and can reset identity sequences (`RESTART IDENTITY`). `DROP TABLE` removes the table itself — data, definition, indexes, and constraints. In PostgreSQL all three can be rolled back inside a transaction; in MySQL and Oracle, `TRUNCATE` and `DROP` commit implicitly. `TRUNCATE` is refused on a table referenced by foreign keys unless `CASCADE` is used.",
            },
            {
              question: 'Why can NOT IN return no rows when the subquery contains a NULL?',
              answer:
                "`x NOT IN (a, b, NULL)` expands to `x <> a AND x <> b AND x <> NULL`. The last comparison is never true — it is unknown — so the whole condition can never be true, and the query returns nothing even when obvious non-matches exist.\n\n```sql\n-- Returns no rows if any order_items.product_id is NULL\nSELECT * FROM products\nWHERE id NOT IN (SELECT product_id FROM order_items);\n\n-- Safe: NOT EXISTS treats a NULL as simply 'no match'\nSELECT * FROM products p\nWHERE NOT EXISTS (\n  SELECT 1 FROM order_items oi WHERE oi.product_id = p.id\n);\n```\n\nPrefer `NOT EXISTS` for anti-joins, or filter NULLs out of the subquery. `IN` and `EXISTS` usually perform similarly on modern optimizers; the NULL behavior is the real difference.",
            },
            {
              question:
                'What is the difference between a subquery, a CTE, a view, and a materialized view?',
              answer:
                "A subquery is a query nested inside another; a correlated subquery references the outer row and is conceptually evaluated once per row. A CTE (`WITH name AS (...)`) is a named subquery scoped to one statement: it improves readability, can be referenced several times, and can be recursive. A view is a stored, named query that holds no data and is expanded into the calling query each time. A materialized view stores the query's result physically, so reads are fast but the data is only as fresh as the last `REFRESH`. From PostgreSQL 12, a non-recursive CTE that is referenced once is inlined like a subquery; add `MATERIALIZED` to force it to be computed once.",
            },
            {
              question: 'What is the difference between ROWS and RANGE in a window frame?',
              answer:
                'The frame decides which rows around the current row an aggregate window function sees. `ROWS` counts physical rows: `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` is exactly the current row and the two before it. `RANGE` works on the `ORDER BY` value: rows with the same value are peers and are included together. When `ORDER BY` is present the default frame is `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`, so a running total over a column with ties gives every tied row the same total, including rows listed after it. For a strictly row-by-row running total, use `ROWS` with a unique tie-breaker in `ORDER BY`. The same default explains why `LAST_VALUE` appears to return the current row unless the frame is extended to `UNBOUNDED FOLLOWING`.',
            },
            {
              question: 'How do you write an upsert?',
              answer:
                'An upsert inserts a row or, if it already exists, updates it — atomically, so that two concurrent sessions cannot both insert. In PostgreSQL:\n\n```sql\nINSERT INTO inventory (sku, quantity)\nVALUES (:sku, :quantity)\nON CONFLICT (sku)\nDO UPDATE SET quantity = inventory.quantity + EXCLUDED.quantity;\n```\n\n`ON CONFLICT` needs a unique constraint or index on the target columns. `EXCLUDED` refers to the row that was proposed for insertion, and `DO NOTHING` skips duplicates instead of updating. MySQL uses `INSERT ... ON DUPLICATE KEY UPDATE`; SQL Server and Oracle (and PostgreSQL 15 onward) offer `MERGE`. A separate `SELECT` followed by an `INSERT` or `UPDATE` is not safe under concurrency without that unique constraint.',
            },
            {
              question:
                'What is keyset pagination, and why is it preferred to OFFSET for deep pages?',
              answer:
                '`OFFSET n` makes the database produce and discard `n` rows before returning the page, so cost grows with page depth, and rows inserted or deleted between requests shift the pages, causing duplicates or gaps. Keyset (seek) pagination continues from the last row seen:\n\n```sql\nSELECT id, created_at, title\nFROM posts\nWHERE (created_at, id) < (:last_created_at, :last_id)\nORDER BY created_at DESC, id DESC\nLIMIT 20;\n```\n\nWith an index on `(created_at, id)`, every page is an index range scan of the same cost. The sort key must be unique, hence the `id` tie-breaker. The trade-off is that you can move to the next or previous page but cannot jump to an arbitrary page number.',
            },
            {
              question: 'What are primary keys, unique constraints, and foreign keys?',
              answer:
                'A primary key uniquely identifies each row: its columns are unique and `NOT NULL`, and a table has at most one. A unique constraint also enforces uniqueness, but a table can have several and NULLs are allowed — in standard SQL and PostgreSQL multiple NULLs do not conflict, whereas SQL Server allows only one (PostgreSQL 15 adds `NULLS NOT DISTINCT` for that behavior). A foreign key requires a value in the child table to exist in the referenced parent key, with `ON DELETE` / `ON UPDATE` actions such as `RESTRICT`, `CASCADE`, or `SET NULL` defining what happens to the children. Primary and unique constraints are backed by an index automatically. In PostgreSQL the referencing foreign-key column is not, so index it yourself to keep joins and parent deletes fast.',
            },
            {
              question: 'What is normalization, and when would you denormalize?',
              answer:
                "Normalization organizes tables so that each fact is stored once. First normal form: atomic column values and no repeating groups. Second: every non-key column depends on the whole key, not on part of a composite key. Third: non-key columns depend only on the key, not on other non-key columns — a customer's city does not belong on every order row. The pay-off is the absence of update, insert, and delete anomalies, and smaller writes; the cost is more joins. Denormalize deliberately — duplicated columns, precomputed aggregates, materialized views — when measured read performance requires it, and decide how the copies are kept in sync. OLTP schemas usually sit around third normal form, while analytical schemas are intentionally denormalized into star schemas.",
            },
            {
              question: 'How do you read an execution plan?',
              answer:
                '`EXPLAIN` shows the plan the optimizer chose; `EXPLAIN (ANALYZE, BUFFERS)` actually runs the query and adds real row counts, timings, and page reads. Read the tree from the innermost nodes outward. Look for: a sequential scan on a large table where a selective index was expected; a large gap between estimated and actual rows (stale statistics or correlated predicates), which leads to poor join choices; nested loops over many rows; sorts or hashes that spill to disk; and many rows removed by a filter after an index scan. Typical fixes are an index that matches the predicate and sort order, rewriting a condition so that it can use an index, refreshing statistics with `ANALYZE`, or returning fewer columns and rows. Because `EXPLAIN ANALYZE` executes the statement, wrap a data-changing query in a transaction and roll it back.',
            },
          ],
        },
      ],
    },
  ],
};

export default content;
