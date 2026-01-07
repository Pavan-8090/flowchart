FLOWCHART BUILDER - COMPLETE SETUP GUIDE

BACKEND SETUP:
1. Navigate to server directory: cd server
2. Install dependencies: npm install
3. Create .env file with:
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/flowchart
   JWT_SECRET=your_super_secret_jwt_key_change_this
   JWT_EXPIRE=7d
   NODE_ENV=development
   CLIENT_URL=http://localhost:3000
4. Make sure MongoDB is running
5. Start server: npm run dev (or npm start)

FRONTEND SETUP:
1. Navigate to root directory
2. Install dependencies: npm install
3. Create .env file with:
   REACT_APP_API_URL=http://localhost:5000/api
4. Start React app: npm start

FEATURES IMPLEMENTED:
- User authentication (register/login)
- Flowchart CRUD operations
- Real-time collaboration (WebSocket)
- Export to PNG, SVG, PDF
- Enhanced text formatting
- Multiple shape categories
- Properties panel with advanced options
- Save/load from cloud
- Undo/redo
- Zoom/pan
- Connection drawing

TECHNOLOGY STACK:
Backend: Node.js, Express, MongoDB, Socket.io
Frontend: React, Context API, Socket.io-client






