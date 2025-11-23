# API Nexus

A centralized API Management Platform for organizing, monitoring, and managing your APIs with secure API KEY management.

## 🚀 Features

- **User Authentication**: Secure JWT-based login and registration
- **API Registry**: Manage your APIs with comprehensive metadata
- **API KEY Management**: Secure API KEY storage with mask/unmask and copy features
- **Statistics Dashboard**: Overview of your API ecosystem with detailed metrics
- **Health Monitoring**: Track API health and uptime
- **Role-Based Access**: Support for ADMIN, EDITOR, and VIEWER roles
- **API Versioning**: Manage multiple versions of your APIs
- **Responsive UI**: Modern interface with dark mode support

## 📋 Prerequisites

- **Node.js** 20.x or higher
- **Docker** and **Docker Compose**
- **Git**

## 🏃 Quick Start (Recommended)

The easiest way to get started is using Docker Compose:

### 1. Clone the repository
```bash
git clone <repository-url>
cd API
```

### 2. Set up environment variables
```bash
# Copy example environment files
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

**Important**: Update the following in your `.env` files:
- `JWT_SECRET`: Generate a strong random string
- `POSTGRES_PASSWORD`: Change from default password

Generate a secure JWT secret:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3. Start all services
```bash
docker-compose up -d
```

This will start:
- PostgreSQL database on port `5433`
- Backend API on port `4000`
- Frontend app on port `3000`
- Adminer (database UI) on port `8080`

### 4. Access the application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000
- **Database Admin**: http://localhost:8080

### 5. Create your first account
1. Navigate to http://localhost:3000/register
2. Fill in your details and register
3. Login and start managing your APIs!

## 🛠️ Development Setup (Without Docker)

If you prefer to run services locally without Docker:

### Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env and update DATABASE_URL and JWT_SECRET

# Run database migrations
npx prisma migrate dev

# Generate Prisma Client
npx prisma generate

# Start development server
npm run start:dev
```

Backend will run on http://localhost:4000

### Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env and update NEXT_PUBLIC_API_URL if needed

# Start development server
npm run dev
```

Frontend will run on http://localhost:3000

## 🔐 Security

### Environment Variables

**Never commit `.env` files to version control!**

Required environment variables:

#### Backend (`backend/.env`)
```env
DATABASE_URL="postgresql://user:password@localhost:5433/api_nexus"
JWT_SECRET="your-super-secret-jwt-key-change-this"
NODE_ENV="development"
```

#### Frontend (`frontend/.env`)
```env
NEXT_PUBLIC_API_URL="http://localhost:4000"
NODE_ENV="development"
```

### Production Deployment

For production deployments:

1. **Use strong passwords and secrets**
   - Generate secure JWT_SECRET
   - Use strong database passwords
   - Never use default credentials

2. **Enable HTTPS**
   - Use SSL/TLS certificates
   - Configure reverse proxy (nginx/Apache)

3. **Configure CORS properly**
   - Set specific allowed origins
   - Don't use `origin: true` in production

4. **Database Security**
   - Enable SSL for database connections
   - Use firewall rules
   - Regular backups

5. **Environment Variables**
   - Use environment-specific configurations
   - Never expose secrets in logs

## 📚 API Documentation

### Authentication Endpoints

#### Register
```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword",
  "name": "John Doe"
}
```

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword"
}
```

#### Get Profile
```http
GET /auth/profile
Authorization: Bearer <jwt-token>
```

### API Registry Endpoints

#### Create API
```http
POST /apis
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
  "name": "My API",
  "description": "API description",
  "baseUrl": "https://api.example.com",
  "apiKey": "sk-your-api-key-here",
  "status": "ACTIVE"
}
```

**Note**: `apiKey` is required and must be unique.

#### List APIs
```http
GET /apis
Authorization: Bearer <jwt-token>
```

#### Get API Details
```http
GET /apis/:id
Authorization: Bearer <jwt-token>
```

#### Update API
```http
PATCH /apis/:id
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
  "name": "Updated API Name",
  "status": "DEPRECATED"
}
```

#### Delete API
```http
DELETE /apis/:id
Authorization: Bearer <jwt-token>
```

## 🗂️ Project Structure

```
API/
├── backend/                 # NestJS backend
│   ├── prisma/             # Database schema and migrations
│   ├── src/
│   │   ├── api-registry/   # API management module
│   │   ├── auth/           # Authentication module
│   │   ├── users/          # User management module
│   │   └── main.ts         # Application entry point
│   └── .env.example        # Environment variables template
├── frontend/               # Next.js frontend
│   ├── app/               # App router pages
│   ├── components/        # Reusable components
│   ├── lib/              # Utilities and API client
│   ├── store/            # State management (Zustand)
│   └── .env.example      # Environment variables template
├── docker-compose.yml     # Docker services configuration
├── .env.example          # Root environment variables
└── README.md             # This file
```

## 🐛 Troubleshooting

### Port Already in Use
If you get port conflicts:
```bash
# Check what's using the port
netstat -ano | findstr :3000  # Windows
lsof -i :3000                 # Mac/Linux

# Change ports in docker-compose.yml or .env files
```

### Database Connection Issues
```bash
# Check if PostgreSQL is running
docker-compose ps

# View database logs
docker-compose logs postgres

# Reset database
docker-compose down -v
docker-compose up -d
```

### Frontend Can't Connect to Backend
1. Check backend is running: http://localhost:4000
2. Verify `NEXT_PUBLIC_API_URL` in `frontend/.env`
3. Check browser console for CORS errors
4. Ensure you're logged in (401 errors mean authentication required)

### Migration Issues
```bash
cd backend

# Reset database and migrations
npx prisma migrate reset

# Create new migration
npx prisma migrate dev --name description

# Apply migrations
npx prisma migrate deploy
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Commit Convention
We follow [Conventional Commits](https://www.conventionalcommits.org/):
- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation changes
- `style:` Code style changes (formatting, etc.)
- `refactor:` Code refactoring
- `test:` Adding or updating tests
- `chore:` Maintenance tasks

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Built with [NestJS](https://nestjs.com/)
- Frontend powered by [Next.js](https://nextjs.org/)
- UI components from [shadcn/ui](https://ui.shadcn.com/)
- Database ORM by [Prisma](https://www.prisma.io/)

---

**Need help?** Check the [CHANGELOG.md](CHANGELOG.md) for recent updates or open an issue on GitHub.
