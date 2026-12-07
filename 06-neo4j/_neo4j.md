---
marp: true
theme: default
paginate: true
size: 16:9
---

<!--
_class: lead invert
_paginate: false
-->

# Graph Databases

**Course:** NoSQL Databases

---

# Graph

A **graph** is a data model made of **nodes** (entities) and **relationships** (connections) between them.

* **Node (Vertex)** – an entity (e.g., person, employee, project).
* **Relationship (Edge)** – a connection between two nodes (e.g., `WORKS_ON`).
* **Direction & Properties** – relationships can be directed (`A -> B`) and carry key-value properties or labels.

> **Short definition:** A set of **nodes** linked by **relationships** to model and traverse connected data directly.

---

# Property Graph Anatomy

Core Concepts:

- `Node` (Vertex): An entity in the domain (e.g., a person, family, employee, project).
- `Label`: A tag/category grouping nodes (e.g., `:Person`, `:family`) – a node can have multiple labels or none.
- `Relationship` (Edge): A named, directed connection between two nodes (`(a)-[:SON_OF]->(b)`) with a start node, end node, and type.
- `Property`: A key-value attribute stored on a node or relationship (e.g., `{name: "John", birthYear: 1990}`).

> _Property graph: network of nodes and directed, typed relationships with key-value properties on both ends and edges_

---

# Graph Example

![h:460](graph_example.jpg)

---

# Relationships & Paths

- `Direction`: Every relationship in Neo4j has a direction (`->` or `<-`), though queries can traverse in one direction or ignore direction (`-`).
- `Path`: An alternating sequence of nodes and relationships connecting entities (e.g., shortest path or multi-hop traversal).
- Graph Cardinality:
  - Direct links (`1:1`, `1:N`, `N:M`) are modeled naturally as relationships without join tables or foreign keys.
  - Multi-hop traversals (`2..5` hops) stay fast even on deeply connected data.

---

# Why Graph Databases?

**When are graphs preferred over relational tables?**

- Connected Data & Deep Traversals: Friends-of-friends, org charts, dependency trees, fraud rings, recommendations.
- Avoiding Expensive Multi-JOINs: Traversing relationships follows direct pointers/adjacency rather than joining large tables at query time.
- Evolving Domain Models: Adding new relationship types or node properties requires no `ALTER TABLE` or bridge tables.

---

# Relational (SQL) vs. Graph (Neo4j)

| Feature | Relational (PostgreSQL) | Graph (Neo4j) |
| --- | --- | --- |
| **Data Model** | Tables, rows, columns | Nodes, labels, directed relationships, properties |
| **Connections** | Foreign keys + JOIN at query time | First-class relationships traversed directly |
| **Schema** | Strict table/column defs | Flexible properties & labels |
| **Query Language** | SQL (SELECT, JOIN, GROUP) | Cypher (MATCH, WHERE, CREATE) |
| **Best Fit** | Tabular reporting, rigid schemas, set ops | Connected traversals, paths, social/network graphs |

---

# Cypher Language (CQL)

**Declarative Pattern Matching: ASCII-Art Graph Queries**

- Query Structure:

    ```cypher
    MATCH (p:Person)-[:WORKS_ON {role: "Lead"}]->(pr:Project)
    WHERE pr.status = "ACTIVE"
    RETURN p.name AS person, pr.name AS project;
    ```

- Core Operations:

    - Pattern Matching & Filtering: `MATCH`, `WHERE`
    - Reading & Shaping Output: `RETURN`, `AS`, `ORDER BY`, `LIMIT`, `DISTINCT`
    - Graph Mutations: `CREATE`, `MERGE`, `SET`, `DELETE`, `DETACH DELETE`

---

# Core Cypher Clauses & Variables

- Reading & Filtering: `MATCH`, `OPTIONAL MATCH`, `WHERE`, `RETURN`
- Writing & Updating: `CREATE`, `MERGE`, `SET` (including `+=`), `REMOVE`
- Deleting: `DELETE` (nodes/relationships without active links), `DETACH DELETE` (node + all its relationships)
- Query Variables (`abc` in `CREATE (abc:family)`):
  - Scoped to a **single query** – not stored as a node name in the database.
  - Use properties (e.g., `name`) or `elementId(n)` to identify nodes across queries.

---

