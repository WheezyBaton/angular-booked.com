# Booked API - Booking System Backend

This module is the core of the accommodation booking system. It is a REST API application built with Java and the Spring Boot framework. It handles business logic, user authorization, database management, and the processing of payments and bookings.

### 🛠️ Tech Stack

* **Language:** Java (version 17)
* **Framework:** Spring Boot 3
* **Database:** PostgreSQL
* **ORM:** Spring Data JPA / Hibernate
* **Security:** Spring Security + JWT (JSON Web Tokens)
* **API Documentation:** SpringDoc OpenAPI (Swagger UI)
* **Build Tool:** Maven
* **Other:** Lombok (boilerplate code reduction), Docker

### 📂 Architecture and Package Structure

The project is organized according to a classic layered architecture, ensuring clarity and ease of maintenance:

* `config/` - Application configurations (e.g., CORS, Swagger/OpenAPI).
* `controller/` - REST API entry points (Endpoints for Properties, Users, Bookings, Auth, Admin).
* `service/` - Application business logic (e.g., checking room availability, price calculation).
* `repository/` - Spring Data JPA interfaces for communication with the PostgreSQL database.
* `model/` - Database entities (User, Property, Room, Booking, Review, Report).
* `dto/` - Data Transfer Objects, divided into `request/` (input data) and `response/` (returned data).
* `security/` - Spring Security configuration, request filters (`JwtAuthenticationFilter`), and JWT token handling.
* `exception/` - Global error handling (`GlobalExceptionHandler`), returning uniform error responses to the frontend.

### 🔐 Key Mechanisms

1. **Authorization (JWT):** Every user receives a JWT token upon logging in. This token defines the role (`USER`, `OWNER`, `ADMIN`) and is verified with every request to secured endpoints.
2. **Role-Based Access Control (RBAC):** Security annotations protect specific paths (e.g., only an `OWNER` can modify their properties, only an `ADMIN` has access to reports).
3. **File Management:** A dedicated `FileService` and `FileController` handle uploading and downloading images (e.g., property photos, avatars).

### 🚀 Local Setup

#### Prerequisites:
* Java Development Kit (JDK) 17 or newer.
* Maven (optional, the project includes the `mvnw` wrapper).
* A running instance of PostgreSQL.

#### Installation Steps:

1. **Database Configuration:**
   Open the `src/main/resources/application.yml` file and ensure that the PostgreSQL credentials are correct (URL, username, password). The project includes `data.sql` / `data-postgres.sql` files that initialize basic data (e.g., default roles).

2. **Compile and Run:**
   In the terminal, inside the `booked.backend` folder, run:
   `./mvnw clean install`
   `./mvnw spring-boot:run`

3. **Swagger Documentation:**
   Once the application is running, full interactive API documentation will be available at:
   `http://localhost:8080/swagger-ui.html`

### 🐳 Docker
The application includes a `Dockerfile`. To build the image locally:
`docker build -t booked-backend .`
It is recommended to run the container using the `docker-compose.yml` file from the root directory of the project.
