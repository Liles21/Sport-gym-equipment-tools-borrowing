# 🏋️ Gym Equipment Borrowing System

A full-stack web application built with **Next.js** (App Router), **TypeScript**, **Prisma ORM**, and **SQLite** for managing equipment borrowing in gyms, schools, and sports centers.

## 🎯 Features

### 🔐 Authentication System
- User registration and login with JWT tokens
- Role-based access control (Admin & Borrower)
- Secure password hashing with bcryptjs
- Session management with HTTP-only cookies

### 📦 Equipment Management (Admin)
- Add, edit, and delete equipment
- Set quantity and availability status
- Track equipment condition (Excellent, Good, Fair, Needs Repair)
- Categorize equipment (Balls, Dumbbells, Rackets, etc.)

### 🛒 Borrowing System
- Users can browse available equipment
- Request to borrow equipment with date selection
- Automatic availability checking
- Quantity-based borrowing support

### ✅ Admin Approval Workflow (UNIQUE)
- Admin dashboard to review pending requests
- Approve or reject borrow requests
- Automatic equipment quantity updates
- Real-time notifications for users

### 📊 Smart Tracking (UNIQUE)
- Track most borrowed equipment
- User borrowing history with status tracking
- Administrative dashboard with statistics
- Real-time availability updates

### ⏰ Overdue Alerts (UNIQUE)
- Automatic overdue status detection
- Visual warnings in user and admin dashboards
- Overdue tracking in borrowing history

### 📋 Borrow History & Reports
- Users can view their complete borrowing history
- Admins can view all transactions and user activity
- Filter by status (Pending, Approved, Returned, Rejected)
- Pagination support for large datasets

### 📈 Dashboards
- **Borrower Dashboard**: Borrowed items, Pending requests, Overdue count, Recent activity
- **Admin Dashboard**: Total equipment, Borrowed items, Available items, Overdue items, Pending requests, Most borrowed equipment

### 🔔 Notification System
- Approval notifications
- Rejection notifications with reason
- Return confirmation notifications
- Real-time notification feed

## 🏗️ Project Structure

```
my-app/
├── app/
│   ├── api/
│   │   ├── auth/                    # Authentication endpoints
│   │   ├── equipment/               # Equipment CRUD endpoints  
│   │   ├── borrow-requests/         # Borrow request endpoints
│   │   ├── admin/                   # Admin approval endpoints
│   │   ├── dashboard/               # Dashboard stats endpoint
│   │   ├── notifications/           # Notification endpoints
│   │   └── seed/                    # Database seeding endpoint
│   ├── login/                       # Login page
│   ├── register/                    # Registration page
│   ├── dashboard/                   # Dashboard page
│   ├── equipment/                   # Equipment listing page
│   ├── borrow/[id]/                # Borrow request page
│   ├── history/                     # Borrowing history page
│   ├── admin/                       # Admin panel pages
│   ├── layout.tsx                   # Root layout
│   ├── page.tsx                     # Home page (redirects to dashboard)
│   └── globals.css
├── components/
│   ├── Navbar.tsx                   # Navigation component
│   ├── Layout.tsx                   # Layout wrapper
│   └── ui.tsx                       # Reusable UI components
├── contexts/
│   └── AuthContext.tsx              # Authentication context
├── lib/
│   ├── auth.ts                      # JWT utilities
│   ├── password.ts                  # Password hashing utilities
│   ├── prisma.ts                    # Prisma client singleton
│   └── api-response.ts              # API response helpers
├── prisma/
│   ├── schema.prisma                # Database schema
│   ├── seed.ts                      # Seed script
│   └── migrations/                  # Database migrations
├── public/
├── package.json
├── tsconfig.json
├── next.config.ts
├── prisma.config.ts
└── .env
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm/yarn
- SQLite (bundled with Prisma)

### Installation

1. **Clone/Navigate to the project**
```bash
cd c:\Users\User\borrowing\my-app
```

2. **Install dependencies** (already done)
```bash
npm install
```

3. **Run database migrations** (already done)
```bash
npx prisma migrate dev --name init
```

4. **Seed the database with demo data**
```bash
# Make a POST request to seed the database
curl -X POST http://localhost:3000/api/seed
```

Or access `http://localhost:3000/api/seed` in the browser.

5. **Start the development server**
```bash
npm run dev
```

6. **Open in browser**
```
http://localhost:3000
```

## 📝 Demo Accounts

After seeding the database, use these credentials:

**Admin Account:**
- Email: `admin@test.com`
- Password: `password`

**Borrower Account:**
- Email: `user@test.com`
- Password: `password`

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Equipment
- `GET /api/equipment` - Get all equipment (with pagination, filtering)
- `POST /api/equipment` - Create equipment (Admin only)
- `GET /api/equipment/[id]` - Get equipment by ID
- `PUT /api/equipment/[id]` - Update equipment (Admin only)
- `DELETE /api/equipment/[id]` - Delete equipment (Admin only)

### Borrow Requests
- `GET /api/borrow-requests` - Get borrow requests (user-specific or all for admin)
- `POST /api/borrow-requests` - Create borrow request (Borrower only)
- `GET /api/borrow-requests/[id]` - Get specific borrow request
- `PUT /api/borrow-requests/[id]` - Return equipment (mark as returned)

### Admin Approval
- `POST /api/admin/borrow-requests/[id]/approve` - Approve or reject request (Admin only)

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics (role-specific)

### Notifications
- `GET /api/notifications` - Get user notifications

### Seeding
- `POST /api/seed` - Seed database with demo data (Development only)

## 🔐 Authentication & Authorization

