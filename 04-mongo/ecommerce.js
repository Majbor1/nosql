use("ecommerce_db");

// 1. Cleanup
db.orders.drop();

// 2. Data Insertion (Embedded Document Model)
db.orders.insertMany([
  {
    order_id: 101,
    order_date: "2026-09-01",
    status: "COMPLETED",
    customer: { full_name: "Alice Smith", country: "USA" },
    items: [
      { product_name: "Laptop", quantity: 1, unit_price: 1200.00 },
      { product_name: "Mouse", quantity: 2, unit_price: 25.00 }
    ]
  },
  {
    order_id: 102,
    order_date: "2026-09-10",
    status: "COMPLETED",
    customer: { full_name: "Alice Smith", country: "USA" },
    items: [
      { product_name: "Monitor", quantity: 1, unit_price: 300.00 }
    ]
  },
  {
    order_id: 103,
    order_date: "2026-09-05",
    status: "COMPLETED",
    customer: { full_name: "Bob Jones", country: "Poland" },
    items: [
      { product_name: "Keyboard", quantity: 1, unit_price: 80.00 },
      { product_name: "Mouse", quantity: 1, unit_price: 25.00 }
    ]
  },
  {
    order_id: 104,
    order_date: "2026-09-12",
    status: "PENDING",
    customer: { full_name: "Bob Jones", country: "Poland" },
    items: [
      { product_name: "Webcam", quantity: 1, unit_price: 60.00 }
    ]
  },
  {
    order_id: 105,
    order_date: "2026-09-08",
    status: "CANCELLED",
    customer: { full_name: "Charlie Brown", country: "Germany" },
    items: [
      { product_name: "Desk Lamp", quantity: 1, unit_price: 45.00 }
    ]
  },
  {
    order_id: 106,
    order_date: "2026-09-11",
    status: "COMPLETED",
    customer: { full_name: "Diana Prince", country: "USA" },
    items: [
      { product_name: "Headphones", quantity: 2, unit_price: 150.00 }
    ]
  }
]);

db.orders.find();

    