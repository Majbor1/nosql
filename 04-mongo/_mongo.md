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

# MongoDB & Document Databases
# Schema-Flexible NoSQL

**Course:** NoSQL Databases  

---

# What is MongoDB?

- Open-source, document-oriented NoSQL database
- Stores data as flexible, JSON-like documents (**BSON**)
- **Schema-Less / Dynamic Schema:** Documents in the same collection do not require the same fields
- Designed for high availability, horizontal scaling, and developer productivity
- Widely used in modern web apps, real-time analytics, and content management

---

# Core Concepts: SQL vs. MongoDB

| Relational Term (SQL) | MongoDB Term | Description |
| :--- | :--- | :--- |
| **Database** | **Database** | Container for collections |
| **Table** | **Collection** | Group of related MongoDB documents |
| **Row / Record** | **Document** | Single data record (field-value pairs) |
| **Column** | **Field** | Key-value pair inside a document |
| **Primary Key** | **`_id` Field** | Mandatory unique identifier (ObjectId) |

---

# How Data is Stored: BSON

- **BSON = Binary JSON** (Binary Serialization of JSON-like documents)
- Extends standard JSON with additional data types:
  - `ObjectId` (12-byte unique identifier)
  - `Date` (64-bit integer date/time)
  - `Decimal128` (High-precision numbers for financial data)
- Faster to parse and traverse compared to plain text JSON

---

# Document Structure Example

```json
{
  "_id": {"$oid": "66f1a8c2e4b0a1a2b3c4d5e6"},
  "product_name": "Wireless Mouse",
  "price": 29.99,
  "in_stock": true,
  "tags": ["electronics", "peripherals"],
  "specs": {
    "dpi": 1600,
    "color": "black"
  }
}
```

---

# Embedded Documents vs. References

- Embedding (Denormalization - Preferred):

  - Storing nested data directly inside a single document.

  - Best for: 1:1 or 1:N relationships where child data is queried together with the parent.

- Referencing (Normalization):

  - Storing _id references to documents in another collection.

  - Best for: N:M relationships or frequently changing independent entities.

---

# MongoDB Query Language (MQL)

**CRUD** Operations on Collections (`db.<collection>.<method>`):
- **Create**: insertOne(), insertMany()
- **Read**: find(filter, projection), findOne()
- **Update**: updateOne(), updateMany() with operators ($set, $inc, $push)
- **Delete**: deleteOne(), deleteMany()

---

# Read Example (`find` & `findOne`)

**1. Retrieve all documents vs. a single document:**

```javascript
// All documents
db.employees.find();

 // First match
db.employees.findOne({ email: "alice.smith@techcorp.com" });
```

---

# Filtering & Projection Example

```javascript
db.employees.find(
  { department: "Engineering", is_remote: true },    // Filter (WHERE)
  { _id: 0, first_name: 1, last_name: 1, salary: 1 } // Projection (SELECT)
)
.sort({ salary: -1 })                                // ORDER BY salary DESC
.limit(3);                                           // LIMIT 3
```

> Projection: 1 = include, 0 = exclude

---

# Create Example

```javascript
db.employees.insertOne({ first_name: "Anna", department: "Data", salary: 88000 });

db.employees.insertMany([
  { first_name: "Mark", department: "Sales", salary: 64000 },
  { first_name: "Kate", department: "Data", salary: 91000 }
]);
```

---

# Update Example

```javascript
db.employees.updateOne(
  { email: "alice.smith@techcorp.com" },
  { $set: { city: "Boston", is_remote: false } }
);
```

---

# Delete Example

```javascript
db.employees.deleteOne({ email: "bob.jones@techcorp.com" });

db.employees.deleteMany({ department: "Marketing", is_remote: false });
```

> deleteOne(filter): removes at most one (the first matching) document.

> deleteMany(filter): removes all documents that match the filter 

---

# Query & Update Operators

- Comparison: `$eq, $ne, $gt, $gte, $lt, $lte, $in, $nin`
- Logical: `$and, $or, $not`
- Array: `$all, $elemMatch, $size`
- Update Modifiers:
  - `$set`: Set or overwrite field values
  - `$unset`: Remove a field from a document
  - `$inc`: Atomically increment/decrement a numeric value
  - `$push / $pull`: Add or remove elements in an array

---

# Query Operators Examples

```javascript
// Comparison ($gt, $in) & Logical ($or)
db.employees.find({
  salary: { $gt: 80000 },
  department: { $in: ["Engineering", "Data"] },
  $or: [{ is_remote: true }, { city: "New York" }]
});

// Array operators ($all,$size)
db.employees.find({ skills: { $all: ["Python", "Docker"], $size: 3 } });
```

---

# Update Operators Examples

- atomic increment ($inc),
- set field ($set),
- push to array ($push)

```javascript
db.employees.updateOne(
  { email: "alice.smith@techcorp.com" },
  {
    $inc: { salary: 5000 }, $set: { job_title: "Senior Backend Developer" },
    $push: { skills: "Kubernetes" }
  }
);
```

---

# Aggregation Pipeline Framework

Data processing through multi-stage pipelines:

[ Collection ] ➔ $match ➔ $group ➔ $project ➔ $sort ➔ [ Result ]

- `$match`: Filters documents (equivalent to `WHERE`)

- `$group`: Aggregates data by key (equivalent to `GROUP BY`)

- `$project`: Shapes output fields (equivalent to `SELECT`)

- `$sort`: Sorts results (equivalent to `ORDER BY`)

---

# Aggregation Pipeline Examples

**Filter (`$match`), Group & Average (`$group`), and Sort (`$sort`):**

```javascript
db.employees.aggregate([
  { $match: { is_remote: true } },        // filter (WHERE)
  { $group: {                             // group (GROUP BY)
      _id: "$department",
      avg_salary: { $avg: "$salary" },
      headcount: { $sum: 1 } }},
  {$sort: { avg_salary: -1 } }            // sort (ORDER BY)
]);
```

- `$match`: filters documents to remote employees only (`is_remote: true`).
- `$group`: groups by `department` (`_id: "$department"`), calculates average pay (`$avg: "$salary"`), and counts employees (`$sum: 1`).
- `$sort`: orders groups by `avg_salary` descending (`-1`).

---

<!--
_class: lead invert
_paginate: false
-->

# Practical Tasks

---

# Running MongoDB

1. Clone `nosql` repository in VS Code.
1. Open a terminal window in the `mongo` folder.
1. Run MongoDB: `docker compose up -d`
1. Connect to MongoDB in VS Code (use MongoDB extension) with a connection string:
    
    `mongodb://root:password@localhost:27017/?authSource=admin`

1. Open a playground
   
---

