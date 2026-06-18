# Stock Broker Client Web Dashboard

A real-time stock subscription dashboard built with React, Node.js, Express, MongoDB, and WebSocket.

**Live Demo**: [https://assignment-gold-ten.vercel.app](https://assignment-gold-ten.vercel.app)

## Features

- **User Authentication**: Secure login and registration system with JWT using email
- **Stock Subscriptions**: Subscribe to supported stocks via ticker code (GOOG, TSLA, AMZN, META, NVDA)
- **Real-time Price Updates**: Stock prices update every second without refreshing the dashboard using WebSocket
- **Multi-user Support**: Multiple users can subscribe to different stocks and see their dashboards update asynchronously
- **Random Price Generation**: Stock prices are updated using a random number generator every second
- **Beautiful UI**: Modern, responsive design with Tailwind CSS

## Requirements Implementation

This project implements the following requirements:

1. **User Login via Email**: Users can register and login using their email address
2. **Stock Subscriptions**: Users can subscribe to supported stocks using ticker codes (GOOG, TSLA, AMZN, META, NVDA)
3. **Real-time Updates**: Stock prices update without refreshing the dashboard using WebSocket
4. **Multi-user Async Updates**: Multiple users can subscribe to different stocks and their dashboards update asynchronously
5. **Random Price Generator**: Stock prices are updated every second using a random number generator

## Tech Stack

### Frontend
- React 18
- React Router DOM
- Tailwind CSS
- Socket.io Client (WebSocket)
- Lucide React (icons)
- Axios (API client)

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- Socket.io (WebSocket server)
- JWT (authentication)
- bcryptjs (password hashing)
- CORS

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

## Installation

### 1. Clone the Repository

```bash
cd Assignment
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Configure environment variables in `.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/stock-broker
JWT_SECRET=your_jwt_secret_key_here_change_in_production
NODE_ENV=development
```

### 3. Frontend Setup

Navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

### 4. MongoDB Setup

Make sure MongoDB is running locally on port 27017, or update the `MONGODB_URI` in the backend `.env` file to use your MongoDB connection string.

## Running the Application

### Start MongoDB

Make sure your MongoDB server is running:

```bash
# On Windows
net start MongoDB

# Or if using MongoDB Atlas, ensure your connection string is correct in .env
```

### Start Backend

From the backend directory:

```bash
cd backend
npm start
```

The backend will run on `http://localhost:5000` with WebSocket enabled

### Initialize Supported Stocks

To initialize the database with the supported stocks:

```bash
curl -X POST http://localhost:5000/api/stocks/initialize
```

Or use Postman/any API client to send a POST request to `http://localhost:5000/api/stocks/initialize`

This will initialize the 5 supported stocks: GOOG, TSLA, AMZN, META, NVDA

### Start Frontend

From the frontend directory (in a new terminal):

```bash
cd frontend
npm start
```

The frontend will run on `http://localhost:3000`

## Usage

### 1. Register an Account

- Open `http://localhost:3000` in your browser
- Click "Sign up" to create a new account
- Enter your username, email, and password
- Email is used for login authentication

### 2. Subscribe to Stocks

- Navigate to the "Subscriptions" page
- Choose from the 5 supported stocks: GOOG, TSLA, AMZN, META, NVDA
- Click "Subscribe" to add stocks to your subscriptions
- Subscribed stocks will show on your dashboard with real-time updates

### 3. View Real-time Dashboard

- Go to the "Dashboard" page
- See real-time stock prices for your subscribed stocks
- Prices update every second automatically without refreshing
- The last update time is displayed

### 4. Test Multi-user Support

- Open the application in multiple browsers or incognito windows
- Register different users with different emails
- Subscribe to different stocks for each user
- Observe that each user's dashboard updates independently with their subscribed stocks

## Supported Stocks

The application supports the following 5 stocks:

- **GOOG** - Alphabet Inc.
- **TSLA** - Tesla Inc.
- **AMZN** - Amazon.com Inc.
- **META** - Meta Platforms Inc.
- **NVDA** - NVIDIA Corp.

## Project Structure

```
Assignment/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Stock.js
│   │   ├── Portfolio.js
│   │   ├── Transaction.js
│   │   └── Watchlist.js (Subscription model)
│   ├── routes/
│   │   ├── auth.js
│   │   ├── stocks.js
│   │   ├── portfolio.js
│   │   ├── transactions.js
│   │   └── watchlist.js (Subscription routes)
│   ├── middleware/
│   │   └── auth.js
│   ├── .env
│   ├── package.json
│   └── server.js (with WebSocket)
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── App.js
│   │   │   ├── Navbar.js
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── Dashboard.js (real-time updates)
│   │   │   └── Subscriptions.js
│   │   ├── api.js (with WebSocket)
│   │   ├── index.js
│   │   └── index.css
│   ├── public/
│   │   └── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── postcss.config.js
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user (using email)
- `GET /api/auth/profile` - Get user profile (protected)

### Stocks
- `GET /api/stocks` - Get all supported stocks (GOOG, TSLA, AMZN, META, NVDA)
- `GET /api/stocks/:symbol` - Get stock by symbol
- `POST /api/stocks/initialize` - Initialize supported stocks

### Subscriptions
- `GET /api/subscriptions` - Get user's subscriptions (protected)
- `POST /api/subscriptions/subscribe` - Subscribe to a stock (protected)
- `DELETE /api/subscriptions/unsubscribe/:symbol` - Unsubscribe from a stock (protected)

### WebSocket Events
- `connect` - Client connects to WebSocket
- `subscribe_stocks` - Client subscribes to stock updates (sends userId)
- `stock_update` - Server broadcasts stock price updates every second

## Environment Variables

### Backend (.env)
- `PORT` - Server port (default: 5000)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `NODE_ENV` - Environment (development/production)

## How Real-time Updates Work

1. **WebSocket Connection**: When a user logs in, the frontend establishes a WebSocket connection to the backend
2. **User Subscription**: The frontend sends the user's ID to subscribe to stock updates
3. **Price Generator**: The backend runs a random price generator every second that updates stock prices
4. **Broadcast Updates**: Updated stock prices are broadcast to all connected clients via WebSocket
5. **Dashboard Update**: The frontend receives the updates and updates the dashboard without page refresh

## Testing Multi-user Support

To test the multi-user async update feature:

1. Open the application in Browser A and register User 1
2. Open the application in Browser B (incognito mode) and register User 2
3. User 1 subscribes to GOOG and TSLA
4. User 2 subscribes to AMZN and META
5. Both users navigate to their Dashboard
6. Observe that:
   - User 1 sees real-time updates for GOOG and TSLA
   - User 2 sees real-time updates for AMZN and META
   - Both dashboards update independently without affecting each other
   - Prices update every second automatically

## Security Features

- Password hashing with bcryptjs
- JWT token authentication
- Protected routes with middleware
- CORS configuration
- Input validation

## Production Deployment

### Environment Variables

Create a `.env` file in both backend and frontend directories based on the `.env.example` files:

**Backend `.env`:**
```env
PORT=5000
NODE_ENV=production
MONGODB_URI=mongodb://your-mongodb-host:27017/stock-broker
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d
CLIENT_URL=https://your-frontend-domain.com
WS_PORT=5000
```

**Frontend `.env`:**
```env
REACT_APP_API_URL=https://your-backend-domain.com/api
REACT_APP_WS_URL=https://your-backend-domain.com
NODE_ENV=production
```

### Deployment Steps

#### 1. Backend Deployment

**Option A: Deploy to a VPS (DigitalOcean, AWS, etc.)**

```bash
# SSH into your server
ssh user@your-server-ip

# Clone the repository
git clone your-repo-url
cd Assignment/backend

# Install dependencies
npm install --production

# Create .env file with production values
cp .env.example .env
# Edit .env with your production values

# Start the server using PM2 (recommended)
npm install -g pm2
pm2 start server.js --name stock-broker-api
pm2 save
pm2 startup
```

**Option B: Deploy to Heroku**

```bash
# Install Heroku CLI
npm install -g heroku

# Login to Heroku
heroku login

# Create a new app
heroku create your-app-name

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set MONGODB_URI=mongodb://your-mongodb-host:27017/stock-broker
heroku config:set JWT_SECRET=your_secret_key
heroku config:set CLIENT_URL=https://your-app-name.herokuapp.com

# Deploy
git push heroku main
```

**Option C: Deploy to Railway/Render**

- Connect your GitHub repository
- Set environment variables in the dashboard
- Deploy automatically on push

#### 2. Frontend Deployment

**Option A: Deploy to Netlify/Vercel**

```bash
# Build the frontend
cd frontend
npm run build

# Deploy to Netlify
npm install -g netlify-cli
netlify deploy --prod --dir=build

# Or deploy to Vercel
npm install -g vercel
vercel --prod
```

**Option B: Deploy to the same VPS**

```bash
# Build the frontend
cd frontend
npm run build

# Serve using nginx or serve
npm install -g serve
serve -s build -l 3000

# Or configure nginx to serve the build directory
```

#### 3. MongoDB Setup

**Option A: MongoDB Atlas (Recommended for production)**

1. Create a free account at https://www.mongodb.com/cloud/atlas
2. Create a new cluster
3. Create a database user with read/write permissions
4. Whitelist your server IP addresses
5. Get the connection string and update `MONGODB_URI` in backend `.env`

**Option B: Self-hosted MongoDB**

```bash
# Install MongoDB on your server
sudo apt-get install mongodb

# Start MongoDB service
sudo systemctl start mongodb
sudo systemctl enable mongodb

# Update MONGODB_URI in backend .env
MONGODB_URI=mongodb://localhost:27017/stock-broker
```

#### 4. Nginx Configuration (Optional)

If deploying both frontend and backend on the same server:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Frontend
    location / {
        root /path/to/frontend/build;
        try_files $uri $uri/ /index.html;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # WebSocket
    location /socket.io {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Security Best Practices

1. **Use strong JWT secrets**: Generate a secure random string for `JWT_SECRET`
2. **Enable HTTPS**: Use SSL certificates (Let's Encrypt for free)
3. **Rate limiting**: Implement rate limiting on API endpoints
4. **Input validation**: Validate all user inputs
5. **Regular updates**: Keep dependencies updated
6. **Environment variables**: Never commit `.env` files to version control
7. **Database security**: Use strong passwords and restrict access

### Monitoring and Logging

- Use PM2 for process management and monitoring
- Set up log aggregation (e.g., Papertrail, Loggly)
- Monitor server resources (CPU, memory, disk)
- Set up alerts for critical errors
- Use health check endpoint: `https://your-backend-domain.com/health`

### Scaling Considerations

- Use a load balancer for high traffic
- Implement caching (Redis) for frequently accessed data
- Consider using a CDN for static assets
- Scale MongoDB using replica sets or sharding
- Use WebSocket scaling with Redis adapter for Socket.io

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running on the specified port
- Check your MONGODB_URI in the .env file
- Verify MongoDB credentials if using authentication
- Check firewall rules allow MongoDB connections

### WebSocket Connection Issues
- Ensure the backend is running with WebSocket enabled
- Check that the frontend can connect to the backend URL
- Verify CORS settings allow connection from your frontend domain
- Check if reverse proxy (nginx) is configured for WebSocket upgrades

### Frontend Build Issues
- Delete `node_modules` and reinstall: `rm -rf node_modules && npm install`
- Clear npm cache: `npm cache clean --force`
- Check for environment variable issues in build process
- Verify all API URLs are correct for production

### Backend Issues
- Check that all dependencies are installed (including socket.io, helmet)
- Verify environment variables are set correctly
- Check MongoDB connection status
- Ensure WebSocket server is properly initialized
- Check server logs for error messages

### Production-Specific Issues
- Verify NODE_ENV is set to 'production'
- Check that JWT_SECRET is set and secure
- Ensure CLIENT_URL matches your frontend domain
- Verify MongoDB connection string is correct for production
- Check that CORS allows your production frontend domain


