# Community Forum

A full-stack community forum web app built with React and Node.js.

## Features

- User authentication (register, login, logout)
- Create, edit and delete posts
- Categories and tag filtering
- Search posts by title
- Upvote and downvote posts
- Comment and reply on posts
- User profiles with bio and stats
- Responsive design

## Tech Stack

**Frontend**
- React + Vite
- React Router
- Tailwind CSS
- Axios
- Lucide React icons

**Backend**
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- Bcrypt password hashing

## Getting Started

### Prerequisites
- Node.js v18+
- MongoDB Atlas account

### Setup

1. Clone the repo
   git clone https://github.com/yourusername/community-forum.git
   cd community-forum

2. Setup backend
   cd server
   npm install
   cp .env.example .env
   # Add your MongoDB URI and JWT secret to .env
   npm run dev

3. Setup frontend
   cd client
   npm install
   npm run dev

4. Open http://localhost:5173

## Environment Variables

Create a `.env` file in the server folder:

PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key

## Screenshots

(Add screenshots here)

## License

MIT