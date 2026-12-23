db = db.getSiblingDB("shopkart");
db.orders.aggregate([
    {
        $match: {
            status: "delivered"
        }
    },
    {
        $group: {
            _id: {
                $dateToString: {
                    format: "%Y-%m",
                    date: "$createdAt"
                }
            },
            revenue: { $sum: "$total" },
            orders: { $sum: 1 }
        }
    },
    {
        $project: {
            _id: 0,
            month: "$_id",
            revenue: 1,
            orders: 1
        }
    },
    {
        $sort: {
            month: 1
        }
    }
]).forEach(printjson);




db.orders.aggregate([
    {
        $match: {
            status: { $in: ["shipped", "delivered"] }
        }
    },
    {
        $unwind: "$items"
    },
    {
        $group: {
            _id: "$items.sku",
            name: { $first: "$items.name" },
            qtySold: { $sum: "$items.qty" },
            revenue: {
                $sum: {
                    $multiply: ["$items.price", "$items.qty"]
                }
            }
        }
    },
    {
        $project: {
            _id: 0,
            sku: "$_id",
            name: 1,
            qtySold: 1,
            revenue: 1
        }
    },
    {
        $sort: {
            qtySold: -1,
            sku: 1
        }
    },
    {
        $limit: 5
    }
]).forEach(printjson);


// TASK 16: Top 5 customers by money spent

db.orders.aggregate([
    {
        $match: {
            status: "delivered"
        }
    },
    {
        $group: {
            _id: "$customerId",
            orders: { $sum: 1 },
            spent: { $sum: "$total" }
        }
    },
    {
        $lookup: {
            from: "customers",
            localField: "_id",
            foreignField: "_id",
            as: "customer"
        }
    },
    {
        $unwind: "$customer"
    },
    {
        $project: {
            _id: 0,
            name: "$customer.name",
            city: "$customer.city",
            orders: 1,
            spent: 1
        }
    },
    {
        $sort: {
            spent: -1
        }
    },
    {
        $limit: 5
    }
]).forEach(printjson);


// TASK 17: Revenue by product category

db.orders.aggregate([
    {
        $match: {
            status: "delivered"
        }
    },
    {
        $unwind: "$items"
    },
    {
        $lookup: {
            from: "products",
            localField: "items.sku",
            foreignField: "sku",
            as: "product"
        }
    },
    {
        $unwind: "$product"
    },
    {
        $group: {
            _id: "$product.category",
            revenue: {
                $sum: {
                    $multiply: ["$items.price", "$items.qty"]
                }
            }
        }
    },
    {
        $project: {
            _id: 0,
            category: "$_id",
            revenue: 1
        }
    },
    {
        $sort: {
            revenue: -1
        }
    }
]).forEach(printjson);


// TASK 18: Average order value by customer state

db.orders.aggregate([
    {
        $match: {
            status: { $ne: "cancelled" }
        }
    },
    {
        $lookup: {
            from: "customers",
            localField: "customerId",
            foreignField: "_id",
            as: "customer"
        }
    },
    {
        $unwind: "$customer"
    },
    {
        $group: {
            _id: "$customer.state",
            averageOrderValue: {
                $avg: "$total"
            }
        }
    },
    {
        $project: {
            _id: 0,
            state: "$_id",
            averageOrderValue: {
                $round: ["$averageOrderValue", 2]
            }
        }
    },
    {
        $sort: {
            averageOrderValue: -1
        }
    }
]).forEach(printjson);


// TASK 19: Customers who never placed an order

db.customers.aggregate([
    {
        $lookup: {
            from: "orders",
            localField: "_id",
            foreignField: "customerId",
            as: "orders"
        }
    },
    {
        $match: {
            orders: { $eq: [] }
        }
    },
    {
        $project: {
            _id: 0,
            name: 1,
            email: 1
        }
    }
]).forEach(printjson);