### JWT Token Structure
```typescript
{
  userId: string;
  email: string;
  role: 'ADMIN' | 'BORROWER';
}
```

### Token Storage
- Stored in HTTP-only cookie: `token`
- Also sent in `Authorization: Bearer <token>` header

### Role-Based Access
- **Admin**: Can manage equipment, approve/reject requests, view all transactions
- **Borrower**: Can browse equipment, submit requests, view personal history

## 📊 Database Schema

### User Model
- `id`: Unique identifier
- `email`: User email (unique)
- `password`: Hashed password
- `name`: Full name
- `role`: ADMIN or BORROWER
- `phone`: Optional phone
- `bio`: Optional biography
- `createdAt`, `updatedAt`: Timestamps

### Equipment Model
- `id`: Unique identifier
- `name`: Equipment name
- `description`: Optional description
- `category`: Category (Balls, Dumbbells, Rackets, Mats, Weights, Accessories)
- `image`: Optional image URL
- `totalQuantity`: Total quantity available
- `quantity`: Current available quantity
- `condition`: Excellent, Good, Fair, or Needs Repair
- `createdAt`, `updatedAt`: Timestamps

### BorrowRequest Model
- `id`: Unique identifier
- `userId`: Borrower ID
- `equipmentId`: Equipment ID
- `quantity`: Quantity borrowed
- `borrowDate`: When to borrow
- `returnDate`: When to return
- `actualReturnDate`: When actually returned
- `status`: PENDING, APPROVED, REJECTED, RETURNED, or OVERDUE
- `rejectionReason`: Optional reason for rejection
- `isOverdue`: Whether past return date
- `createdAt`, `updatedAt`: Timestamps

### Notification Model
- `id`: Unique identifier
- `userId`: Recipient user ID
- `type`: APPROVAL, REJECTION, DUE_REMINDER, OVERDUE_WARNING, RETURNED_CONFIRMATION, SYSTEM_MESSAGE
- `title`: Notification title
- `message`: Notification message
- `link`: Optional link to related resource
- `isRead`: Read status
- `readAt`: When read
- `createdAt`: Timestamp

### Review Model (Optional)
- `id`: Unique identifier
- `borrowRequestId`: Associated borrow request
- `userId`: Reviewer ID
- `reviewBy`: Reviewed by user ID
- `rating`: 1-5 rating
- `comment`: Optional comment
- `createdAt`: Timestamp

## 🎨 UI/UX Features

- **Responsive Design**: Works on mobile, tablet, and desktop
- **Tailwind CSS**: Modern styling
- **Loading States**: Loading spinners and disabled states
- **Error Handling**: User-friendly error messages
- **Alerts**: Success, error, warning, and info alerts
- **Pagination**: For large datasets
- **Filters**: By status, category, etc.
- **Dark Mode Ready**: Partial support in globals.css

## 🔄 Workflow Examples

### Admin Approving Equipment Request
1. Admin logs in with admin account
2. Navigates to Admin Panel
3. Views pending borrow requests
4. Clicks "Approve" to approve or "Reject" to reject
5. System automatically updates equipment quantity
6. Borrower receives notification

### User Borrowing Equipment
1. User logs in with borrower account
2. Navigates to Equipment page
3. Browses available equipment
4. Clicks "Borrow Now"
5. Selects quantity and return date
6. Submits request
7. Status: PENDING (waiting for admin approval)
8. After approval, status: APPROVED
9. User navigates to History to return equipment

## 💡 Advanced Features

### Smart Availability Management
- Real-time quantity updates
- Prevents over-borrowing
- Automatic equipment recovery on return

### Overdue Tracking
- Automatic detection of overdue items
- Visual warnings in dashboard
- Overdue status in history

### User Notifications
- Real-time notification feed
- Unread count tracking
- Links to related requests

### Admin Analytics
- Most borrowed equipment ranking
- Total equipment statistics
- Pending request count
- Overdue item tracking

## 🛠️ Technology Stack

- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Node.js
- **Database**: SQLite with Prisma ORM
- **Authentication**: JWT with bcryptjs
- **State Management**: React Context API
- **HTTP Client**: Fetch API

## 📦 Deployment

### Vercel (Recommended)
```bash
npm run build
npm start
```

### Docker
Create a Dockerfile:
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## 🔒 Security Features

- ✅ Password hashing with bcryptjs (10 rounds)
- ✅ JWT token validation
- ✅ HTTP-only cookies
- ✅ Role-based access control
- ✅ Input validation
- ✅ Protected API endpoints
- ✅ Seed endpoint disabled in production

## 📝 Environment Variables

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
NODE_ENV="development"
```

## 🐛 Troubleshooting

### Database Connection Error
- Ensure `.env` file has correct `DATABASE_URL`
- Run migration: `npx prisma migrate dev`

### TokenExpired Error
- Token expires after 7 days
- User needs to log in again

### Seed Not Working
- Ensure development mode: `NODE_ENV=development`
- Try accessing `/api/seed` endpoint in browser
- Check console for error messages

### CORS Issues
- Use same-origin requests
- API and frontend are on same domain

## 📈 Future Enhancements

- [ ] Email notifications for approvals/rejections
- [ ] SMS notifications for overdue items
- [ ] Equipment ratings and reviews
- [ ] User profile management
- [ ] Equipment image upload
- [ ] Bulk equipment import
- [ ] Reservation system
- [ ] Equipment maintenance tracking
- [ ] User suspension for frequent overwrites
- [ ] Export reports to PDF

## 📄 License

MIT License - feel free to use this project for educational and commercial purposes.

## 👥 Support

For issues or questions, please create an issue in the repository or contact the development team.

---

**Happy Borrowing! 🏋️💪**