# Reading vs. Writing & `RETURN`

```cypher
MATCH (f:family { name: "Kowalscy" })
SET f.city = "Kraków", f.members = 4
RETURN f;
```

- `RETURN` specifies what values, nodes, relationships, or paths are sent back to the client (`cypher-shell`, Neo4j Browser, driver).
- Omitting `RETURN` in a write query still applies changes, but returns only summary counters; omitting it on a read-only `MATCH` causes a syntax error.

---

# Creating a Node (`CREATE`)

- Use `CREATE` and parentheses `(...)` to create a node:

    ```cypher
    CREATE (n);
    CREATE (abc);
    ```

- `abc` is a **query variable** (exists only during a single query) – it is **not** saved as a node name in the database.
- Add `RETURN` to inspect the created node:

    ```cypher
    CREATE (n)
    RETURN n;
    ```

---

# Adding Labels (`:Label`)

- Labels group nodes by role or category (e.g., `:Person`, `:Employee`, `:Project`).
- Add a label when creating a node:

    ```cypher
    CREATE (p:Person)
    RETURN p;
    ```

- Add or append labels to an **existing** node using `MATCH` + `SET`:

    ```cypher
    MATCH (n)
    WHERE elementId(n) = "4:...:0"
    SET n:Person:Manager
    RETURN labels(n), n;
    ```

---

# Creating a Relationship (`-[:TYPE]->`)

- Relationships are **named** and **directed** (`->` or `<-`).
- Match existing nodes first, then create the relationship in `CREATE`:

    ```cypher
    MATCH (a:Employee { name: "Anna" }), (p:Project { name: "Core API" })
    CREATE (a)-[r:WORKS_ON]->(p)
    RETURN a, r, p;
    ```

- Use `MERGE` instead of `CREATE` if you want to avoid creating duplicate relationships on repeated runs:

    ```cypher
    MATCH (a:Employee { name: "Anna" }), (p:Project { name: "Core API" })
    MERGE (a)-[r:WORKS_ON]->(p)
    RETURN a, r, p;
    ```

---

# Properties on Nodes & Relationships

- Properties are key-value attributes stored in `{ ... }` (strings, numbers, booleans, arrays).
- **On a node** (at creation or later via `SET` / `+=`):

    ```cypher
    CREATE (e:Employee { name: "Anna", hireYear: 2022 })
    RETURN e;

    MATCH (e:Employee { name: "Anna" })
    SET e += { department: "Engineering", isRemote: true }
    RETURN e;
    ```
---

- **On a relationship** (at creation or later via `SET`):

    ```cypher
    MATCH (e:Employee { name: "Anna" }), (p:Project { name: "Core API" })
    CREATE (e)-[r:WORKS_ON { role: "Lead", allocation: 0.5 }]->(p)
    SET r.since = 2024
    RETURN e, r, p;
    ```

---

# Retrieving Nodes (`MATCH`, `WHERE`, `RETURN`)

- Match all nodes or nodes with a specific label:

    ```cypher
    MATCH (n)
    RETURN n;

    MATCH (e:Employee)
    RETURN e.name AS name, e.department AS department;
    ```

---

- Filter nodes using inline properties or a `WHERE` clause:

    ```cypher
    MATCH (e:Employee { department: "Engineering" })
    WHERE e.isRemote = true AND e.hireYear >= 2022
    RETURN e.name, e.hireYear;
    ```

---

- Inspect distinct values, sort, or limit results:

    ```cypher
    MATCH (e:Employee)
    RETURN DISTINCT e.department AS department
    ORDER BY department ASC
    LIMIT 5;
    ```

---

<!--
_class: lead invert
_paginate: false
-->

# Practical Tasks

---

# Running Neo4j

1. Clone `nosql` repository in VS Code.
2. Open a terminal window in the `neo4j` folder.
3. Run Neo4j: `docker compose up -d`
4. Verify container status: `docker ps`

---

# Connect to Neo4j with Browser

1. Open a browser window and go to:

   `http://localhost:7474`

2. Log in to Neo4j with the password `password`.

---

# Task 1

Utwórz węzły, relacje, etykiety, właściwości zgodnie z grafem przedstawionym na rysunku

jakiś prosty, 3-5 węzłów

---

# Task 2

Dla Task1, wydobywaj informacje z grafu

---


