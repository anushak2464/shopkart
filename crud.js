db=db.getSiblingDB("shopkart");
const customer = {
                   name:"Anusha", 
                   email:"anushababu84@gmail.com",
                   city:"Kannur",
                   state:"Kerala",
                   tags: ["intern"],
                   joinedAt:new Date()
                };
const result = db.customers.insertOne(customer);
printjson(result);                


const products = [
      {sku:"STA-026",category:"Stationery"},
      {sku:"STA-027",category:"Stationery"},
      {sku:"STA-028",category:"Stationery"}
     ];
const result2 = db.products.insertMany(products);
printjson(result2);     


const result3 = db.products.updateMany(
                {category:"Accessories"},
                {$mul: {price: 1.1} }
            );
print("modified count: " + result3.modifiedCount);
printjson(db.products.find(
           {category:"Accessories"},
           {_id:0,sku:1,price:1}   
        ).toArray()
    );   
    
    
const orderUpdate = {
    $set:{
         status:"shipped",
         shippedAt: new Date()
    }
}    
const firstorderResult = db.orders.updateOne(
    {orderNO: "SK-10010",status:"pending"},
    orderUpdate
);
print("first update:");
printjson(firstorderResult);
const secondorderResult = db.orders.updateOne(
    {orderNo:"SK-10010", status: "pending"},
    orderUpdate
);
print("Second Update:");
printjson(secondOrderResult);


const firstVipResult = db.customers.updateOne(
    { email: "anjali.menon@example.com" },
    { $addToSet: { tags: "vip" } }
);
print("First Modified Count:", firstVipResult.modifiedCount);
const secondVipResult = db.customers.updateOne(
    { email: "anjali.menon@example.com" },
    { $addToSet: { tags: "vip" } }
);
print("Second Modified Count:", secondVipResult.modifiedCount);


const deleteResult = db.products.deleteMany({
    active: false,
    stock: 0
});
print("Deleted Count:", deleteResult.deletedCount);