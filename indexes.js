db = db.getSiblingDB("shopkart");

const filter = {
    status: "delivered",
    createdAt: {
        $gte: new Date("2026-11-01"),
        $lt: new Date("2026-12-01")
    }
};

const result = db.orders.find(
    filter,
    { orderNo: 1, total: 1, _id: 0 }
).sort({ createdAt: 1 }).explain("executionStats");

printjson(result);


// TASK 21: Create index for Task 9

db.orders.createIndex({
    status: 1,
    createdAt: 1
});

print("Task 21 Explain Output");

printjson(
    db.orders.find(
        {
            status: "delivered",
            createdAt: {
                $gte: new Date("2026-11-01"),
                $lt: new Date("2026-12-01")
            }
        },
        { orderNo: 1, total: 1, _id: 0 }
    ).sort({ createdAt: 1 }).explain("executionStats")
);


// TASK 22: Create unique index on customers.email
db.customers.createIndex({ email: 1 }, { unique: true });

try {
    db.customers.insertOne({
        name: "Duplicate Customer",
        email: "anjali.menon@example.com",
        city: "Kochi",
        state: "Kerala"
    });
} catch (error) {
    print("Error Code: " + error.code);
}


// TASK 23: Print all indexes on orders
print("Indexes on orders:");
printjson(db.orders.getIndexes());