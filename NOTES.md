# MongoDB Day 1 Assessment – Notes

## Task 4 – Update Order Status

### Query Used
```js
db.orders.updateOne(
  { orderNo: "SK-10010", status: "pending" },
  {
    $set: {
      status: "shipped",
      shippedAt: new Date()
    }
  }
);
```

### Observation
- Updated the order status from `pending` to `shipped`.
- Added `shippedAt` with the current date and time.
- Used `updateOne()` to update only one matching order.
- The filter includes the current status `pending`, so running the update again does not modify the already shipped order.

### Idempotency
The update is idempotent in this workflow because the second execution finds no order matching both `orderNo` and `status: "pending"`.

---

## Task 20 – Explain Query Before Index

Query: Find delivered orders created in November 2026.

### Explain Output
- Winning Plan Stage: `PROJECTION_SIMPLE`
- Input Stage: `SORT → COLLSCAN`
- totalDocsExamined: `120`
- totalKeysExamined: `0`
- nReturned: `10`

### Observation
MongoDB scanned all 120 documents using a collection scan. No suitable index was used for this query.

---

## Task 21 – Create Index and Explain Again

### Index Created
```js
db.orders.createIndex({ status: 1, createdAt: 1 });
```

### Explain Output
- Winning Plan Stage: `PROJECTION_SIMPLE`
- Input Stage: `FETCH → IXSCAN`
- Index Name: `status_1_createdAt_1`
- totalDocsExamined: `10`
- totalKeysExamined: `10`
- nReturned: `10`

### Index Reasoning
- `status` comes first because it uses an equality condition.
- `createdAt` comes next because it is used for date range filtering and sorting.
- The compound index helps MongoDB find matching orders without scanning the entire collection.

### Observation
Before the index, MongoDB examined 120 documents.
After the index, MongoDB examined only 10 documents.

The index improved query efficiency by reducing the number of documents examined.

---

## Task 22 – Unique Index on Customers Email

### Index Created
```js
db.customers.createIndex({ email: 1 }, { unique: true });
```

### Result
Duplicate email insertion failed.

Error Code: `11000`

### Observation
MongoDB prevents multiple customer documents from having the same email because of the unique index.

---

## Task 23 – Print All Indexes on Orders

### Command Used
```js
db.orders.getIndexes();
```

### Output
1. `_id_`
   - Key: `{ _id: 1 }`
   - Automatically created by MongoDB.

2. `status_1_createdAt_1`
   - Key: `{ status: 1, createdAt: 1 }`
   - Created to support filtering and sorting orders by status and date.

### Cost of Too Many Indexes
Too many indexes consume extra storage space and slow down insert, update, and delete operations because MongoDB must maintain every index when data changes.
