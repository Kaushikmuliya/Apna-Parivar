# Apna Parivar Backend - Authentication Setup

## 🚀 Google OAuth + JWT Authentication

This backend uses **Passport.js** with **Google OAuth 2.0** for authentication and **JWT tokens** for session management.

## 📁 Project Structure

```
Backend/
├── config/
│   └── passport.js          # Passport Google OAuth configuration
├── middleware/
│   └── auth.js              # JWT verification & role-based access
├── models/
│   ├── User.js              # User schema
│   ├── Family.js            # Family schema
│   └── Person.js            # Person schema
├── routes/
│   ├── auth.js              # Authentication routes
│   └── families.js          # Family CRUD routes (example)
├── .env                     # Environment variables
└── server.js                # Main server file
```

## 🔧 Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables

Update the `.env` file with your credentials:
- Replace `<db_password>` in `MONGODB_URI` with your actual MongoDB password
- Update `JWT_SECRET` with a strong random string
- Set `CLIENT_URL` to your frontend URL

### 3. Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable **Google+ API**
4. Go to **Credentials** → **Create Credentials** → **OAuth 2.0 Client ID**
5. Add authorized redirect URIs:
   - `http://localhost:5000/auth/google/callback` (development)
   - Your production callback URL

### 4. Start the Server

```bash
node server.js
```

## 🔐 Authentication Flow

### 1. User Login
```
GET http://localhost:5000/auth/google
```
Redirects to Google OAuth consent screen.

### 2. OAuth Callback
After user authorizes, Google redirects to:
```
GET http://localhost:5000/auth/google/callback
```
The backend:
- Finds or creates the user
- Generates a JWT token
- Redirects to frontend with token

### 3. Frontend Token Storage
Frontend receives token via redirect:
```
http://localhost:3000/auth/success?token=<JWT_TOKEN>
```
Store the token in localStorage or sessionStorage:
```javascript
localStorage.setItem('token', token);
```

### 4. Making Authenticated Requests
Include the token in the Authorization header:
```javascript
fetch('http://localhost:5000/api/families', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
})
```

## 📡 API Endpoints

### Authentication Routes (`/auth`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/auth/google` | Initiate Google OAuth | ❌ |
| GET | `/auth/google/callback` | OAuth callback | ❌ |
| GET | `/auth/me` | Get current user | ✅ |
| GET | `/auth/logout` | Logout | ❌ |

### Family Routes (`/api/families`) - Example

| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| GET | `/api/families` | Get all user's families | ✅ | Any |
| POST | `/api/families` | Create new family | ✅ | Any |
| GET | `/api/families/:id` | Get specific family | ✅ | Member |
| PUT | `/api/families/:id` | Update family | ✅ | Editor+ |
| DELETE | `/api/families/:id` | Delete family | ✅ | Admin |

## 🛡️ Middleware Usage

### Protect Routes (JWT Required)
```javascript
const { protect } = require('../middleware/auth');

router.get('/protected-route', protect, (req, res) => {
  // req.user is available here
  res.json({ user: req.user });
});
```

### Role-Based Access Control
```javascript
const { protect, checkFamilyRole } = require('../middleware/auth');

// Requires editor or admin role
router.put('/families/:familyId', protect, checkFamilyRole('editor'), (req, res) => {
  // req.userRole is available here
  res.json({ message: 'Updated' });
});
```

## 🔑 JWT Token Structure

```json
{
  "id": "user_mongodb_id",
  "email": "user@example.com",
  "name": "User Name",
  "iat": 1234567890,
  "exp": 1234567890
}
```

## 🧪 Testing Authentication

### 1. Using Browser
1. Visit `http://localhost:5000/auth/google`
2. Complete Google login
3. Copy token from redirect URL
4. Use token in API requests

### 2. Using Postman
1. Complete login flow in browser
2. Copy JWT token
3. In Postman:
   - Headers → Add `Authorization: Bearer <your_token>`
   - Test protected endpoints

### 3. Using cURL
```bash
# Get current user
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" http://localhost:5000/auth/me

# Create family
curl -X POST http://localhost:5000/api/families \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name": "My Family", "description": "Family tree"}'
```

## 🔒 Security Best Practices

1. **Never commit `.env` file** - Add to `.gitignore`
2. **Use strong JWT_SECRET** - At least 32 characters
3. **HTTPS in production** - Secure token transmission
4. **Token expiration** - Default 7 days, adjust as needed
5. **Refresh tokens** - Consider implementing for better UX

## 📝 Notes

- JWT tokens are stateless (no server-side session storage)
- User info is embedded in the token
- Token verification happens on every protected route
- Role-based access checks family membership dynamically

## 🐛 Troubleshooting

### "Not authorized, no token"
- Ensure Authorization header is set
- Format: `Bearer <token>` (note the space)

### "Token is not valid"
- Check JWT_SECRET matches server configuration
- Token might be expired (default 7 days)
- Verify token format is correct

### "User not found"
- User might have been deleted from database
- Token contains old user ID

## 🚧 TODO for Production

- [ ] Implement refresh token mechanism
- [ ] Add rate limiting
- [ ] Set up HTTPS/SSL
- [ ] Configure CORS for specific origins
- [ ] Add request logging
- [ ] Implement token blacklisting for logout
- [ ] Set secure cookies for tokens

---

**Made with ❤️ for Apna Parivar**
