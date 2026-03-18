# Real Estate Admin Panel - MERN Stack

A comprehensive Real Estate Admin Panel built with MongoDB, Express, React, and Node.js.

## Features

- 🔐 **Secure Authentication** - JWT-based admin login
- 📊 **Dashboard** - Real-time statistics and overview
- 🏢 **Property Types Management** - CRUD operations for property types
- 🏠 **Properties Management** - Full property management with image upload
- 👤 **Owners Management** - Owner registration and management
- 🏘️ **Tenants Management** - Tenant tracking and management
- 🤝 **Deals Management** - Deal tracking and status management
- 📈 **Reports** - Date range filtered reports with PDF/Excel export
- 📱 **Responsive Design** - Works on all devices

## Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB (Mongoose)
- JWT Authentication
- Multer (File Upload)
- Express Validator

### Frontend
- React 18
- React Router DOM
- Axios
- React Icons
- React Toastify
- jsPDF (PDF Export)
- XLSX (Excel Export)

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file in backend directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/realestate_admin
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=development
```

4. Start the server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## Default Admin Credentials

**Note:** You need to create an admin user first. You can do this by:

1. Using MongoDB Compass or mongo shell
2. Inserting a document in the `admins` collection:

```javascript
{
  "username": "admin",
  "password": "admin123", // Will be hashed automatically
  "email": "admin@example.com",
  "fullName": "Admin User"
}
```

Or use a script to create the admin user (see below).

## Creating Admin User

Create a file `backend/scripts/createAdmin.js`:

```javascript
const mongoose = require('mongoose');
const Admin = require('../models/Admin');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/realestate_admin')
  .then(async () => {
    const admin = new Admin({
      username: 'admin',
      password: 'admin123',
      email: 'admin@example.com',
      fullName: 'Admin User'
    });
    await admin.save();
    console.log('Admin user created successfully!');
    console.log('Username: admin');
    console.log('Password: admin123');
    process.exit(0);
  })
  .catch(err => {
    console.error('Error:', err);
    process.exit(1);
  });
```

Run it with:
```bash
node backend/scripts/createAdmin.js
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - Admin login
- `GET /api/auth/me` - Get current admin
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/change-password` - Change password
- `POST /api/auth/upload-profile-image` - Upload profile image

### Property Types
- `GET /api/property-types` - Get all property types (paginated)
- `POST /api/property-types` - Create property type
- `PUT /api/property-types/:id` - Update property type
- `DELETE /api/property-types/:id` - Delete property type

### Properties
- `GET /api/properties` - Get all properties (paginated)
- `POST /api/properties` - Create property
- `PUT /api/properties/:id` - Update property
- `DELETE /api/properties/:id` - Delete property

### Owners
- `GET /api/owners` - Get all owners (paginated)
- `POST /api/owners` - Create owner
- `PUT /api/owners/:id` - Update owner
- `DELETE /api/owners/:id` - Delete owner

### Tenants
- `GET /api/tenants` - Get all tenants (paginated)
- `POST /api/tenants` - Create tenant
- `PUT /api/tenants/:id` - Update tenant
- `DELETE /api/tenants/:id` - Delete tenant

### Deals
- `GET /api/deals` - Get all deals (paginated)
- `POST /api/deals` - Create deal
- `PUT /api/deals/:id` - Update deal
- `DELETE /api/deals/:id` - Delete deal

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics

### Reports
- `GET /api/reports?fromDate=YYYY-MM-DD&toDate=YYYY-MM-DD` - Get report data

## Project Structure

```
real-estate-admin/
├── backend/
│   ├── models/          # MongoDB schemas
│   ├── routes/          # API routes
│   ├── middleware/      # Auth & upload middleware
│   ├── uploads/         # Uploaded images
│   └── server.js        # Express server
├── frontend/
│   ├── public/          # Public assets
│   └── src/
│       ├── components/  # React components
│       ├── pages/       # Page components
│       ├── context/     # React context
│       └── utils/       # Utility functions
└── README.md
```

## Features Details

### Authentication
- Secure JWT-based authentication
- Protected routes
- Profile management
- Password change functionality
- Profile image upload

### Dashboard
- Real-time statistics
- Auto-refresh every 30 seconds
- Summary cards for key metrics

### Property Types
- CRUD operations
- Status management (Active/Inactive)
- Property count tracking

### Properties
- Full CRUD operations
- Multiple image upload
- Property type and owner linking
- Status tracking (Available/Rented/Sold)

### Owners
- Owner registration
- Property count tracking
- Contact information management

### Tenants
- Tenant registration
- Property assignment
- Status tracking (Paid/Inactive)

### Deals
- Deal creation and management
- Multiple deal types (Rent/Sale)
- Payment method tracking
- Status management (Pending/Completed/Cancelled)

### Reports
- Date range filtering
- Comprehensive statistics
- PDF export
- Excel export

## Development

### Backend Development
```bash
cd backend
npm run dev  # Uses nodemon for auto-restart
```

### Frontend Development
```bash
cd frontend
npm start  # Runs on http://localhost:3000
```

## Production Build

### Frontend Build
```bash
cd frontend
npm run build
```

The build folder will contain the production-ready React app.

## Security Notes

- Change JWT_SECRET in production
- Use environment variables for sensitive data
- Implement rate limiting in production
- Use HTTPS in production
- Validate all user inputs
- Sanitize file uploads

## License

This project is open source and available under the MIT License.
