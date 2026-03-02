# Booked Frontend - Client Application

The user interface for the "Booked" accommodation booking system. The project is built using the Angular framework with the latest architecture (Standalone Components) and communicates with the Spring Boot backend via a REST API.

### 💻 Technologies and Tools

* **Framework:** Angular 21
* **Language:** TypeScript
* **Styling:** SCSS (Sass) utilizing global variables (`_variables.scss`)
* **Application State and Asynchrony:** RxJS
* **Code Quality:** ESLint, Prettier, Stylelint
* **Package Manager:** npm

### 🏗️ Project Structure

The project follows a feature-based modular structure:

* `src/app/pages/` - Main application views (e.g., `home`, `login-page`, `property-details-page`, `profile-page`, role-specific `dashboard`s).
* `src/app/components/` - An extensive library of reusable components, divided into domains:
  * `shared/` - Common UI elements (buttons, counters, image uploads, forms).
  * `properties/` - Search engine, property lists, room details, reviews.
  * `booking/` - Multi-step form for the booking and payment process.
  * `admin/` / `owner/` - Role-specific tables and management panels.
* `src/app/services/` - Communication with the backend API (Auth, Booking, Property, Review, User, files).
* `src/app/interfaces/` - TypeScript type definitions and DTO models (e.g., `User`, `Property`, `BookingRequest`), reflecting backend objects.
* `src/app/core/` - Key application mechanisms:
  * `guards/` - Routing guards (`auth.guard.ts`, `role.guard.ts`) restricting access for unauthenticated or unauthorized users.
  * `interceptors/` - HTTP interceptors (`auth.interceptor.ts` automatically attaches the JWT token to each request, `http-error.interceptor.ts` globally handles server errors).

### 🌟 Key Features

* **Advanced Search:** The ability to filter, sort, and browse search history.
* **Booking Process:** An intuitive interface for selecting dates and rooms, featuring an integrated authentication process during booking.
* **Account and Image Management:** Profile editing, viewing bookings, and a custom image upload mechanism with preview support.
* **Dedicated Dashboards:** Extensive table views for Owners (adding rooms, managing bookings) and Administrators (banning users, verifying properties, handling reports).

### ⚙️ Setup Instructions (Development)

#### Requirements:
* Node.js (recommended version: 18.x or newer)
* npm (usually installed with Node.js)

#### Installation Steps:

1. Navigate to the `booked-frontend` folder:
   `cd booked-frontend`

2. Install all required dependencies:
   `npm install`

3. Start the development server:
   `npm start`
   *(Note: `npm start` executes the `ng serve` command by default)*

The application will run at: `http://localhost:4200/`. The app will automatically reload if you change any of the source files.

#### Environments:
The API endpoint is configured in environment files:
* `src/environments/environment.development.ts` (for local development)
* `src/environments/environment.ts` (for production / Docker environment)

### 🛠️ Linting and Formatting
Linters are configured to maintain code consistency across the project. You can run them using scripts (if added to `package.json`):
`npm run lint`       *(Runs ESLint)*
`npm run format`     *(Formats code using Prettier)*

### 🐳 Production Build and Docker
The project includes a `Dockerfile`, which most likely uses NGINX to serve static files. 
To build an optimized version of the application without Docker, run:
`npm run build`
The output files will be generated in the `dist/` folder.
