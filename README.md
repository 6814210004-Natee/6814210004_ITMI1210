# Shop Management System

A simple **Shop Management System** built using **Node.js, Express, MongoDB, and Mongoose**.
The system allows management of **members, employees, products, sales transactions, and reports**.

This project was developed as part of a coursework assignment.

---

# Features

## Member Management

* Register new members
* Edit member information
* Delete members
* View member list

## Employee Management

* Add employees
* Edit employee information
* Delete employees
* Optional role system (Admin / Employee)

## Product Management

* Add new products
* Edit product information
* Delete products
* Upload product images
* Manage product stock

## Sales Management

* Create sales transactions
* Select products and quantity
* Calculate total price automatically
* Record payment method

## Payment Management

* Track payment methods
* View payment summary

## Reports

### Sales Report

* View sales transactions
* Filter by date
* Print report

### Payment Report

* View total payments by method
* Filter by date range

### Product Analysis

* Analyze product sales
* Identify best selling products

---

# Technologies Used

* **Node.js**
* **Express.js**
* **MongoDB**
* **Mongoose**
* **EJS Template Engine**
* **Bootstrap**
* **bcrypt** (password hashing)
* **express-session** (session authentication)
* **multer** (image upload)

---

# Project Structure

```
project-folder
│
├── models
│   ├── Member.js
│   ├── Employee.js
│   ├── Product.js
│   └── Sale.js
│
├── routes
│   ├── employee.js
│   ├── myrouter.js
│   ├── order.js
│   └── payment.js
│
├── views
│   ├── members
│   ├── employees
│   ├── products
│   ├── reports
│   └── partials
│
├── public
│   ├── css
│   ├── images
│   └── js
│
├── app.js
├── package.json
└── README.md
```

---

# Installation

1. Clone the repository

```
git clone https://github.com/6814210004-Natee/shop-management-system.git
```

2. Navigate to the project folder

```
cd shop-management-system
```

3. Install dependencies

```
npm install
```

4. Start MongoDB

Make sure MongoDB is running locally.

```
mongod
```

5. Run the application

```
npm start
```

---

# Environment Setup

Create a `.env` file in the root directory.

Example:

```
PORT=8080
MONGO_URI=mongodb://127.0.0.1:27017/shopdb
SESSION_SECRET=secretkey
```

---

# Default System Roles

| Role     | Description                          |
| -------- | ------------------------------------ |
| Admin    | Full system access                   |
| Employee | Limited access to sales and products |

---

# Future Improvements

* Dashboard analytics
* Chart visualization
* Export reports to PDF
* Inventory alerts
* Promotion / discount system

---

# License

This project is for **educational purposes only**.

---

# Author

Developed by **Natee**
