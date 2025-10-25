# 🚽 Throne Finder - Bathroom Locator App 💩

Find bathrooms near you, book appointments, and get silly notifications! Features fart sounds on every click, a beautiful brown theme, and an interactive map.

## Features

- **Location-Based Search**: Uses your device's GPS to find nearby bathrooms
- **Interactive Map**: See all bathrooms on a real map with clickable markers 🗺️
- **Appointment Booking**: Reserve your throne time with date/time selection 📅
- **Silly Status Messages**: Get hilarious notifications when you're late ("Previous person BOMBED the bathroom!") 💣
- **City Search**: Search for bathrooms in any city (San Francisco, New York, Los Angeles, Chicago)
- **Advanced Filters**: Filter by type, cleanliness rating, and sort by distance/rating/name
- **Detailed Info**: See cleanliness ratings, accessibility features, baby changing stations, and more
- **Fart Sounds**: Every button click makes a fart sound (can be toggled off) 💨
- **Brown Theme**: Beautiful shit-brown color scheme throughout
- **Responsive Design**: Works great on mobile and desktop

## New Appointment Features

### Book Your Throne Time
- Select date and time for your bathroom visit
- Choose duration (5-60 minutes)
- See cleanliness rating before booking

### Appointment Statuses
- **Upcoming** 🔵: "Your throne awaits! Don't be late!"
- **Active** 🟢: "Time to go! Your appointment is NOW!"
- **Late** 🔴: "Uh oh! Previous person BOMBED the bathroom!" 💣
- **Completed** ⚪: "Mission accomplished! Hope it was a good one!"
- **Missed** 🟠: "You missed it! Someone else claimed your throne!"

### Silly Late Messages
When you're late to your appointment, you'll see random funny messages like:
- "Previous person BOMBED the bathroom! 💣💩"
- "You're late! Someone else destroyed it before you! 🤢"
- "YIKES! The last visitor left a war zone! ⚠️"
- "Too late! It's a biohazard in there now! ☢️"

## Map Features

- **Interactive Markers**: Click on 🚽 markers to see bathroom details
- **Your Location**: Blue dot shows where you are 📍
- **Zoom & Pan**: Explore the map to find bathrooms
- **Quick Booking**: Book appointments directly from map popups

## Mock Data

The app includes mock bathroom data for:
- **San Francisco** (5 locations)
- **New York** (3 locations)
- **Los Angeles** (3 locations)
- **Chicago** (3 locations)

Each bathroom includes:
- Name and address
- GPS coordinates
- Type (public, restaurant, cafe, gas station, mall, park)
- Cleanliness rating (1-5 💩)
- Accessibility features
- Baby changing availability
- Purchase requirements
- User notes

## How to Run

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```

3. **Open your browser:**
   Navigate to `http://localhost:5137`

## Usage

1. **Grant Location Permission**: Click "Share My Location" to find bathrooms near you
2. **Or Skip**: Click "Skip and search by city instead" to search manually
3. **Choose View Mode**:
   - **List View** 📋: Browse bathrooms in a list
   - **Map View** 🗺️: See bathrooms on an interactive map
   - **My Appointments** 📅: View your booked appointments
4. **Search & Filter**: Type a city name and use filters to refine results
5. **Book Appointment**: Click "Book Appointment" on any bathroom card
6. **Select Time**: Choose date, time, and duration for your visit
7. **Track Status**: Watch your appointments update in real-time
8. **Toggle Sound**: Click the volume icon in the header to mute/unmute fart sounds

## View Modes

### 📋 List View
- Browse all bathrooms in card format
- See distance, cleanliness, and features
- Book appointments with one click

### 🗺️ Map View
- Interactive OpenStreetMap showing all bathrooms
- Click markers to see details and book
- Your location shown with blue dot
- Zoom and pan to explore

### 📅 My Appointments
- See all your booked bathroom visits
- Real-time status updates
- Silly messages based on appointment status
- Delete appointments you no longer need

## Appointment System

### How It Works
1. **Book**: Select a bathroom, date, time, and duration
2. **Track**: Appointments are saved to localStorage
3. **Update**: Status automatically updates based on time:
   - **5 min before → Upcoming**
   - **At scheduled time → Active**
   - **5+ min late → Late** (with silly messages!)
   - **After duration → Completed or Missed**

### Status Transitions
```
Upcoming → Active → Late → Missed
                  ↓
              Completed
```

## Tech Stack

- **React 18** with TypeScript
- **Vite** for development
- **Tailwind CSS** for styling
- **Leaflet** + **React-Leaflet** for interactive maps
- **OpenStreetMap** for map tiles (no API key needed!)
- **Geolocation API** for user location
- **HTML5 Audio** for fart sounds
- **React Context** for state management
- **localStorage** for appointment persistence

## Project Structure

```
src/
├── components/
│   ├── LocationPrompt.tsx     # Location permission request
│   ├── SearchBar.tsx           # Search and filter controls
│   ├── BathroomCard.tsx        # Individual bathroom display
│   ├── BathroomList.tsx        # List of bathrooms with filtering
│   ├── BathroomMap.tsx         # Interactive map component
│   ├── BookingModal.tsx        # Appointment booking dialog
│   └── AppointmentsList.tsx    # User appointments with status
├── data/
│   └── mockBathrooms.ts        # Mock bathroom data
├── lib/
│   └── sounds.ts               # Fart sound utilities
├── state/
│   └── store.tsx               # Global state management
├── types/
│   └── bathroom.ts             # TypeScript interfaces
├── App.tsx                     # Main app component
└── main.tsx                    # App entry point
```

## Known Features

- **Fart sounds** play on every button click (throttled to 250ms)
- **Mock data** includes 14 bathrooms across 4 major cities
- **Distance calculation** uses the Haversine formula for accuracy
- **Appointments** are stored in localStorage and persist across sessions
- **Status updates** check every minute for appointment changes
- **Map markers** use emoji icons (🚽 for bathrooms, blue dot for you)
- **Responsive design** works on all screen sizes
- **Accessibility** includes proper ARIA labels and keyboard navigation

## Future Enhancements

- Add more cities and bathrooms
- User-submitted bathroom reviews
- Real-time availability status
- Navigation directions to selected bathroom
- Photo uploads
- Bathroom amenities (soap, paper towels, etc.)
- Push notifications for upcoming appointments
- Share appointments with friends

## License

Made with 💩 and questionable humor

---

**When you gotta go, you gotta know!** 🚽

**Book your throne time today!** 📅💩