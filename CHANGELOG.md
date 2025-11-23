# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- API KEY field to Create API form with validation
- API KEY column to statistics table view
- Unified API KEY display component with mask/unmask and copy features
- Database migration to make apiKey field required and unique
- Global validation pipe in NestJS backend
- Environment variable support for JWT secret
- .env.example files for backend, frontend, and docker-compose
- Comprehensive .gitignore for temporary files and sensitive data
- Security guidelines in documentation

### Changed
- **BREAKING**: apiKey field is now required for all APIs
- JWT secret moved from hardcoded value to environment variable
- Updated README with comprehensive setup and security guidelines
- Improved CORS configuration with environment variable support

### Fixed
- Validation errors now properly return 400 status instead of 500
- API KEY validation working correctly on both frontend and backend
- Database migration safely handles existing data

### Security
- JWT secret no longer hardcoded in source code
- Database credentials documented as development-only
- Added security best practices documentation
- Implemented proper input validation with class-validator

## [0.1.0] - 2025-11-22

### Added
- Initial project setup
- User authentication (login/register)
- API registry with CRUD operations
- API versioning support
- Health check monitoring
- Dashboard with statistics
- Docker Compose setup for development
- PostgreSQL database with Prisma ORM
- Next.js frontend with Tailwind CSS
- NestJS backend with JWT authentication

### Features
- User roles (ADMIN, EDITOR, VIEWER)
- API status management (ACTIVE, DEPRECATED, BETA)
- Cascade delete for API versions and health logs
- Responsive UI with dark mode support

---

## Version History

- **Unreleased**: API KEY enhancement and security improvements
- **0.1.0**: Initial release with core features

