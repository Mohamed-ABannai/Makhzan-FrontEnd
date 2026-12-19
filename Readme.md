# Makhzan ERP Frontend

## Logo

<img src="src/assets/images/Makhzan-erp.png" alt="Makhzan ERP Logo" width="200" />

## Overview

Makhzan is a full-stack MERN internal management dashboard built for wholesale businesses that purchase stock from suppliers and sell in bulk to retail shops. It replaces manual spreadsheets with a centralized, role-controlled platform for managing suppliers, product categories, warehouse inventory, retail shop accounts, and multi-item paid sales invoices—automatically updating stock levels in real time and preventing overselling.

## Live Application

- **Frontend:** [Deployed Frontend](404)
- **Backend API:** [Deployed Backend](404)
- **Backend Repository:** [Backend GitHub Repository](https://github.com/Mohamed-ABannai/Makhzan-BACKEND)

## Screenshots

### Sign In Page

Allows administrators and staff members to sign in using their username and password to access their respective dashboards.

![Sign In Page](src/assets/ReadmeImages/sign-in-page.png)

### Admin Dashboard Page

Provides administrators with an overview of sales revenue, inventory valuation, business statistics, interactive charts, recent invoices, stock alerts and quick access to management tools.

<p align="center">
  <img src="src/assets/ReadmeImages/admin-dashboard-overview.png" alt="Admin Dashboard Overview" width="49%" />
  <img src="src/assets/ReadmeImages/admin-dashboard-analytics.png" alt="Admin Dashboard Analytics" width="49%" />
</p>

### Staff Dashboard Page

Provides staff members with an overview of daily invoices, total products, registered customers, recent transactions and low-stock alerts, with quick access to invoice creation and customer registration.

![Staff Dashboard Page](src/assets/ReadmeImages/staff-dashboard-page.png)

### Categories Page

Allows administrators to create, edit and delete product categories, while staff members can view and search categories by name, code or description.

![Categories Page](src/assets/ReadmeImages/categories-page.png)

#### Add Category

Allows administrators to create new product categories by entering a category name, code and description.

![Add Category](src/assets/ReadmeImages/add-category.png)

#### Edit Category

Allows administrators to update existing category information to maintain accurate product organization.

![Edit Category](src/assets/ReadmeImages/edit-category.png)

### Inventory Page

Allows administrators to manage products, pricing and stock levels, while staff members can view available products and selling prices. Includes product search, category filters and stock status indicators.

![Inventory Page](src/assets/ReadmeImages/inventory-page.png)

#### Add Product

Allows administrators to add new products with images, categories, suppliers, pricing, stock quantities and minimum stock levels. A unique SKU is automatically generated based on the selected category.

![Add Product](src/assets/ReadmeImages/add-product.png)

#### Edit Product

Allows administrators to update product information, images, pricing and stock levels, with automatic calculation of estimated profit per unit.

![Edit Product](src/assets/ReadmeImages/edit-product.png)

### Invoices Page

Allows administrators and staff members to create invoices, track sales transactions, monitor daily and total sales, and search or filter invoices by date.

![Invoices Page](src/assets/ReadmeImages/invoices-page.png)

#### Create Invoice

Allows users to select a customer, add multiple products and specify quantities. The system automatically calculates invoice totals, validates available stock and deducts sold quantities from inventory upon successful invoice creation.

![Create Invoice](src/assets/ReadmeImages/create-invoice.png)

#### Invoice Details

Displays customer information, invoice details, purchased products, unit prices, quantities and total amounts in BHD. Users can print invoices or download them as PDF files.

![Invoice Details](src/assets/ReadmeImages/invoice-details.png)

### Customers Page

Allows administrators and staff members to add, edit and search retail shop records. Only administrators can delete customer records.

![Customers Page](src/assets/ReadmeImages/customers-page.png)

#### Add Customer

Allows users to register new retail shops by entering the shop name, contact name, phone number and address.

![Add Customer](src/assets/ReadmeImages/add-customer.png)

#### Edit Customer

Allows users to update existing customer information to maintain accurate contact and retail shop records.

![Edit Customer](src/assets/ReadmeImages/edit-customer.png)

### Suppliers Page

Allows administrators to add, edit and delete supplier records, while staff members can view and search supplier information.

![Suppliers Page](src/assets/ReadmeImages/suppliers-page.png)

#### Add Supplier

Allows administrators to register new suppliers by entering the supplier name, phone number, email address and location.

![Add Supplier](src/assets/ReadmeImages/add-supplier.png)

#### Edit Supplier

Allows administrators to update existing supplier information to maintain accurate contact and business records.

![Edit Supplier](src/assets/ReadmeImages/edit-supplier.png)

### Staff Management Page

Allows administrators to create, edit, delete and search staff accounts, manage profile images and automatically send login credentials to newly registered staff members via email.

![Staff Management Page](src/assets/ReadmeImages/staff-management-page.png)

### 404 Page Not Found

Displays a custom error page when users attempt to access an invalid or non-existent route, while keeping the sidebar available for authenticated users.

![404 Page Not Found](src/assets/ReadmeImages/404-page-not-found.png)

## Technologies Used

- React
- React DOM
- Vite
- React Router
- JavaScript
- HTML5
- CSS3
- Axios
- Lucide React
- Recharts
- html2pdf.js
- ESLint

## Features

- User authentication using JSON Web Tokens (JWT).
- Protected routes with role-based access control.
- Separate dashboards for administrators and staff members.
- Interactive charts for sales performance and inventory status.
- Dashboard statistics and business performance monitoring.
- Supplier management.
- Product category management.
- Inventory management with product image uploads.
- Automatic SKU generation for inventory products.
- Low-stock and out-of-stock alerts.
- Customer and retail shop management.
- Staff account management with profile image uploads.
- Automated welcome emails when creating staff accounts.
- Multi-item sales invoice creation.
- Automatic invoice total calculation.
- Automatic stock deduction after invoice creation.
- Stock validation to prevent overselling.
- Invoice history and detailed invoice viewing.
- Invoice printing and PDF downloading.
- Search and filtering functionality.
- Form validation and error handling.
- Custom 404 Page Not Found.

## Project Structure

```text
src/
├── assets/
│   ├── images/
│   └── ReadmeImages/
├── components/
│   └── Sidebar.jsx
├── pages/
│   ├── AdminDashboard.jsx
│   ├── CategoriesPage.jsx
│   ├── CreateInvoicePage.jsx
│   ├── CustomersPage.jsx
│   ├── Dashboard.jsx
│   ├── InventoryPage.jsx
│   ├── InvoiceDetailsPage.jsx
│   ├── InvoicesPage.jsx
│   ├── NotFoundPages.jsx
│   ├── SigninPage.jsx
│   ├── StaffDashboard.jsx
│   ├── StaffPage.jsx
│   └── SuppliersPage.jsx
├── services/
│   ├── api.js
│   ├── authService.js
│   ├── categoryService.js
│   ├── customerService.js
│   ├── inventoryService.js
│   ├── invoiceService.js
│   ├── supplierService.js
│   └── userService.js
├── styles/
│   ├── AdminDashboard.css
│   ├── CategoriesPage.css
│   ├── CreateInvoicePage.css
│   ├── CustomersPage.css
│   ├── InventoryPage.css
│   ├── InvoiceDetailsPage.css
│   ├── InvoicesPage.css
│   ├── NotFoundPage.css
│   ├── Sidebar.css
│   ├── SigninPage.css
│   ├── StaffDashboard.css
│   ├── StaffPage.css
│   └── SuppliersPage.css
├── App.css
├── App.jsx
├── index.css
└── main.jsx
```

## Getting Started

### Prerequisites

Install the following before running the project:

- Node.js


The [Makhzan Backend API](https://github.com/Mohamed-ABannai/Makhzan-BACKEND) must be running before starting the frontend application.

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/Mohamed-ABannai/Makhzan-FrontEnd
cd Makhzan-FrontEnd
```

### 2. Install dependencies

```bash
npm install
```

### 3. Create the environment file

Create a `.env` file in the root directory:

```env
VITE_BACK_END_SERVER_URL=http://localhost:3000/api
```

### 4. Start the development server

```bash
npm run dev
```

Go to:

```text
http://localhost:5173
```

## Application Routes

| Route | Page | Access |
| ----- | ---- | ------ |
| `/` | Redirect to Dashboard or Sign In | Public |
| `/sign-in` | Sign In Page | Guest |
| `/dashboard` | Admin or Staff Dashboard | Admin and Staff |
| `/categories` | Categories Management | Admin and Staff |
| `/inventory` | Inventory Management | Admin and Staff |
| `/invoices` | Invoices List | Admin and Staff |
| `/invoices/new` | Create Invoice | Admin and Staff |
| `/invoices/:id` | Invoice Details | Admin and Staff |
| `/customers` | Customers Management | Admin and Staff |
| `/suppliers` | Suppliers Management | Admin and Staff |
| `/staff` | Staff Management | Admin Only |
| `*` | 404 Page Not Found | Public |

## User Stories

- As a user, I want to sign in using my username and password so that I can access my workspace.
- As a user, I want to sign out so that I can protect my account from unauthorized access.
- As an administrator, I want to view business statistics and sales analytics so that I can monitor business performance.
- As an administrator, I want to create, update and delete staff accounts so that I can manage employee access.
- As an administrator, I want newly created staff members to receive their login credentials by email so that they can access the system.
- As an administrator, I want to manage suppliers so that I can maintain accurate supplier information.
- As an administrator, I want to manage product categories so that I can organize warehouse inventory.
- As an administrator, I want to add, update and delete inventory products so that I can maintain accurate stock records.
- As an administrator, I want to view product cost prices and inventory valuation so that I can monitor business costs.
- As an administrator, I want to identify low-stock and out-of-stock products so that I can plan restocking.
- As a staff member, I want to access a dashboard relevant to my responsibilities so that I can complete my daily tasks.
- As a staff member, I want to view available products and selling prices so that I can assist customers.
- As a staff member, I want to view supplier and category information so that I can identify product details.
- As a user, I want to add and update customer information so that I can maintain accurate retail shop records.
- As a user, I want to search for products and customers so that I can find information quickly.
- As a user, I want to create invoices containing multiple products so that I can record bulk sales.
- As a user, I want invoice totals to be calculated automatically so that I can avoid manual calculation errors.
- As a user, I want the system to prevent selling more than the available stock so that I can avoid overselling.
- As a user, I want inventory quantities to update automatically after creating an invoice so that stock records remain accurate.
- As a user, I want to view previous invoices and their details so that I can review sales transactions.
- As a user, I want to print and download invoices as PDF files so that I can provide customers with copies of their purchases.

## Future Enhancements

- Automated email notifications for low-stock and out-of-stock products.
- Barcode scanning for faster inventory management and invoice creation.
- Purchase order management to track stock purchases from suppliers.
- Advanced financial reports for sales, expenses and profit analysis.
- Multi-warehouse support to manage inventory across multiple locations.

## Team Members

| Name | GitHub |
| ---- | ------ |
| Mohamed Abdulla | [Mohamed-ABannai](https://github.com/Mohamed-ABannai) |
| Amir | [amirAlsharabi](https://github.com/amirAlsharabi) |

## Credits

Special thanks to our instructor, Omer Kaml, and the supporting instructors at General Assembly for their guidance, support and encouragement throughout this project.
