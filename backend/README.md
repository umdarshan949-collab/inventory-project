# Inventory Search & Management System

## Tech Stack
- Node.js
- Express.js
- SQLite
- HTML, CSS, JavaScript

## Features

### Part A (Search API + UI)
- Search products by name (case-insensitive)
- Filter by category
- Filter by price range
- Combine multiple filters
- Display results with "No results found"

### Part B (Database + APIs)
- Add suppliers
- Add inventory items
- Validate supplier existence
- Validate quantity and price
- Fetch inventory
- Group inventory by supplier with total value

## API Endpoints

### Search
GET /search?q=&category=&minPrice=&maxPrice=

### Supplier
POST /supplier

### Inventory
POST /inventory  
GET /inventory  
GET /inventory/grouped  

## How Search Works
- Converts product name and query to lowercase
- Uses partial matching (includes)
- Applies filters sequentially

## Improvement Idea
- Add indexing on supplier_id for faster queries
- Implement pagination for large datasets