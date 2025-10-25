# Throne Finder Backend API

Backend API for the Throne Finder bathroom locator app. Handles user appointments, SMS notifications, bathroom data management, and real-time status updates.

## Features

- 🚽 **Bathroom Management**: CRUD operations for bathroom locations with geolocation search
- 📅 **Appointment Booking**: Schedule and manage bathroom visits
- 📱 **SMS Notifications**: Automated reminders via Twilio (reminder, starting, late, ending, finished)
- 🔐 **Authentication**: JWT-based user authentication
- 🔔 **Real-time Updates**: Scheduled jobs for appointment status tracking
- 🗺️ **Geolocation**: Distance-based bathroom search with radius filtering
- 📊 **Notification History**: Track all sent notifications
- ⭐ **Review System**: User reviews and ratings for bathrooms with helpful votes

## Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT (jsonwebtoken)
- **SMS**: Twilio API
- **Validation**: express-validator
- **Scheduling**: node-cron

## Prerequisites

- Node.js 18+ 
- PostgreSQL 14+
- Twilio account (for SMS notifications)

## Installation

1. **Clone and navigate to backend directory**:
   ```bash
   cd backend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your configuration:
   ```env
   PORT=3001
   NODE_ENV=development
   DATABASE_URL="postgresql://username:password@localhost:5432/throne_finder?schema=public"
   JWT_SECRET=your-super-secret-jwt-key
   JWT_EXPIRES_IN=7d
   TWILIO_ACCOUNT_SID=your_twilio_account_sid
   TWILIO_AUTH_TOKEN=your_twilio_auth_token
   TWILIO_PHONE_NUMBER=+1234567890
   CORS_ORIGIN=http://localhost:5173
   ```

4. **Set up database**:
   ```bash
   # Generate Prisma client
   npm run prisma:generate
   
   # Run migrations
   npm run prisma:migrate
   
   # Seed database with sample data
   npm run seed
   ```

## Development

Start the development server with hot reload:

```bash
npm run dev
```

The API will be available at `http://localhost:3001`

## Production

Build and start the production server:

```bash
npm run build
npm start
```

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile (protected)
- `PUT /api/auth/profile` - Update user profile (protected)

### Bathrooms

- `GET /api/bathrooms` - Get all bathrooms (with filters)
- `GET /api/bathrooms/search?q=query` - Search bathrooms
- `GET /api/bathrooms/:id` - Get bathroom by ID
- `POST /api/bathrooms` - Create bathroom (protected)
- `PUT /api/bathrooms/:id` - Update bathroom (protected)
- `DELETE /api/bathrooms/:id` - Delete bathroom (protected)

**Query Parameters for GET /api/bathrooms**:
- `lat` - User latitude
- `lng` - User longitude
- `radius` - Search radius in miles (default: 10)
- `type` - Filter by type (public, restaurant, gas_station, mall, park, cafe)
- `minCleanliness` - Minimum cleanliness rating (1-5)
- `accessibility` - Filter accessible bathrooms (true/false)
- `babyChanging` - Filter bathrooms with baby changing (true/false)
- `requiresPurchase` - Filter by purchase requirement (true/false)

### Appointments

All appointment endpoints require authentication.

- `GET /api/appointments` - Get all user appointments
- `GET /api/appointments/upcoming` - Get upcoming appointments
- `GET /api/appointments/history` - Get appointment history
- `GET /api/appointments/:id` - Get appointment by ID
- `POST /api/appointments` - Create appointment
- `PUT /api/appointments/:id` - Update appointment
- `DELETE /api/appointments/:id` - Delete appointment

### Notifications

All notification endpoints require authentication.

- `GET /api/notifications` - Get all notifications
- `GET /api/notifications/unread-count` - Get unread count
- `PUT /api/notifications/:id/read` - Mark notification as read
- `PUT /api/notifications/read-all` - Mark all as read
- `DELETE /api/notifications/:id` - Delete notification

### Reviews

- `GET /api/reviews/bathroom/:bathroomId` - Get all reviews for a bathroom (public)
- `GET /api/reviews/my-reviews` - Get user's reviews (protected)
- `POST /api/reviews` - Create review (protected)
- `PUT /api/reviews/:id` - Update review (protected)
- `DELETE /api/reviews/:id` - Delete review (protected)
- `POST /api/reviews/:id/helpful` - Mark review as helpful (protected)

## Database Schema

### User
- id, email, password, phoneNumber, name, timestamps

### Bathroom
- id, name, address, lat, lng, type, cleanliness, accessibility, babyChanging, requiresPurchase, notes, timestamps

### Appointment
- id, userId, bathroomId, scheduledTime, duration, status, phoneNumber, notifyBefore, timestamps

### Notification
- id, appointmentId, userId, phoneNumber, message, type, status, sentAt, read, timestamps

### Review
- id, bathroomId, userId, userName, rating, comment, helpful, timestamps

## SMS Notification Types

The system automatically sends SMS notifications at key appointment milestones:

1. **Reminder** - Sent X minutes before appointment (configurable)
2. **Starting** - Sent when appointment time arrives
3. **Late** - Sent 5 minutes after scheduled time if not started
4. **Ending** - Sent 5 minutes before appointment ends
5. **Finished** - Sent when appointment time is complete

## Appointment Status Flow

- `upcoming` → `active` → `completed`
- `upcoming` → `active` → `late` → `missed`

## Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run prisma:generate` - Generate Prisma client
- `npm run prisma:migrate` - Run database migrations
- `npm run prisma:studio` - Open Prisma Studio (database GUI)
- `npm run seed` - Seed database with sample data

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Server port | 3001 |
| NODE_ENV | Environment | development |
| DATABASE_URL | PostgreSQL connection string | - |
| JWT_SECRET | Secret for JWT signing | - |
| JWT_EXPIRES_IN | JWT expiration time | 7d |
| TWILIO_ACCOUNT_SID | Twilio account SID | - |
| TWILIO_AUTH_TOKEN | Twilio auth token | - |
| TWILIO_PHONE_NUMBER | Twilio phone number | - |
| CORS_ORIGIN | Allowed CORS origin | http://localhost:5173 |
| REMINDER_CHECK_INTERVAL | Notification check interval (ms) | 30000 |

## Testing

Test credentials after seeding:
- **Email**: test@example.com
- **Password**: password123

## Error Handling

The API uses standard HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `404` - Not Found
- `500` - Internal Server Error

Error responses follow this format:
```json
{
  "error": "Error message",
  "details": "Additional details (optional)"
}
```

## Security

- Passwords are hashed using bcrypt
- JWT tokens for authentication
- CORS protection
- Input validation on all endpoints
- SQL injection protection via Prisma

## License

MIT