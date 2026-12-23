
db = db.getSiblingDB("shopkart");

// TASK 7: Kerala customers, name A to Z
print("\nTASK 7");

db.customers.find(
    { state: "Kerala" },
    { name: 1, email: 1, city: 1, _id: 0 }
).sort({ name: 1 }).forEach(printjson);


// TASK 8: Active Electronics or Accessories products
// Price between 500 and 2000, cheapest first
print("\nTASK 8");

db.products.find({
    isActive: true,
    category: { $in: ["Electronics", "Accessories"] },
    price: { $gte: 500, $lte: 2000 }
}).sort({ price: 1 }).forEach(printjson);


// TASK 9: Delivered orders created in November 2026
print("\nTASK 9");

const filter = {
    status: "delivered",
    createdAt: {
        $gte: new Date("2026-11-01"),
        $lt: new Date("2026-12-01")
    }
};

print("Delivered orders count:", db.orders.countDocuments(filter));

db.orders.find(
    filter,
    { orderNo: 1, total: 1, _id: 0 }
).sort({ createdAt: 1 }).forEach(printjson);


// TASK 10: Same item has qty >= 3 and price >= 1000
print("\nTASK 10");

db.orders.find(
    {
        items: {
            $elemMatch: {
                qty: { $gte: 3 },
                price: { $gte: 1000 }
            }
        }
    },
    { orderNo: 1, _id: 0 }
).forEach(printjson);


// TASK 11: Premium customers without phone field
print("\nTASK 11");

db.customers.find({
    tags: "premium",
    phone: { $exists: false }
}).forEach(printjson);


// TASK 12: Active products, highest price first
// Page 2, 5 products per page
print("\nTASK 12");

db.products.find(
    { isActive: true },
    { name: 1, price: 1, _id: 0 }
).sort({ price: -1 }).skip(5).limit(5).forEach(printjson);


// TASK 13: Distinct cities of customers in Tamil Nadu
print("\nTASK 13");

printjson(db.customers.distinct("city", { state: "Tamil Nadu" }));
