# Quick Start Guide

## Prerequisites
- Node.js (v14+) installed
- MongoDB running locally or MongoDB Atlas account

## Step 1: Setup Backend

1. Open terminal in the project root
2. Navigate to backend:
   ```bash
   cd backend
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Create `.env` file in backend folder:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/realestate_admin
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   NODE_ENV=development
   ```

5. Create admin user:
   ```bash
   node scripts/createAdmin.js
   ```

6. Start backend server:
   ```bash
   npm run dev
   ```

   Backend will run on `http://localhost:5000`

## Step 2: Setup Frontend

1. Open a NEW terminal window
2. Navigate to frontend:
   ```bash
   cd frontend
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Start frontend:
   ```bash
   npm start
   ```

   Frontend will run on `http://localhost:3000`

## Step 3: Login

1. Open browser and go to `http://localhost:3000`
2. Login with:
   - **Username:** `admin`
   - **Password:** `admin123`

## Troubleshooting

### MongoDB Connection Error
- Make sure MongoDB is running
- Check MongoDB URI in `.env` file
- For MongoDB Atlas, use connection string format:
  ```
  MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/realestate_admin
  ```

### Port Already in Use
- Change PORT in backend `.env` file
- Update frontend API URL in `src/utils/api.js` if needed

### Admin User Creation Failed
- Make sure MongoDB is running
- Check MongoDB connection string
- Try running the script again

### Frontend Can't Connect to Backend
- Make sure backend is running on port 5000
- Check CORS settings in backend
- Verify API URL in `frontend/src/utils/api.js`

## Next Steps

1. Explore the dashboard
2. Add property types
3. Register owners
4. Add properties
5. Register tenants
6. Create deals
7. Generate reports

Enjoy your Real Estate Admin Panel! 🏠
