# BookEase - Modern Booking & Scheduling Application

A full-stack appointment booking system for small businesses like salons, clinics, and consultants. Built with Next.js 14, TypeScript, MongoDB, and AI-powered assistance.

![BookEase](https://img.shields.io/badge/Next.js-14-black) ![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue) ![MongoDB](https://img.shields.io/badge/MongoDB-Latest-green)

## Features

### For Clients (Public Booking Page)
- 🎯 **Step-by-step booking flow** - Select service → date → time → confirm
- 🤖 **AI Booking Assistant** - Groq-powered chatbot helps choose the right service
- 📱 **Mobile-first design** - Optimized for booking on any device
- 📧 **Booking confirmations** - Receive reference number and booking details
- 📅 **Add to calendar** - Download .ics file for calendar apps

### For Business Owners (Dashboard)
- 📊 **Overview Dashboard** - Today's appointments, weekly stats, revenue tracking
- 📆 **Appointment Management** - View, confirm, cancel, complete bookings
- 💼 **Services Management** - CRUD operations for services with pricing and duration
- ⏰ **Availability Settings** - Configure working hours, breaks, and buffer time
- 🔗 **Custom booking link** - Share your unique booking page with clients
- 📤 **Export to CSV** - Download appointment data for reporting

### Technical Features
- 🚀 Next.js 14 App Router with server and client components
- 🎨 Tailwind CSS for styling with custom design system
- 🗄️ MongoDB with Mongoose ODM
- 🤖 Groq API integration for AI assistant
- ✅ Form validation with react-hook-form and Zod
- 🎭 Smooth animations with Framer Motion
- 📱 Fully responsive design
- ⚡ Optimistic UI updates
- 🔒 Prevents double bookings with conflict detection

## Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS, Framer Motion
- **Backend**: Next.js API Routes
- **Database**: MongoDB with Mongoose
- **AI**: Groq SDK (llama3-70b model)
- **Forms**: react-hook-form + Zod validation
- **UI/UX**: react-hot-toast for notifications
- **Date handling**: date-fns

## Prerequisites

- Node.js 18+ and npm
- MongoDB (local or MongoDB Atlas)
- Groq API key (get free at [console.groq.com](https://console.groq.com))

## Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd scheduling-app
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**

Create a `.env.local` file in the root directory:

```env
MONGODB_URI=mongodb://localhost:27017/bookease
NEXTAUTH_SECRET=your-secret-key-here-change-this-in-production
GROQ_API_KEY=your-groq-api-key
NEXTAUTH_URL=http://localhost:3000
```

**Get your Groq API key:**
- Sign up at [console.groq.com](https://console.groq.com)
- Create a new API key
- Paste it in your `.env.local` file

4. **Start MongoDB**

If using local MongoDB:
```bash
mongod
```

Or use MongoDB Atlas cloud database.

5. **Seed the database**
```bash
npm run seed
```

This creates:
- Demo business: "Glamour Studio"
- 6 services (Haircut, Hair Color, Consultation, Manicure, Pedicure, Facial)
- 10 sample appointments
- Business slug: `glamour-studio`

6. **Start the development server**
```bash
npm run dev
```

7. **Open your browser**
- Landing page: [http://localhost:3000](http://localhost:3000)
- Demo booking: [http://localhost:3000/book/glamour-studio](http://localhost:3000/book/glamour-studio)
- Dashboard: [http://localhost:3000/dashboard](http://localhost:3000/dashboard)

## Project Structure

```
.
├── src/
│   ├── app/
│   │   ├── (marketing)/
│   │   │   └── page.tsx              # Landing page
│   │   ├── api/
│   │   │   ├── appointments/         # Appointments CRUD
│   │   │   ├── services/             # Services CRUD
│   │   │   ├── availability/         # Availability & time slots
│   │   │   ├── business/[slug]/      # Business details
│   │   │   └── ai-assistant/         # AI chat endpoint
│   │   ├── book/
│   │   │   ├── [slug]/page.tsx       # Booking flow
│   │   │   └── confirmation/page.tsx # Booking confirmation
│   │   ├── dashboard/
│   │   │   ├── page.tsx              # Dashboard overview
│   │   │   ├── appointments/         # Appointments management
│   │   │   ├── services/             # Services management
│   │   │   └── availability/         # Availability settings
│   │   ├── layout.tsx                # Root layout
│   │   └── globals.css               # Global styles
│   ├── components/
│   │   ├── booking/                  # Booking flow components
│   │   ├── dashboard/                # Dashboard components
│   │   └── ui/                       # Reusable UI components
│   ├── lib/
│   │   ├── mongodb.ts                # Database connection
│   │   ├── time-slots.ts             # Time slot algorithm
│   │   ├── groq.ts                   # AI client
│   │   └── utils.ts                  # Utility functions
│   ├── models/
│   │   ├── Business.ts               # Business schema
│   │   ├── Service.ts                # Service schema
│   │   └── Appointment.ts            # Appointment schema
│   └── types/
│       └── index.ts                  # TypeScript types
├── scripts/
│   └── seed.ts                       # Database seeding
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── README.md
```

## Usage

### Client Booking Flow

1. Visit `/book/glamour-studio` (or your business slug)
2. Select a service from the available options
3. Choose a date from the calendar
4. Pick an available time slot
5. Enter your contact details
6. Confirm booking and receive reference number
7. Optional: Use AI assistant to get service recommendations

### Business Owner Dashboard

1. Visit `/dashboard` for overview
2. View today's appointments and weekly stats
3. Manage appointments (confirm, cancel, complete)
4. Add/edit/delete services
5. Configure working hours and availability
6. Copy booking link to share with clients

### Time Slot Algorithm

The system intelligently generates available time slots based on:
- Business working hours per day
- Service duration
- Buffer time between appointments
- Existing bookings (prevents conflicts)
- Break times (e.g., lunch breaks)
- Blocked dates (holidays, vacations)

## API Endpoints

### Business
- `GET /api/business/[slug]` - Get business details and services

### Appointments
- `GET /api/appointments?businessId=<id>` - List appointments
- `POST /api/appointments` - Create new appointment
- `PATCH /api/appointments/[id]` - Update appointment status
- `DELETE /api/appointments/[id]` - Delete appointment

### Services
- `GET /api/services?businessId=<id>` - List services
- `POST /api/services` - Create new service
- `PATCH /api/services/[id]` - Update service
- `DELETE /api/services/[id]` - Delete service

### Availability
- `GET /api/availability?businessId=<id>` - Get availability settings
- `PATCH /api/availability` - Update working hours, breaks, buffer time
- `GET /api/availability/slots?businessId=<id>&serviceId=<id>&date=<date>` - Get available time slots

### AI Assistant
- `POST /api/ai-assistant` - Send message, receive AI response

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Environment Variables for Production

```env
MONGODB_URI=<your-mongodb-atlas-connection-string>
NEXTAUTH_SECRET=<generate-strong-secret>
GROQ_API_KEY=<your-groq-api-key>
NEXTAUTH_URL=https://your-domain.com
```

## Customization

### Adding Your Own Business

1. Update the seed script (`scripts/seed.ts`) with your business details
2. Change the business slug to your desired URL
3. Modify services, working hours, and pricing
4. Run `npm run seed` to populate your data

### Branding

1. Update colors in `tailwind.config.ts`
2. Replace logo/brand name in components
3. Customize email templates (if implementing real email)

## Known Limitations (Demo Version)

- No real authentication (NextAuth configured but simplified for demo)
- No actual email sending (confirmations are mocked)
- No payment processing (pricing is display-only)
- Single business support (can be extended to multi-tenant)
- No SMS reminders (only email confirmations shown)

## Future Enhancements

- [ ] Real user authentication and multi-business support
- [ ] Email notifications with SendGrid/Resend
- [ ] SMS reminders with Twilio
- [ ] Payment processing with Stripe
- [ ] Recurring appointments
- [ ] Client management system
- [ ] Analytics dashboard
- [ ] Calendar sync (Google Calendar, Outlook)
- [ ] Staff/team member management
- [ ] Custom booking form fields

## Troubleshooting

### MongoDB Connection Issues
```bash
# Check if MongoDB is running
mongod --version

# Start MongoDB service
# macOS: brew services start mongodb-community
# Windows: net start MongoDB
# Linux: sudo systemctl start mongod
```

### Port Already in Use
```bash
# Kill process on port 3000
# macOS/Linux: lsof -ti:3000 | xargs kill
# Windows: netstat -ano | findstr :3000
```

### Groq API Errors
- Verify your API key is correct
- Check rate limits (free tier has limits)
- Ensure you have credits available

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for your own business or learning purposes.

## Support

For questions or issues:
- Open an issue on GitHub
- Check the documentation above
- Review the code comments for implementation details

---

Built with ❤️ for small business owners who want to simplify their booking process.
"# BookEase-scheduling-app" 
