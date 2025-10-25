# Throne Finder Backend - Setup Guide

## ✅ Completed Steps

1. ✅ Dependencies installed
2. ✅ Prisma client generated
3. ✅ TypeScript configured

## 🔧 Next Steps

### 1. Set Up PostgreSQL Database

You need a PostgreSQL database running. Choose one of these options:

**Option A: Local PostgreSQL**
```bash
# Install PostgreSQL from https://www.postgresql.org/download/
# Create a database
createdb throne_finder
```

**Option B: Docker**
```bash
docker run --name throne-finder-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=throne_finder -p 5432:5432 -d postgres:14
```

**Option C: Cloud Database (Recommended for quick start)**
- Use [Supabase](https://supabase.com) (free tier)
- Use [Neon](https://neon.tech) (free tier)
- Use [Railway](https://railway.app) (free tier)

### 2. Configure Environment Variables

Copy the example environment file:
```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Required
PORT=3001
NODE_ENV=development
DATABASE_URL="postgresql://username:password@localhost:5432/throne_finder?schema=public"
JWT_SECRET=your-super-secret-jwt-key-change-this

# Optional (for SMS notifications)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=+1234567890

# Frontend URL
CORS_ORIGIN=http://localhost:5173
```

**Important:** Replace the `DATABASE_URL` with your actual database connection string.

### 3. Run Database Migrations

```bash
npm run prisma:migrate
```

This will create all the necessary tables in your database.

### 4. Seed the Database (Optional)

```bash
npm run seed
```

This will populate your database with:
- Sample bathrooms in major cities
- A test user account
- Sample appointments
- Sample reviews

**Test Credentials:**
- Email: `test@example.com`
- Password: `password123`

### 5. Start the Development Server

```bash
npm run dev
```

The API will be available at `http://localhost:3001`

### 6. Verify Setup

Test the health endpoint:
```bash
curl http://localhost:3001/health
```

You should see:
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## 🧪 Testing the API

### Register a User
```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "name": "Test User",
    "phoneNumber": "+1234567890"
  }'
```

### Login
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

Save the returned `token` for authenticated requests.

### Get Bathrooms
```bash
curl http://localhost:3001/api/bathrooms
```

### Get Bathrooms Near Location
```bash
curl "http://localhost:3001/api/bathrooms?lat=37.7749&lng=-122.4194&radius=5"
```

## 🔍 Database Management

### View Database in Prisma Studio
```bash
npm run prisma:studio
```

This opens a GUI at `http://localhost:5555` to view and edit your database.

### Reset Database (⚠️ Deletes all data)
```bash
npx prisma migrate reset
```

## 📱 SMS Notifications Setup (Optional)

To enable SMS notifications:

1. Sign up for [Twilio](https://www.twilio.com)
2. Get a phone number
3. Copy your Account SID and Auth Token
4. Add them to your `.env` file

Without Twilio configured, the app will still work but SMS notifications will be logged to console instead of sent.

## 🐛 Troubleshooting

### "Cannot find module" errors
```bash
npm install
npm run prisma:generate
```

### Database connection errors
- Verify PostgreSQL is running
- Check your `DATABASE_URL` in `.env`
- Ensure the database exists

### Port already in use
Change the `PORT` in `.env` to a different port (e.g., 3002)

### TypeScript errors
```bash
npm run build
```

## 📚 Additional Resources

- [Prisma Documentation](https://www.prisma.io/docs)
- [Express.js Guide](https://expressjs.com/en/guide/routing.html)
- [Twilio SMS API](https://www.twilio.com/docs/sms)
- [JWT Authentication](https://jwt.io/introduction)

## 🚀 Production Deployment

For production deployment:

1. Set `NODE_ENV=production`
2. Use a strong `JWT_SECRET`
3. Use a production database
4. Enable HTTPS
5. Set up proper CORS origins
6. Consider using a process manager like PM2

```bash
npm run build
npm start
```

## 📞 Support

If you encounter issues:
1. Check the console logs
2. Verify all environment variables are set
3. Ensure database is accessible
4. Check the [README.md](README.md) for API documentation