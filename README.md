# Farfars Blomster 🌸

A full-stack e-commerce web application for a Danish flower shop, built with Next.js and Node.js.

## 🚀 Features

### Customer Features

- Browse products by category (Weddings, Funerals, Anniversaries, etc.)
- Product search and filtering
- Shopping cart with persistent storage
- Stripe payment integration
- Product detail pages with image galleries
- Responsive design for mobile and desktop

### Admin Features

- Staff authentication (JWT-based)
- Product management (Create, Update, Delete)
- Image upload and processing (thumbnails, compression)
- Order management and tracking
- Store information management
- Worker notes system (auto-expires after 2 months)

## 🛠️ Tech Stack

### Frontend

- **Framework**: Next.js 16.0.10 (with Turbopack)
- **UI**: React, styled-jsx
- **State Management**: React Context (Cart)
- **API Communication**: Fetch API with error handling
- **Testing**: Jest + React Testing Library (160 tests)

### Backend

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: TypeORM
- **Authentication**: JWT + bcryptjs
- **Image Processing**: Sharp (thumbnails, compression)
- **File Upload**: Multer
- **Payment**: Stripe
- **Testing**: Jest (124 tests)

## 📋 Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v14 or higher)
- npm or yarn

## 🔧 Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd Farfars-Blomster
```

### 2. Install dependencies

**Backend:**

```bash
cd backend
npm install
```

**Frontend:**

```bash
cd frontend
npm install
```

### 3. Database Setup

Create a PostgreSQL database and run the setup script:

```bash
psql -U postgres -d your_database < setup_tables.sql
```

Add the missing tiktok_url column (if needed):

```bash
psql -U postgres -d your_database < backend/add_tiktok_column.sql
```

### 4. Environment Configuration

**Backend** - Copy `.env.example` to `.env` and fill in values:

```bash
cd backend
cp .env.example .env
```

Required environment variables:

```env
PORT=5038
NODE_ENV=development
JWT_SECRET=your-secret-key-here
PGHOST=localhost
PGPORT=5432
PGUSER=postgres
PGPASSWORD=your-password
PGDATABASE=farfars_blomster
STRIPE_SECRET_KEY=your-stripe-key (optional for local dev)
CORS_ORIGIN=http://localhost:3000
FRONTEND_URL=http://localhost:3000
```

**Frontend** - Copy `.env.example` to `.env.local`:

```bash
cd frontend
cp .env.example .env.local
```

Required environment variables:

```env
NEXT_PUBLIC_API_URL=http://localhost:5038/api
```

## 🚀 Running the Application

### Development Mode

**Backend:**

```bash
cd backend
npm start
```

Server runs on http://localhost:5038

**Frontend:**

```bash
cd frontend
npm run dev
```

Frontend runs on http://localhost:3000

### Production Mode

**Backend:**

```bash
cd backend
NODE_ENV=production npm start
```

**Frontend:**

```bash
cd frontend
npm run build
npm start
```

## 🧪 Testing

### Backend Tests (124 tests)

```bash
cd backend

# Run all unit tests
npm test

# Run with coverage
npm run test:coverage

# Run integration tests
npm run test:integration

# Watch mode
npm run test:watch
```

**Test Coverage:**

- Utilities: 52 tests (validation, parsing)
- Config Manager: 38 tests
- User Sanitizer: 32 tests
- Authentication: 11 tests
- Contact/Store: 17 tests

### Frontend Tests (160 tests)

```bash
cd frontend

# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run integration tests
npm run test:integration

