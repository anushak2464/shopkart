1. Orders copy price , sku and name into each item instead of only storing productId . Why? What would break if they did not?
      
      We store product details as a snapshot to preserve the original purchase information.
If a product's price or name changes later, existing orders should still show the details from the time of purchase.
If we stored only productId, order history and reports could show the latest product details instead of the original values.
This could cause incorrect billing information and inaccurate revenue reports.

2. We want product reviews (rating, comment, customer, date). A popular product may get thousands. Would you embed them in products or use a separate collection? Why?

I would store reviews in a separate collection because a popular product may have thousands of reviews.
Embedding all reviews inside a product document would make it grow continuously and could approach MongoDB's 16 MB document size limit.
A separate collection allows reviews to be queried, paginated, and indexed independently.
Each review can reference the product and customer using their ObjectIds.


3. Which indexes would you add for the endpoints you built? Name the query each one 
serves.
      
customers.email unique index – supports customer lookup by email and prevents duplicate email addresses.

products.sku unique index – supports product lookup by SKU and prevents duplicate SKUs.

orders.orderNo unique index – supports order number lookup and prevents duplicate order numbers.

orders.customerId + createdAt index – supports fetching a customer's orders sorted newest first.

products.category + price + isActive index – supports active product filtering by category and price.

orders.items.productId index – supports aggregation/report queries grouping order items by product.