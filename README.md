 # CocoCraft

 CocoCraft is a full-stack ecommerce experience for handcrafted coconut-shell products. The frontend is a React + Tailwind storefront with cart and checkout, and the backend is a FastAPI service backed by MongoDB.

 ## Features
 - Product catalog with categories, search, and featured items
 - Cart and checkout flow (WhatsApp-friendly order payload)
 - Admin login with token-based access for product and order management
 - Seeded product data on first backend run

 ## Tech Stack
 - Frontend: React, CRACO, Tailwind CSS, Radix UI
 - Backend: FastAPI, Motor (MongoDB), Pydantic
 - Database: MongoDB

 ## Project Structure
 - backend: FastAPI API and MongoDB integration
 - frontend: React client app

 ## Environment Variables
 Create a backend/.env file:

 ```env
 MONGO_URL=mongodb://localhost:27017
 DB_NAME=cococraft
 CORS_ORIGINS=http://localhost:3000
 ADMIN_USERNAME=<your_username>
 ADMIN_PASSWORD=<your_password>
 WHATSAPP_NUMBER=xxxxxxxxxxx
 HOST=0.0.0.0
 PORT=8000
 ```

 Create a frontend/.env file:

 ```env
 REACT_APP_BACKEND_URL=http://localhost:8000
 ```

 ## Run Locally

 ### Backend
 From the repository root:

 ```bash
 cd backend
 python -m venv .venv
 .venv\Scripts\activate
 pip install -r requirements.txt
 uvicorn server:app --reload --host 0.0.0.0 --port 8000
 ```

 ### Frontend
 From the repository root:

 ```bash
 cd frontend
 yarn install
 yarn start
 ```

 Open http://localhost:3000 in your browser.

 ## API Notes
 - Base URL: http://localhost:8000/api
 - Admin login: POST /api/admin/login (returns bearer token)
 - Token is stored in localStorage by the frontend as cc_admin_token
