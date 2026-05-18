# Camera-First Expense Tracker Backend

This backend powers a camera-first expense tracker mobile app. The goal is to let users sign up, log in, upload receipt images, save expense metadata, and sync their expenses across devices.

## What This Backend Does

- User signup and login with JWT-based authentication
- Protected expense APIs
- Receipt image upload to Cloudinary
- Expense storage in Firebase Firestore
- Soft delete for expenses
- Clean architecture using routes, controllers, services, models, and middleware

## Tech Stack

- `Node.js` and `Express.js` for the REST API
- `Firebase Firestore` as the database
- `Firebase Admin SDK` for secure backend access to Firestore
- `JWT` for authentication
- `bcryptjs` for password hashing
- `multer` for multipart file uploads
- `Cloudinary` for cloud image storage
- `dotenv` for environment configuration

## Why I Chose This Stack

- `Express` keeps the API lightweight and quick to build for an assignment MVP.
- `Firestore` fits well because the data model is simple and document-based.
- `JWT` makes protected mobile API access straightforward.
- `Cloudinary` is a simple way to store receipt images and return display-ready URLs.
- `Multer` handles receipt image upload cleanly before sending the file to cloud storage.

## Project Structure

```text
Camera-First-Expense-Tracker/
├── server.js
├── package.json
├── .env
├── .env.example
├── .gitignore
├── README.md
├── config/
│   └── firebase.js
├── routes/
│   ├── authRoutes.js
│   └── expenseRoutes.js
├── controllers/
│   ├── authController.js
│   └── expenseController.js
├── services/
│   ├── authService.js
│   ├── expenseService.js
│   └── cloudinaryService.js
├── middleware/
│   ├── authMiddleware.js
│   ├── uploadMiddleware.js
│   └── errorMiddleware.js
├── models/
│   ├── userModel.js
│   └── expenseModel.js
├── utils/
│   └── generateToken.js
└── src/
    └── app.js
```

## Architecture

The backend follows a simple layered flow:

`Route -> Controller -> Service -> Firestore / Cloudinary`

### Layer Responsibilities

- `Routes`: define endpoint URLs and connect them to controllers
- `Controllers`: receive the request, validate basic input, and return responses
- `Services`: hold the main business logic
- `Middleware`: handle shared concerns like auth, upload, and errors
- `Models`: keep Firestore document structure consistent
- `Config`: initialize third-party services
- `Utils`: store reusable helpers like JWT generation

## Data Models

### User

```json
{
  "id": "string",
  "email": "string",
  "password": "hashed_password",
  "createdAt": "ISO date string"
}
```

### Expense

```json
{
  "id": "string",
  "userId": "string",
  "amount": 250,
  "category": "Food",
  "note": "Lunch",
  "date": "2026-05-12",
  "imageUrl": "https://...",
  "createdAt": "ISO date string",
  "updatedAt": "ISO date string",
  "deletedAt": null
}
```

## Authentication Flow

1. User signs up or logs in with email and password.
2. Password is hashed using `bcryptjs` before storage.
3. On successful auth, the backend returns a signed JWT.
4. The client sends that token in the `Authorization` header.
5. `authMiddleware` verifies the token before protected routes are allowed.

## Expense Flow

1. User sends expense data with a receipt image using multipart form-data.
2. `multer` reads the uploaded file into memory.
3. The file is uploaded to Cloudinary.
4. Cloudinary returns an image URL.
5. The backend stores expense metadata and the image URL in Firestore.
6. The mobile app can later fetch synced expenses using `GET /api/expenses`.

## API Endpoints

### Auth

#### `POST /api/auth/signup`

Request:

```json
{
  "email": "test@test.com",
  "password": "123456"
}
```

Response:

```json
{
  "token": "jwt_token",
  "user": {
    "id": "123",
    "email": "test@test.com"
  }
}
```

#### `POST /api/auth/login`

Request:

```json
{
  "email": "test@test.com",
  "password": "123456"
}
```

### Expenses

#### `POST /api/expenses`

- Protected route
- Accepts multipart form-data

Fields:

- `amount`
- `category`
- `note`
- `date`
- `receiptImage`

#### `GET /api/expenses`

- Protected route
- Returns all non-deleted expenses for the logged-in user

#### `PUT /api/expenses/:id`

