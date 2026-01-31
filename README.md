# Complaint Management System

A production-ready web application for managing citizen complaints with user and admin roles, JWT authentication, and email notifications.

## 🚀 Tech Stack

- **Frontend**: React.js (Vite), Tailwind CSS, React Router, Axios, Lucide Icons
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT + bcrypt
- **Email**: Nodemailer (Gmail SMTP)
- **State Management**: React Context API

## 📁 Project Structure

```
complaint-management-system/
├── client/                    # React Frontend
│   └── src/
│       ├── components/        # Reusable UI components
│       ├── context/           # Auth context
│       ├── pages/             # Page components
│       │   └── admin/         # Admin pages
│       └── services/          # API services
├── server/                    # Node.js Backend
│   ├── controllers/           # Route controllers
│   ├── middleware/            # Auth & upload middleware
│   ├── models/                # Mongoose models
│   ├── routes/                # API routes
│   └── utils/                 # Email service & utilities
├── .env                       # Environment variables
└── .env.example               # Environment template
```

## 🛠️ Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone and Install Dependencies

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Configure Environment Variables

Edit the `.env` file in the root directory:

```env
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/complaint_system

# JWT Configuration
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=7d

# Email Configuration (Gmail SMTP)
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_specific_password
```

> **Note**: For Gmail, you need to create an App Password. Go to Google Account > Security > 2-Step Verification > App Passwords.

### 3. Seed Admin Account

```bash
cd server
npm run seed
```

This creates an admin account with:
- **Email**: admin@admin.com
- **Password**: admin123

### 4. Start the Application

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd client
npm run dev
```

Access the application at: http://localhost:5173

## 👥 User Roles

### User (Citizen)
- Register/Login with email
- Submit new complaints with attachments
- Track complaint status
- View complaint history
- Receive email notifications

### Admin
- View dashboard with statistics
- Manage all complaints
- Assign departments
- Update complaint status
- Add remarks
- Filter by status, category, priority, date

## 📊 Features

- **Modern UI**: Clean, responsive design with animations
- **Real-time Status**: Track complaints through Pending → In Progress → Resolved
- **Email Notifications**: Automatic emails on submission, updates, and resolution
- **File Uploads**: Attach images or documents to complaints
- **Advanced Filtering**: Search and filter by multiple criteria
- **Statistics Dashboard**: Visual overview of complaint metrics

## 🔐 Security

- Password hashing with bcrypt
- JWT token authentication
- Role-based route protection
- Secure API middleware
- Input validation

## 📧 Email Templates

The system sends beautiful HTML emails for:
- Complaint registration confirmation
- Status updates
- Resolution notifications

## 🧪 Testing

### User Flow
1. Register at `/register`
2. Login at `/login`
3. Submit complaint at `/new-complaint`
4. View complaints at `/my-complaints`

### Admin Flow
1. Login with admin credentials
2. Access dashboard at `/admin`
3. Manage complaints at `/admin/complaints`
4. Update status and add remarks

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get current user

### Complaints (User)
- `POST /api/complaints` - Create complaint
- `GET /api/complaints` - Get user's complaints
- `GET /api/complaints/:id` - Get single complaint
- `GET /api/complaints/stats` - Get user statistics

### Admin
- `GET /api/admin/stats` - Dashboard statistics
- `GET /api/admin/complaints` - All complaints (with filters)
- `GET /api/admin/complaints/:id` - Single complaint
- `PUT /api/admin/complaints/:id` - Update complaint

## 📄 License

MIT License - Free to use and modify.
