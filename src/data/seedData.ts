import {Course, StudyMaterial, Subject, User} from '../types';

export const INITIAL_COURSES: Course[] = [
  {
    id: 'btech-cse',
    name: 'B.Tech Computer Science',
    shortName: 'B.Tech CSE',
    description: 'Core engineering CS curriculum, algorithms & systems',
  },
  {
    id: 'bca',
    name: 'Bachelor of Computer Applications',
    shortName: 'BCA',
    description: 'Programming, web technologies & application development',
  },
  {
    id: 'mca',
    name: 'Master of Computer Applications',
    shortName: 'MCA',
    description: 'Advanced computing, AI, cloud & software architecture',
  },
  {
    id: 'bsc-it',
    name: 'B.Sc Information Technology',
    shortName: 'B.Sc IT',
    description: 'Networking, Python, cybersecurity & IT fundamentals',
  },
];

export const INITIAL_SUBJECTS: Subject[] = [
  {id: 'dsa', name: 'Data Structures & Algorithms', code: 'CS301', courseId: 'btech-cse'},
  {id: 'os', name: 'Operating Systems', code: 'CS401', courseId: 'btech-cse'},
  {id: 'dbms', name: 'Database Management Systems', code: 'CS402', courseId: 'btech-cse'},
  {id: 'cn', name: 'Computer Networks', code: 'CS501', courseId: 'btech-cse'},

  {id: 'c-prog', name: 'C Programming', code: 'BCA101', courseId: 'bca'},
  {id: 'web-dev', name: 'Web Development', code: 'BCA204', courseId: 'bca'},
  {id: 'java-bca', name: 'Core Java', code: 'BCA302', courseId: 'bca'},

  {id: 'adv-java', name: 'Advanced Java & Spring', code: 'MCA201', courseId: 'mca'},
  {id: 'ai-ml', name: 'Artificial Intelligence', code: 'MCA305', courseId: 'mca'},
  {id: 'cloud', name: 'Cloud Computing', code: 'MCA401', courseId: 'mca'},

  {id: 'python', name: 'Python Programming', code: 'IT102', courseId: 'bsc-it'},
  {id: 'cyber', name: 'Cyber Security', code: 'IT304', courseId: 'bsc-it'},
];

// No pre-registered Admin so the single Admin slot can be registered once by the app manager.
export const INITIAL_USERS: User[] = [
  {
    id: 'student-demo',
    name: 'Aarav Sharma',
    email: 'aarav@student.edu',
    courseId: 'btech-cse',
    subjectIds: ['dsa', 'os', 'dbms'],
    role: 'student',
    verified: true,
    createdAt: '2026-11-20',
  },
  {
    id: 'author-demo',
    name: 'Dr. Neha Kapoor',
    email: 'neha@author.edu',
    courseId: 'btech-cse',
    subjectIds: [],
    specialization: 'Computer Science & Systems',
    role: 'author',
    verified: true,
    createdAt: '2026-11-19',
  },
];