- Protected route
- Accepts multipart form-data
- Updates an existing expense for the logged-in user
- `receiptImage` is optional during edit; if omitted, the old image is kept

#### `DELETE /api/expenses/:id`

- Protected route
- Soft deletes the expense by setting `deletedAt`

## Validation Implemented

- Email and password are required
- Password must be at least 6 characters
- Amount must be a valid positive number
- Category is required
- Date is required
- Receipt image is required for expense creation
- Only image files are accepted by upload middleware

## Soft Delete Strategy

Expenses are not permanently removed from Firestore. Instead, the backend sets:

```json
{
  "deletedAt": "ISO date string"
}
```

This is useful because it is safer, more interview-friendly, and keeps the delete flow professional.

## Local Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create `.env`

Use `.env.example` as the template.

Required variables:

```env
PORT=3000
JWT_SECRET=your_jwt_secret
FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_CLIENT_EMAIL=your_firebase_client_email
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
CLOUDINARY_URL=cloudinary://api_key:api_secret@cloud_name
```

### 3. Run the server

```bash
node server.js
```

Or with nodemon:

```bash
npx nodemon server.js
```

## Example cURL Requests

### Signup

```bash
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"test@test.com\",\"password\":\"123456\"}"
```

### Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"test@test.com\",\"password\":\"123456\"}"
```

### Create Expense

```bash
curl --location "http://localhost:3000/api/expenses" \
  --header "Authorization: Bearer YOUR_TOKEN" \
  --form "amount=250" \
  --form "category=Food" \
  --form "note=Lunch" \
  --form "date=2026-05-12" \
  --form "receiptImage=@/absolute/path/to/receipt.jpg"
```

### Get Expenses

```bash
curl --location "http://localhost:3000/api/expenses" \
  --header "Authorization: Bearer YOUR_TOKEN"
```

### Update Expense

```bash
curl --location --request PUT "http://localhost:3000/api/expenses/EXPENSE_ID" \
  --header "Authorization: Bearer YOUR_TOKEN" \
  --form "amount=300" \
  --form "category=Food" \
  --form "note=Dinner" \
  --form "date=2026-05-18" \
  --form "receiptImage=@/absolute/path/to/new-receipt.jpg"
```

If you want to keep the old receipt image, send the same request without the `receiptImage` field.

### Delete Expense

```bash
curl --location --request DELETE "http://localhost:3000/api/expenses/EXPENSE_ID" \
  --header "Authorization: Bearer YOUR_TOKEN"
```

## Interview Talking Points

### How I approached the backend

I built the backend as a lightweight REST API with clear separation of concerns. I kept the structure simple enough for a 72-hour assignment, but professional enough to show architecture decisions clearly.

### How authentication works

I implemented email-password authentication using Firestore as the user store, `bcryptjs` for password hashing, and `jsonwebtoken` for issuing JWTs. Protected routes use middleware to verify the token and attach the logged-in user to the request.

### How expense creation works

The client sends multipart form-data with the receipt image and expense metadata. `multer` handles the file upload in memory, Cloudinary stores the image, and Firestore stores the expense document with the returned image URL.

### Why I used soft delete

I used soft delete by setting `deletedAt` instead of permanently deleting documents. That keeps the delete flow safer, allows recovery if needed, and is cleaner from a backend design perspective.

### Why this architecture is good for the assignment

The assignment asked for authentication, expense APIs, image storage, and clear architecture. This structure shows that routing, request handling, business logic, and external integrations are separated cleanly without overengineering.

## Short Interview Version

You can say this in the interview:

`For the backend, I used Node.js and Express to build a lightweight REST API. I used Firestore as the database, Cloudinary for storing receipt images, JWT for authentication, bcrypt for password hashing, and multer for multipart image upload. I structured the backend into routes, controllers, services, models, and middleware so the code stays clean and easy to extend. The flow is route to controller to service to Firestore or Cloudinary. I also used soft delete for expenses by setting deletedAt instead of hard deleting documents.`

## Current Status

- Signup completed
- Login completed
- JWT auth completed
- Protected routes completed
- Expense creation completed
- Image upload completed
- Get expenses completed
- Update expense completed
- Delete expense completed

## Next Step

The backend is enough for the assignment MVP. The next focus should be the Flutter app:

- camera-first capture flow
- local persistence
- synced expense list
- delete with confirmation
- optional summary/search improvements
