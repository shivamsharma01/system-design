import { DesignContent } from '../../../shared/models';
import { DSA_PRACTICE_META } from './dsa-practice.meta';

const content: DesignContent = {
  meta: DSA_PRACTICE_META,
  sections: [
    {
      id: 'overview',
      title: 'Overview',
      blocks: [
        {
          type: 'markdown',
          value:
            "This is a **pattern-first** DSA set: 86 unique problems grouped into 20 patterns. Learn the recognition cue, solve the easy/medium core, then use the harder problem in the same group as a stretch. Check items off as you go; progress stays in this browser's localStorage.",
        },
        {
          type: 'metrics',
          items: [
            { label: 'Problems', value: '86' },
            { label: 'Patterns', value: '20' },
            { label: 'Focus', value: 'Recognition', hint: 'Name the pattern before coding' },
          ],
        },
        {
          type: 'callout',
          variant: 'info',
          title: 'How to practice',
          body: 'Give yourself 25–35 minutes. If you cannot name the pattern in two minutes, read the Q&A below, then retry a similar problem the next day. Re-solve missed problems after 3 and 10 days.',
        },
      ],
    },
    {
      id: 'problem-checklist',
      title: 'Problem Checklist',
      blocks: [
        {
          type: 'markdown',
          value:
            'Each label includes difficulty. Links open the public LeetCode statement. Meeting Rooms II and Graph Valid Tree are premium on LeetCode; use an equivalent prompt if you do not have access.',
        },
        {
          type: 'roadmapChecklist',
          storageKey: 'dsa-practice',
          title: 'DSA practice — 86 problems',
          groups: [
            {
              id: 'arrays-hashing',
              title: 'Arrays & hashing',
              items: [
                {
                  id: 'arrays-hashing-two-sum',
                  label: 'Two Sum · Easy',
                  href: 'https://leetcode.com/problems/two-sum/',
                },
                {
                  id: 'arrays-hashing-contains-duplicate',
                  label: 'Contains Duplicate · Easy',
                  href: 'https://leetcode.com/problems/contains-duplicate/',
                },
                {
                  id: 'arrays-hashing-group-anagrams',
                  label: 'Group Anagrams · Medium',
                  href: 'https://leetcode.com/problems/group-anagrams/',
                },
                {
                  id: 'arrays-hashing-top-k-frequent',
                  label: 'Top K Frequent Elements · Medium',
                  href: 'https://leetcode.com/problems/top-k-frequent-elements/',
                },
                {
                  id: 'arrays-hashing-product-except-self',
                  label: 'Product of Array Except Self · Medium',
                  href: 'https://leetcode.com/problems/product-of-array-except-self/',
                },
              ],
            },
            {
              id: 'two-pointers',
              title: 'Two pointers',
              items: [
                {
                  id: 'two-pointers-valid-palindrome',
                  label: 'Valid Palindrome · Easy',
                  href: 'https://leetcode.com/problems/valid-palindrome/',
                },
                {
                  id: 'two-pointers-two-sum-ii',
                  label: 'Two Sum II · Medium',
                  href: 'https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/',
                },
                {
                  id: 'two-pointers-3sum',
                  label: '3Sum · Medium',
                  href: 'https://leetcode.com/problems/3sum/',
                },
                {
                  id: 'two-pointers-container-most-water',
                  label: 'Container With Most Water · Medium',
                  href: 'https://leetcode.com/problems/container-with-most-water/',
                },
                {
                  id: 'two-pointers-trapping-rain-water',
                  label: 'Trapping Rain Water · Hard',
                  href: 'https://leetcode.com/problems/trapping-rain-water/',
                },
              ],
            },
            {
              id: 'sliding-window',
              title: 'Sliding window',
              items: [
                {
                  id: 'sliding-window-best-time-stock',
                  label: 'Best Time to Buy and Sell Stock · Easy',
                  href: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/',
                },
                {
                  id: 'sliding-window-longest-substring',
                  label: 'Longest Substring Without Repeating Characters · Medium',
                  href: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/',
                },
                {
                  id: 'sliding-window-longest-repeating-replacement',
                  label: 'Longest Repeating Character Replacement · Medium',
                  href: 'https://leetcode.com/problems/longest-repeating-character-replacement/',
                },
                {
                  id: 'sliding-window-permutation-in-string',
                  label: 'Permutation in String · Medium',
                  href: 'https://leetcode.com/problems/permutation-in-string/',
                },
                {
                  id: 'sliding-window-minimum-window-substring',
                  label: 'Minimum Window Substring · Hard',
                  href: 'https://leetcode.com/problems/minimum-window-substring/',
                },
              ],
            },
            {
              id: 'stack',
              title: 'Stack',
              items: [
                {
                  id: 'stack-valid-parentheses',
                  label: 'Valid Parentheses · Easy',
                  href: 'https://leetcode.com/problems/valid-parentheses/',
                },
                {
                  id: 'stack-min-stack',
                  label: 'Min Stack · Medium',
                  href: 'https://leetcode.com/problems/min-stack/',
                },
                {
                  id: 'stack-daily-temperatures',
                  label: 'Daily Temperatures · Medium',
                  href: 'https://leetcode.com/problems/daily-temperatures/',
                },
                {
                  id: 'stack-car-fleet',
                  label: 'Car Fleet · Medium',
                  href: 'https://leetcode.com/problems/car-fleet/',
                },
              ],
            },
            {
              id: 'binary-search',
              title: 'Binary search',
              items: [
                {
                  id: 'binary-search-binary-search',
                  label: 'Binary Search · Easy',
                  href: 'https://leetcode.com/problems/binary-search/',
                },
                {
                  id: 'binary-search-search-rotated',
                  label: 'Search in Rotated Sorted Array · Medium',
                  href: 'https://leetcode.com/problems/search-in-rotated-sorted-array/',
                },
                {
                  id: 'binary-search-koko-bananas',
                  label: 'Koko Eating Bananas · Medium',
                  href: 'https://leetcode.com/problems/koko-eating-bananas/',
                },
                {
                  id: 'binary-search-find-min-rotated',
                  label: 'Find Minimum in Rotated Sorted Array · Medium',
                  href: 'https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/',
                },
              ],
            },
            {
              id: 'linked-list',
              title: 'Linked list',
              items: [
                {
                  id: 'linked-list-reverse-linked-list',
                  label: 'Reverse Linked List · Easy',
                  href: 'https://leetcode.com/problems/reverse-linked-list/',
                },
                {
                  id: 'linked-list-merge-two-lists',
                  label: 'Merge Two Sorted Lists · Easy',
                  href: 'https://leetcode.com/problems/merge-two-sorted-lists/',
                },
                {
                  id: 'linked-list-linked-list-cycle',
                  label: 'Linked List Cycle · Easy',
                  href: 'https://leetcode.com/problems/linked-list-cycle/',
                },
                {
                  id: 'linked-list-reorder-list',
                  label: 'Reorder List · Medium',
                  href: 'https://leetcode.com/problems/reorder-list/',
                },
                {
                  id: 'linked-list-merge-k-lists',
                  label: 'Merge k Sorted Lists · Hard',
                  href: 'https://leetcode.com/problems/merge-k-sorted-lists/',
                },
              ],
            },
            {
              id: 'trees',
              title: 'Trees',
              items: [
                {
                  id: 'trees-invert-binary-tree',
                  label: 'Invert Binary Tree · Easy',
                  href: 'https://leetcode.com/problems/invert-binary-tree/',
                },
                {
                  id: 'trees-max-depth',
                  label: 'Maximum Depth of Binary Tree · Easy',
                  href: 'https://leetcode.com/problems/maximum-depth-of-binary-tree/',
                },
                {
                  id: 'trees-lca-bst',
                  label: 'Lowest Common Ancestor of a BST · Medium',
                  href: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/',
                },
                {
                  id: 'trees-level-order',
                  label: 'Binary Tree Level Order Traversal · Medium',
                  href: 'https://leetcode.com/problems/binary-tree-level-order-traversal/',
                },
                {
                  id: 'trees-validate-bst',
                  label: 'Validate Binary Search Tree · Medium',
                  href: 'https://leetcode.com/problems/validate-binary-search-tree/',
                },
              ],
            },
            {
              id: 'tries',
              title: 'Tries',
              items: [
                {
                  id: 'tries-implement-trie',
                  label: 'Implement Trie · Medium',
                  href: 'https://leetcode.com/problems/implement-trie-prefix-tree/',
                },
                {
                  id: 'tries-design-add-search',
                  label: 'Design Add and Search Words · Medium',
                  href: 'https://leetcode.com/problems/design-add-and-search-words-data-structure/',
                },
                {
                  id: 'tries-word-search-ii',
                  label: 'Word Search II · Hard',
                  href: 'https://leetcode.com/problems/word-search-ii/',
                },
              ],
            },
            {
              id: 'heap',
              title: 'Heap / priority queue',
              items: [
                {
                  id: 'heap-kth-largest-stream',
                  label: 'Kth Largest Element in a Stream · Easy',
                  href: 'https://leetcode.com/problems/kth-largest-element-in-a-stream/',
                },
                {
                  id: 'heap-last-stone-weight',
                  label: 'Last Stone Weight · Easy',
                  href: 'https://leetcode.com/problems/last-stone-weight/',
                },
                {
                  id: 'heap-k-closest-points',
                  label: 'K Closest Points to Origin · Medium',
                  href: 'https://leetcode.com/problems/k-closest-points-to-origin/',
                },
                {
                  id: 'heap-task-scheduler',
                  label: 'Task Scheduler · Medium',
                  href: 'https://leetcode.com/problems/task-scheduler/',
                },
                {
                  id: 'heap-find-median-stream',
                  label: 'Find Median from Data Stream · Hard',
                  href: 'https://leetcode.com/problems/find-median-from-data-stream/',
                },
              ],
            },
            {
              id: 'backtracking',
              title: 'Backtracking',
              items: [
                {
                  id: 'backtracking-subsets',
                  label: 'Subsets · Medium',
                  href: 'https://leetcode.com/problems/subsets/',
                },
                {
                  id: 'backtracking-combination-sum',
                  label: 'Combination Sum · Medium',
                  href: 'https://leetcode.com/problems/combination-sum/',
                },
                {
                  id: 'backtracking-permutations',
                  label: 'Permutations · Medium',
                  href: 'https://leetcode.com/problems/permutations/',
                },
                {
                  id: 'backtracking-word-search',
                  label: 'Word Search · Medium',
                  href: 'https://leetcode.com/problems/word-search/',
                },
                {
                  id: 'backtracking-n-queens',
                  label: 'N-Queens · Hard',
                  href: 'https://leetcode.com/problems/n-queens/',
                },
              ],
            },
            {
              id: 'graphs',
              title: 'Graphs',
              items: [
                {
                  id: 'graphs-number-of-islands',
                  label: 'Number of Islands · Medium',
                  href: 'https://leetcode.com/problems/number-of-islands/',
                },
                {
                  id: 'graphs-clone-graph',
                  label: 'Clone Graph · Medium',
                  href: 'https://leetcode.com/problems/clone-graph/',
                },
                {
                  id: 'graphs-course-schedule',
                  label: 'Course Schedule · Medium',
                  href: 'https://leetcode.com/problems/course-schedule/',
                },
                {
                  id: 'graphs-pacific-atlantic',
                  label: 'Pacific Atlantic Water Flow · Medium',
                  href: 'https://leetcode.com/problems/pacific-atlantic-water-flow/',
                },
                {
                  id: 'graphs-rotting-oranges',
                  label: 'Rotting Oranges · Medium',
                  href: 'https://leetcode.com/problems/rotting-oranges/',
                },
              ],
            },
            {
              id: 'advanced-graphs',
              title: 'Advanced graphs',
              items: [
                {
                  id: 'advanced-graphs-network-delay',
                  label: 'Network Delay Time · Medium',
                  href: 'https://leetcode.com/problems/network-delay-time/',
                },
                {
                  id: 'advanced-graphs-cheapest-flights',
                  label: 'Cheapest Flights Within K Stops · Medium',
                  href: 'https://leetcode.com/problems/cheapest-flights-within-k-stops/',
                },
                {
                  id: 'advanced-graphs-min-cost-connect',
                  label: 'Min Cost to Connect All Points · Medium',
                  href: 'https://leetcode.com/problems/min-cost-to-connect-all-points/',
                },
                {
                  id: 'advanced-graphs-swim-rising-water',
                  label: 'Swim in Rising Water · Hard',
                  href: 'https://leetcode.com/problems/swim-in-rising-water/',
                },
              ],
            },
            {
              id: 'dp-1d',
              title: '1-D dynamic programming',
              items: [
                {
                  id: 'dp-1d-climbing-stairs',
                  label: 'Climbing Stairs · Easy',
                  href: 'https://leetcode.com/problems/climbing-stairs/',
                },
                {
                  id: 'dp-1d-house-robber',
                  label: 'House Robber · Medium',
                  href: 'https://leetcode.com/problems/house-robber/',
                },
                {
                  id: 'dp-1d-coin-change',
                  label: 'Coin Change · Medium',
                  href: 'https://leetcode.com/problems/coin-change/',
                },
                {
                  id: 'dp-1d-longest-increasing-subsequence',
                  label: 'Longest Increasing Subsequence · Medium',
                  href: 'https://leetcode.com/problems/longest-increasing-subsequence/',
                },
                {
                  id: 'dp-1d-word-break',
                  label: 'Word Break · Medium',
                  href: 'https://leetcode.com/problems/word-break/',
                },
              ],
            },
            {
              id: 'dp-2d',
              title: '2-D dynamic programming',
              items: [
                {
                  id: 'dp-2d-unique-paths',
                  label: 'Unique Paths · Medium',
                  href: 'https://leetcode.com/problems/unique-paths/',
                },
                {
                  id: 'dp-2d-lcs',
                  label: 'Longest Common Subsequence · Medium',
                  href: 'https://leetcode.com/problems/longest-common-subsequence/',
                },
                {
                  id: 'dp-2d-edit-distance',
                  label: 'Edit Distance · Medium',
                  href: 'https://leetcode.com/problems/edit-distance/',
                },
                {
                  id: 'dp-2d-coin-change-ii',
                  label: 'Coin Change II · Medium',
                  href: 'https://leetcode.com/problems/coin-change-ii/',
                },
              ],
            },
            {
              id: 'greedy',
              title: 'Greedy',
              items: [
                {
                  id: 'greedy-maximum-subarray',
                  label: 'Maximum Subarray · Medium',
                  href: 'https://leetcode.com/problems/maximum-subarray/',
                },
                {
                  id: 'greedy-jump-game',
                  label: 'Jump Game · Medium',
                  href: 'https://leetcode.com/problems/jump-game/',
                },
                {
                  id: 'greedy-gas-station',
                  label: 'Gas Station · Medium',
                  href: 'https://leetcode.com/problems/gas-station/',
                },
                {
                  id: 'greedy-hand-of-straights',
                  label: 'Hand of Straights · Medium',
                  href: 'https://leetcode.com/problems/hand-of-straights/',
                },
              ],
            },
            {
              id: 'intervals',
              title: 'Intervals',
              items: [
                {
                  id: 'intervals-insert-interval',
                  label: 'Insert Interval · Medium',
                  href: 'https://leetcode.com/problems/insert-interval/',
                },
                {
                  id: 'intervals-merge-intervals',
                  label: 'Merge Intervals · Medium',
                  href: 'https://leetcode.com/problems/merge-intervals/',
                },
                {
                  id: 'intervals-non-overlapping',
                  label: 'Non-overlapping Intervals · Medium',
                  href: 'https://leetcode.com/problems/non-overlapping-intervals/',
                },
                {
                  id: 'intervals-meeting-rooms-ii',
                  label: 'Meeting Rooms II · Medium',
                  href: 'https://leetcode.com/problems/meeting-rooms-ii/',
                },
              ],
            },
            {
              id: 'math-geometry',
              title: 'Math & geometry',
              items: [
                {
                  id: 'math-geometry-rotate-image',
                  label: 'Rotate Image · Medium',
                  href: 'https://leetcode.com/problems/rotate-image/',
                },
                {
                  id: 'math-geometry-spiral-matrix',
                  label: 'Spiral Matrix · Medium',
                  href: 'https://leetcode.com/problems/spiral-matrix/',
                },
                {
                  id: 'math-geometry-set-matrix-zeroes',
                  label: 'Set Matrix Zeroes · Medium',
                  href: 'https://leetcode.com/problems/set-matrix-zeroes/',
                },
              ],
            },
            {
              id: 'bit-manipulation',
              title: 'Bit manipulation',
              items: [
                {
                  id: 'bit-manipulation-single-number',
                  label: 'Single Number · Easy',
                  href: 'https://leetcode.com/problems/single-number/',
                },
                {
                  id: 'bit-manipulation-number-of-1-bits',
                  label: 'Number of 1 Bits · Easy',
                  href: 'https://leetcode.com/problems/number-of-1-bits/',
                },
                {
                  id: 'bit-manipulation-counting-bits',
                  label: 'Counting Bits · Easy',
                  href: 'https://leetcode.com/problems/counting-bits/',
                },
                {
                  id: 'bit-manipulation-reverse-bits',
                  label: 'Reverse Bits · Easy',
                  href: 'https://leetcode.com/problems/reverse-bits/',
                },
              ],
            },
            {
              id: 'prefix-sum',
              title: 'Prefix sum',
              items: [
                {
                  id: 'prefix-sum-range-sum-query',
                  label: 'Range Sum Query - Immutable · Easy',
                  href: 'https://leetcode.com/problems/range-sum-query-immutable/',
                },
                {
                  id: 'prefix-sum-subarray-sum-equals-k',
                  label: 'Subarray Sum Equals K · Medium',
                  href: 'https://leetcode.com/problems/subarray-sum-equals-k/',
                },
                {
                  id: 'prefix-sum-contiguous-array',
                  label: 'Contiguous Array · Medium',
                  href: 'https://leetcode.com/problems/contiguous-array/',
                },
              ],
            },
            {
              id: 'union-find',
              title: 'Union find',
              items: [
                {
                  id: 'union-find-redundant-connection',
                  label: 'Redundant Connection · Medium',
                  href: 'https://leetcode.com/problems/redundant-connection/',
                },
                {
                  id: 'union-find-accounts-merge',
                  label: 'Accounts Merge · Medium',
                  href: 'https://leetcode.com/problems/accounts-merge/',
                },
                {
                  id: 'union-find-number-of-provinces',
                  label: 'Number of Provinces · Medium',
                  href: 'https://leetcode.com/problems/number-of-provinces/',
                },
                {
                  id: 'union-find-graph-valid-tree',
                  label: 'Graph Valid Tree · Medium',
                  href: 'https://leetcode.com/problems/graph-valid-tree/',
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'pattern-recognition',
      title: 'Pattern Recognition Q&A',
      blocks: [
        {
          type: 'interviewQa',
          variant: 'sketch',
          items: [
            {
              question: 'When is hashing the right first instinct?',
              answer:
                'Use a hash map or set when you need **O(1) membership or frequency**: duplicates, anagrams, two-sum complements, or counting. If the input is sorted, two pointers may beat hashing on space.',
            },
            {
              question: 'Two pointers vs sliding window?',
              answer:
                '**Two pointers** usually walk from both ends or at different speeds on a linear structure. A **sliding window** maintains a contiguous range and expands/shrinks it to satisfy a constraint (longest unique substring, minimum window). If the problem says subarray/substring and a constraint, think window.',
            },
            {
              question: 'When does binary search apply outside a sorted array?',
              answer:
                'Binary search applies to any **monotonic predicate**: if `x` works then `x+1` works, or the reverse. Examples: minimum eating speed, capacity to ship packages, first bad version. Search the answer space, not only the input index.',
            },
            {
              question: 'BFS or DFS on a grid/graph?',
              answer:
                'Use **BFS** for shortest path in an unweighted graph and for level-order tree walks. Use **DFS/backtracking** for exhaustive search, connected components, and cycle detection with coloring. Topological order is BFS (Kahn) or DFS post-order.',
            },
            {
              question: 'How do you recognize dynamic programming?',
              answer:
                'DP fits when the problem asks for an optimum or a count, the choice at step `i` depends on smaller subproblems, and brute force would recompute the same state. Define the state in one sentence: `dp[i] = best answer using the first i items`. If the state is only the previous one or two values, you can often drop the array.',
            },
            {
              question: 'When is union-find better than DFS?',
              answer:
                'Union-find shines when edges arrive over time or you repeatedly ask whether two nodes are connected: redundant connections, accounts merge, Kruskal MST. DFS is simpler for a static graph you traverse once.',
            },
          ],
        },
      ],
    },
  ],
};

export default content;