export const INITIAL_MATERIALS: StudyMaterial[] = [
  {
    id: 'mat-1',
    title: 'Trees, Graphs & Dynamic Programming Complete Notes',
    courseId: 'btech-cse',
    subjectId: 'dsa',
    semester: 'Sem 3',
    author: 'Dr. Neha Kapoor',
    uploadedById: 'author-demo',
    fileSize: '2.4 MB',
    totalPages: 4,
    pdfUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    description:
      'Comprehensive unit-wise PDF covering Binary Search Trees, AVL rotations, BFS/DFS traversals, Dijkstra algorithm, and memoization patterns.',
    uploadedBy: 'Dr. Neha Kapoor',
    createdAt: '2026-11-20',
    tag: 'Notes',
    pages: [
      {
        pageNumber: 1,
        heading: 'Unit 1: Binary Search Trees & AVL Balancing',
        body:
          'A Binary Search Tree (BST) is a node-based binary tree data structure where every node in the left subtree has a value strictly less than the root, and every node in the right subtree has a value greater than the root.\n\nWhen a BST becomes skewed due to sorted insertions, its search time degrades from O(log n) to O(n). AVL trees solve this by maintaining a balance factor (height(left) - height(right)) in the range [-1, 0, +1] using LL, RR, LR, and RL rotations.',
        keyPoints: [
          'Inorder traversal of a BST always yields sorted order.',
          'AVL height is strictly O(log n), guaranteeing fast lookup.',
          'Balance Factor = Height(Left Subtree) - Height(Right Subtree).',
        ],
        codeSnippet:
          'int balanceFactor(Node* n) {\n  return n ? height(n->left) - height(n->right) : 0;\n}',
      },
      {
        pageNumber: 2,
        heading: 'Unit 2: Graph Traversals (BFS & DFS)',
        body:
          'Graphs represent pairwise relationships using vertices (V) and edges (E). Breadth-First Search (BFS) explores level by level using a Queue and finds shortest paths in unweighted graphs.\n\nDepth-First Search (DFS) explores as deep as possible using Recursion or a Stack, making it ideal for cycle detection, topological sorting, and strongly connected components.',
        keyPoints: [
          'Time complexity for both BFS and DFS with adjacency list: O(V + E).',
          'BFS uses Queue (FIFO); DFS uses Stack (LIFO).',
          'Topological sort works only on Directed Acyclic Graphs (DAGs).',
        ],
      },
      {
        pageNumber: 3,
        heading: 'Unit 3: Dijkstra Shortest Path Algorithm',
        body:
          'Dijkstra algorithm computes the shortest path from a single source vertex to all other vertices in a graph with non-negative edge weights. Using a min-priority queue (binary heap), we greedily relax outgoing edges from the closest unvisited node.',
        keyPoints: [
          'Does NOT work correctly with negative edge weights (use Bellman-Ford instead).',
          'Time Complexity with Min-Heap: O((V + E) log V).',
        ],
        codeSnippet:
          'if (dist[u] + weight(u, v) < dist[v]) {\n  dist[v] = dist[u] + weight(u, v);\n  pq.push({dist[v], v});\n}',
      },
      {
        pageNumber: 4,
        heading: 'Unit 4: Dynamic Programming Fundamentals',
        body:
          'Dynamic Programming (DP) optimizes recursive solutions that exhibit two properties: Optimal Substructure and Overlapping Subproblems. You can implement DP top-down (Memoization) or bottom-up (Tabulation).\n\nClassic mini-project & exam problems include 0/1 Knapsack, Longest Common Subsequence (LCS), and Matrix Chain Multiplication.',
        keyPoints: [
          'Identify state variables and base cases first.',
          'Write recurrence relation before coding tabulation.',
          'Space optimization often reduces 2D DP tables to 1D arrays.',
        ],
      },
    ],
  },
  {
    id: 'mat-2',
    title: 'Process Scheduling, Deadlocks & Virtual Memory',
    courseId: 'btech-cse',
    subjectId: 'os',
    semester: 'Sem 4',
    author: 'Dr. Neha Kapoor',
    uploadedById: 'author-demo',
    fileSize: '1.8 MB',
    totalPages: 3,
    description:
      'Exam-focused OS PDF with CPU scheduling Gantt charts, Banker algorithm step-by-step examples, and page replacement comparisons.',
    uploadedBy: 'Dr. Neha Kapoor',
    createdAt: '2026-11-21',
    tag: 'Book',
    pages: [
      {
        pageNumber: 1,
        heading: 'Chapter 1: CPU Scheduling Algorithms',
        body:
          'The CPU scheduler selects a process from the ready queue and allocates CPU time. Key metrics include Turnaround Time (Completion - Arrival), Waiting Time (Turnaround - Burst), and Response Time.\n\nRound Robin assigns a fixed time quantum q, ensuring fairness in time-sharing systems, while SJF minimizes average waiting time.',
        keyPoints: [
          'Preemptive SJF is known as Shortest Remaining Time First (SRTF).',
          'Large time quantum in Round Robin behaves like FCFS.',
        ],
      },
      {
        pageNumber: 2,
        heading: 'Chapter 2: Deadlocks & Banker Algorithm',
        body:
          'A deadlock occurs when a set of processes are blocked because each holds a resource and waits for another. Coffman conditions: Mutual Exclusion, Hold and Wait, No Preemption, Circular Wait.\n\nBanker algorithm tests safety before granting resource requests by checking if a safe execution sequence exists.',
        keyPoints: [
          'Need[i] = Max[i] - Allocation[i].',
          'Breaking any one of the 4 Coffman conditions prevents deadlock.',
        ],
      },
      {
        pageNumber: 3,
        heading: 'Chapter 3: Paging & Page Replacement',
        body:
          'Virtual memory separates logical user memory from physical RAM. When a requested page is not in RAM, a Page Fault occurs. Replacement policies include FIFO (suffers from Belady Anomaly), Optimal (theoretical benchmark), and LRU (Least Recently Used).',
        keyPoints: [
          'TLB (Translation Lookaside Buffer) caches recent page table entries.',
          'LRU and Optimal are stack algorithms and never suffer from Belady Anomaly.',
        ],
      },
    ],
  },
  {
    id: 'mat-3',
    title: 'Normalization, SQL Joins & ACID Transactions',
    courseId: 'btech-cse',
    subjectId: 'dbms',
    semester: 'Sem 4',
    author: 'Prof. S. Kulkarni',
    uploadedById: 'author-demo',
    fileSize: '1.5 MB',
    totalPages: 3,
    description:
      'Clear notes on 1NF to BCNF decomposition, SQL query cheat-sheet, B+ Trees indexing, and concurrency control.',
    uploadedBy: 'Dr. Neha Kapoor',
    createdAt: '2026-11-22',
    tag: 'Notes',
    pages: [
      {
        pageNumber: 1,
        heading: '1. Functional Dependencies & Normal Forms',
        body:
          'Normalization eliminates redundant data and update/delete anomalies. 1NF enforces atomic values; 2NF removes partial dependencies on candidate keys; 3NF removes transitive dependencies; BCNF ensures every determinant is a superkey.',
        keyPoints: [
          'Every BCNF relation is in 3NF, but not every 3NF relation is in BCNF.',
          'Lossless-join decomposition is mandatory; dependency preservation is desirable.',
        ],
      },
      {
        pageNumber: 2,
        heading: '2. SQL Joins & Aggregation Patterns',
        body:
          'INNER JOIN returns matching rows from both tables. LEFT JOIN preserves all rows from the left table with NULLs where no match exists. Use GROUP BY with HAVING to filter aggregated groups.',
        codeSnippet:
          'SELECT dept, COUNT(*) AS total\nFROM students\nGROUP BY dept\nHAVING COUNT(*) > 10;',
      },
      {
        pageNumber: 3,
        heading: '3. ACID Properties & Two-Phase Locking',
        body:
          'Transactions guarantee Atomicity, Consistency, Isolation, and Durability. Strict 2PL holds exclusive locks until commit/abort, ensuring conflict serializability and avoiding cascading rollbacks.',
        keyPoints: [
          'Write-Ahead Logging (WAL) ensures Atomicity and Durability.',
          'Precedence graph with no cycles implies conflict serializability.',
        ],
      },
    ],
  },
  {
    id: 'mat-4',
    title: 'OSI Model, TCP/IP & Subnetting PYQ Solutions',
    courseId: 'btech-cse',
    subjectId: 'cn',
    semester: 'Sem 5',
    author: 'Dr. R. Chaturvedi',
    uploadedById: 'author-demo',
    fileSize: '3.1 MB',
    totalPages: 2,
    description:
      'Solved previous year university questions on CIDR subnetting, TCP 3-way handshake, congestion control, and routing protocols.',
    uploadedBy: 'Dr. Neha Kapoor',
    createdAt: '2026-11-23',
    tag: 'PYQ',
    pages: [
      {
        pageNumber: 1,
        heading: 'OSI 7 Layers & Encapsulation',
        body:
          'Physical -> Data Link (Frames, MAC) -> Network (Packets, IP) -> Transport (Segments, TCP/UDP) -> Session -> Presentation -> Application (HTTP, DNS, SMTP). Each layer adds its header during transmission.',
        keyPoints: [
          'Routers operate at Layer 3; Switches at Layer 2.',
          'TCP provides reliable, connection-oriented byte stream; UDP is connectionless.',
        ],
      },
      {
        pageNumber: 2,
        heading: 'CIDR Subnetting Quick Formula',
        body:
          'For a subnet mask /n, host bits = 32 - n. Usable hosts per subnet = 2^(32-n) - 2 (excluding network and broadcast addresses). For /26, host bits = 6, so 64 total IPs and 62 usable hosts.',
        keyPoints: [
          'Block size = 256 - interesting octet of subnet mask.',
          'Always verify broadcast address = next network address - 1.',
        ],
      },
    ],
  },
  {
    id: 'mat-5',
    title: 'Pointers, Structures & File Handling in C',
    courseId: 'bca',
    subjectId: 'c-prog',
    semester: 'Sem 1',
    author: 'Ananya Verma',
    uploadedById: 'author-demo',
    fileSize: '1.2 MB',
    totalPages: 3,
    description:
      'Beginner-friendly C lab manual and study guide covering pointer arithmetic, dynamic memory (malloc/calloc), and binary file I/O.',
    uploadedBy: 'Dr. Neha Kapoor',
    createdAt: '2026-11-24',
    tag: 'Lab Manual',
    pages: [
      {
        pageNumber: 1,
        heading: 'Pointers & Memory Addresses',
        body:
          'A pointer stores the memory address of another variable. Using & gives the address, while * dereferences the pointer to read or modify the value stored at that address.',
        codeSnippet:
          'int x = 25;\nint *ptr = &x;\nprintf("Value: %d", *ptr);',
      },
      {
        pageNumber: 2,
        heading: 'Dynamic Memory Allocation',
        body:
          'Functions malloc(), calloc(), realloc(), and free() in <stdlib.h> manage heap memory at runtime. Always check for NULL after allocation and call free() to prevent memory leaks.',
        keyPoints: [
          'malloc() leaves memory uninitialized; calloc() zero-initializes.',
          'sizeof(type) ensures portable byte allocation across architectures.',
        ],
      },
      {
        pageNumber: 3,
        heading: 'File Handling (fopen, fprintf, fclose)',
        body:
          'Use FILE* pointers with modes "r", "w", "a", or binary modes "rb", "wb" to persist student records or mini-project data to disk.',
        keyPoints: ['Always close open files with fclose(fp) to flush buffers.'],
      },
    ],
  },
  {
    id: 'mat-6',
    title: 'HTML5, Flexbox, Modern JavaScript & REST APIs',
    courseId: 'bca',
    subjectId: 'web-dev',
    semester: 'Sem 3',
    author: 'Nikhil Kapoor',
    uploadedById: 'author-demo',
    fileSize: '2.0 MB',
    totalPages: 2,
    description:
      'Complete frontend + async JS handbook with semantic tags, responsive layouts, Fetch API, and JSON parsing.',
    uploadedBy: 'Dr. Neha Kapoor',
    createdAt: '2026-11-25',
    tag: 'Notes',
    pages: [
      {
        pageNumber: 1,
        heading: 'Semantic HTML & CSS Flexbox',
        body:
          'Semantic elements like <header>, <nav>, <main>, <article>, and <footer> improve accessibility and SEO. Flexbox aligns items cleanly along main and cross axes using justify-content and align-items.',
        keyPoints: ['Use flex-direction: column for vertical mobile layouts.'],
      },
      {
        pageNumber: 2,
        heading: 'Async/Await & Fetch API',
        body:
          'Modern JavaScript handles network requests cleanly with async/await and try/catch blocks instead of deeply nested callbacks.',
        codeSnippet:
          'const res = await fetch("/api/notes");\nconst data = await res.json();',
      },
    ],
  },
  {
    id: 'mat-7',
    title: 'Spring Boot Microservices & Hibernate ORM',
    courseId: 'mca',
    subjectId: 'adv-java',
    semester: 'Sem 2',
    author: 'Dr. P. Deshmukh',
    uploadedById: 'author-demo',
    fileSize: '2.9 MB',
    totalPages: 2,
    description:
      'Architecture guide for REST controllers, Dependency Injection, JPA entities, and JWT authentication.',
    uploadedBy: 'Dr. Neha Kapoor',
    createdAt: '2026-11-25',
    tag: 'Book',
    pages: [
      {
        pageNumber: 1,
        heading: 'IoC Container & Dependency Injection',
        body:
          'Spring Inversion of Control (IoC) manages object lifecycles (Beans) and injects dependencies via constructors, promoting loose coupling and easy unit testing.',
        keyPoints: ['Prefer constructor injection over field @Autowired.'],
      },
      {
        pageNumber: 2,
        heading: 'JPA Entities & Repository Layer',
        body:
          'Annotating classes with @Entity maps Java objects directly to relational tables. Extending JpaRepository provides CRUD, pagination, and derived query methods automatically.',
        keyPoints: ['Use DTOs at the controller boundary instead of exposing Entities.'],
      },
    ],
  },
  {
    id: 'mat-8',
    title: 'Python Data Structures, NumPy & File Automation',
    courseId: 'bsc-it',
    subjectId: 'python',
    semester: 'Sem 2',
    author: 'Prof. Kavita Nair',
    uploadedById: 'author-demo',
    fileSize: '1.7 MB',
    totalPages: 2,
    description:
      'Practical Python handbook covering list comprehensions, dictionaries, OOP classes, and exception handling.',
    uploadedBy: 'Dr. Neha Kapoor',
    createdAt: '2026-11-26',
    tag: 'Notes',
    pages: [
      {
        pageNumber: 1,
        heading: 'Lists, Tuples, Sets & Dictionaries',
        body:
          'Lists are mutable ordered sequences; Tuples are immutable; Sets store unique hashable elements; Dictionaries map keys to values in O(1) average lookup time.',
        codeSnippet: 'squares = [x * x for x in range(1, 6)]',
      },
      {
        pageNumber: 2,
        heading: 'Object-Oriented Python & Exceptions',
        body:
          'Use __init__ to initialize instance attributes and try/except/finally blocks to gracefully handle runtime errors like FileNotFoundError or ValueError.',
        keyPoints: ['Use context managers (with open(...)) to auto-close files.'],
      },
    ],
  },
];
