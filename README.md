# Camera-First Expense Tracker Backend

This is the Node.js/Express backend for a camera-first expense tracker mobile app. It provides REST APIs for authentication, expense management, and receipt image uploads.

## Features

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

## Architecture Decisions

- **Express**: Lightweight and fast to set up for MVP routing.
- **Firestore**: NoSQL document structure fits the flexible expense data model perfectly.
- **JWT**: Stateless, scalable authentication ideal for mobile clients.
- **Cloudinary & Multer**: Handles multipart receipt image uploads and cloud storage directly from the API.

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
│   ├── expenseRoutes.js
│   └── userRoutes.js
├── controllers/
│   ├── authController.js
│   ├── expenseController.js
│   └── userController.js
├── services/
│   ├── authService.js
│   ├── expenseService.js
│   ├── userService.js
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
  "profileImageUrl": "https://... (optional)",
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

### User Profile

#### `GET /api/user/profile`

- Protected route
- Returns the current logged-in user's profile information (excluding password)

#### `POST /api/user/profile/image`

- Protected route
- Accepts multipart form-data
- Uploads and updates the user's profile image

Fields:

- `profileImage` (file)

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

This is useful because it provides a safety net against accidental deletions and maintains historical integrity for analytics.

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

## Deployment Considerations

When deploying to a production environment (e.g., Render, Heroku, DigitalOcean):

### Environment Variables
Set the required environment variables in your provider's dashboard. 
*Note:* Ensure the `FIREBASE_PRIVATE_KEY` correctly parses newline (`\n`) characters to prevent startup crashes. Use a strong, randomly generated string for `JWT_SECRET`.

### Process Management
For VPS deployments, use a process manager like PM2 (`npm install -g pm2`) to keep the service running. PaaS providers typically handle process management automatically. Ensure your `package.json` uses the standard start script:
```json
"scripts": {
  "start": "node server.js"
}
```

### Security Recommendations
If you are running this in a real production environment, definitely lock it down a bit more:
- Use `express-rate-limit` on auth endpoints to prevent brute-force attacks.
- Add `helmet` for secure HTTP headers.
- Restrict CORS configuration to your specific client origins.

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

### Get User Profile

```bash
curl --location "http://localhost:3000/api/user/profile" \
  --header "Authorization: Bearer YOUR_TOKEN"
```

### Upload Profile Image

```bash
curl --location "http://localhost:3000/api/user/profile/image" \
  --header "Authorization: Bearer YOUR_TOKEN" \
  --form "profileImage=@/absolute/path/to/profile.jpg"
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

## Future Roadmap

The core backend features are complete. The next focus areas for the overall system are on the Flutter client side:

- Camera-first capture flow
- Local persistence and caching
- Synced expense list
- Delete with confirmation dialogs
- Optional summary and search improvements