# Watch mode
npm run test:watch
```

**Test Coverage:**

- CartContext: 31 tests
- Checkout: 28 tests
- Orders: 22 tests
- Login: 33 tests
- CartItem: 24 tests
- VoresUdvalg: 22 tests

## 📁 Project Structure

```
Farfars-Blomster/
├── backend/
│   ├── api/                      # API controllers
│   │   ├── authController.js     # Authentication endpoints
│   │   ├── ordersController.js   # Order management
│   │   ├── paymentController.js  # Stripe integration
│   │   ├── productsController.js # Product CRUD
│   │   ├── storeInformationController.js
│   │   └── notesController.js
│   ├── db/                       # Database configuration
│   │   ├── connect.js            # PostgreSQL connection
│   │   └── typeorm.js            # TypeORM setup
│   ├── entities/                 # TypeORM entities
│   │   ├── User.js
│   │   ├── Product.js
│   │   ├── Order.js
│   │   ├── StoreInformation.js
│   │   └── Note.js
│   ├── middleware/               # Express middleware
│   │   ├── authMiddleware.js     # JWT authentication
│   │   ├── uploadMiddleware.js   # Multer file upload
│   │   └── imageProcessor.js     # Sharp image processing
│   ├── utils/                    # Utility functions
│   │   ├── validation.js         # Input validation
│   │   ├── userSanitizer.js      # Remove sensitive data
│   │   ├── repository.js         # TypeORM shortcuts
│   │   ├── configManager.js      # Environment config
│   │   └── errorHandler.js       # Error handling
│   ├── __tests__/                # Backend tests
│   ├── uploads/                  # Uploaded images
│   ├── server.js                 # Express server entry point
│   └── .env.example              # Environment template
│
├── frontend/
│   ├── pages/                    # Next.js pages
│   │   ├── _app.js               # App wrapper
│   │   ├── _document.js          # HTML document
│   │   ├── index.js              # Homepage
│   │   ├── products.js           # Product listing
│   │   ├── product/              # Product pages
│   │   ├── dashboard.js          # Admin dashboard
│   │   ├── login.js              # Staff login
│   │   ├── kontakt_os.js         # Contact page
│   │   └── om_os.js              # About page
│   ├── compontents/              # React components
│   │   ├── header.js
│   │   ├── footer.js
│   │   ├── card.js
│   │   ├── button.js
│   │   └── confirm_modal.js
│   ├── sections/                 # Page sections
│   ├── services/                 # API service layer
│   │   └── api.js                # Centralized API calls
│   ├── context/                  # React Context
│   │   └── CartContext.js        # Shopping cart state
│   ├── assets/                   # Static assets
│   │   ├── images/
│   │   └── styles/
│   ├── __tests__/                # Frontend tests
│   └── .env.example              # Environment template
│
├── setup_tables.sql              # Database schema
├── docker-compose.yml            # Docker setup
└── README.md                     # This file
```

## 🔐 Authentication

The application uses JWT tokens for staff authentication:

- Tokens stored in HTTP-only cookies (secure in production)
- 7-day expiration
- Role-based access control (admin/user)
- First registered user automatically becomes admin

### Default Login

After setting up the database and creating your first user via the `/register` endpoint, use those credentials to log in.

## 💳 Payment Integration

Stripe is configured for payment processing:

- **Production**: Requires valid `STRIPE_SECRET_KEY`
- **Local Development**: Mock mode if Stripe not configured
- Supports DKK currency
- Checkout sessions with success/cancel URLs

## 🖼️ Image Processing

Product images are automatically processed into three versions:

- **Original**: High quality (95%), optimized
- **Compressed**: Medium quality (80%), max 1200px width
- **Thumbnail**: Small preview (75%), 300x300px

## 📝 API Endpoints

### Public Endpoints

- `GET /api/products` - List products with filters
- `GET /api/products/:id` - Get product details
- `GET /api/products/events/oldest-images` - Event category images
- `GET /api/store-information/basic` - Store info
- `GET /api/store-information/social-medias` - Social links

### Protected Endpoints (Authentication Required)

- `POST /api/auth/register` - Create staff account
- `POST /api/auth/login` - Staff login
- `POST /api/auth/logout` - Staff logout
- `POST /api/orders/create` - Create order
- `POST /api/payment/create-checkout-session` - Stripe checkout

### Admin Endpoints (Admin Role Required)

- `POST /api/products` - Create product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product
- `GET /api/orders` - List all orders
- `PATCH /api/orders/:id` - Update order status

## 🐳 Docker Support

Run with Docker Compose:

```bash
docker-compose up
```

## 📊 Code Quality

### Testing Coverage

- **Backend**: 124 tests, 100% passing
- **Frontend**: 160 tests, 100% passing
- **Total**: 284 tests

### Code Organization

- Comprehensive JSDoc comments on all files
- Centralized error handling
- DRY principles (5 utility modules created to eliminate ~270 lines of redundancy)
- Repository pattern for database access
- Separation of concerns (controllers, services, middleware)

## 🔒 Security Features

- JWT tokens with HTTP-only cookies
- bcrypt password hashing
- Input validation and sanitization
- SQL injection prevention (TypeORM parameterized queries)
- XSS protection (HTML sanitization)
- CORS configuration
- Role-based access control
- File upload validation (type, size)

## 🌐 Deployment

### Environment Variables for Production

Ensure these are set:

- `NODE_ENV=production`
- `JWT_SECRET` - Strong random string
- `STRIPE_SECRET_KEY` - Live Stripe key
- `PGHOST`, `PGUSER`, `PGPASSWORD`, `PGDATABASE` - Production database
- `FRONTEND_URL` - Production frontend URL
- `CORS_ORIGIN` - Production frontend origin

## 📄 License

[Your License Here]

## 👥 Contributors

[Your Team/Name Here]

## 🆘 Support

For issues or questions:

1. Check the test suite for usage examples
2. Review inline code comments (JSDoc format)
3. Check environment variable configuration
4. Verify database schema is up to date

---

Built with ❤️ for Farfars Blomster
