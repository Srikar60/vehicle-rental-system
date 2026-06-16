# Vehicle Rental System - Microservices

## Architecture

```
API Gateway (8080)
    ├── /users/**     → User Service    (8081)
    ├── /vehicles/**  → Vehicle Service (8082)
    ├── /bookings/**  → Booking Service (8083)
    └── /payments/**  → Payment Service (8084)

Eureka Server (8761) ← all services register here
```

## Startup Order

1. **eureka-server** (port 8761)
2. **api-gateway** (port 8080)
3. **user-service** (port 8081)
4. **vehicle-service** (port 8082)
5. **payment-service** (port 8084)
6. **booking-service** (port 8083)

### Run each service:
```bash
cd <service-folder>
mvn spring-boot:run
```

### Eureka Dashboard:
Open http://localhost:8761 — all services should appear as UP.

---

## Postman API Tests (via API Gateway on port 8080)

### 1. User Service

**Register User**
```
POST http://localhost:8080/users/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "CUSTOMER"
}
```

**Login User**
```
POST http://localhost:8080/users/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Get User by ID**
```
GET http://localhost:8080/users/1
```

---

### 2. Vehicle Service

**Add Vehicle**
```
POST http://localhost:8080/vehicles
Content-Type: application/json

{
  "type": "SUV",
  "brand": "Toyota",
  "model": "Fortuner",
  "pricePerDay": 3000.0
}
```

**Get All Vehicles**
```
GET http://localhost:8080/vehicles
```

**Get Vehicle by ID**
```
GET http://localhost:8080/vehicles/1
```

---

### 3. Booking Service

**Create Booking**
```
POST http://localhost:8080/bookings
Content-Type: application/json

{
  "userId": 1,
  "vehicleId": 1,
  "startDate": "2025-01-10",
  "endDate": "2025-01-15"
}
```
→ Booking Service will:
1. Fetch vehicle from Vehicle Service
2. Calculate total = 5 days × 3000 = 15000
3. Call Payment Service → status SUCCESS
4. Save booking with status CONFIRMED

**Get Booking by ID**
```
GET http://localhost:8080/bookings/1
```

**Get Bookings by User ID**
```
GET http://localhost:8080/bookings/user/1
```

---

### 4. Payment Service

**Process Payment (direct)**
```
POST http://localhost:8080/payments
Content-Type: application/json

{
  "bookingId": 1,
  "amount": 15000.0,
  "paymentMode": "CARD"
}
```

**Get Payment by ID**
```
GET http://localhost:8080/payments/1
```

---

## H2 Console Access (for DB inspection)

| Service         | URL                                        |
|----------------|--------------------------------------------|
| User Service   | http://localhost:8081/h2-console           |
| Vehicle Service| http://localhost:8082/h2-console           |
| Booking Service| http://localhost:8083/h2-console           |
| Payment Service| http://localhost:8084/h2-console           |

JDBC URL: `jdbc:h2:mem:<servicename>db` (e.g., `jdbc:h2:mem:userdb`)
Username: `sa` | Password: *(empty)*

---

## Inter-Service Communication Flow

```
POST /bookings
    │
    ├── GET http://VEHICLE-SERVICE/vehicles/{vehicleId}
    │       └── Returns vehicle with pricePerDay
    │
    ├── Calculate: totalAmount = days × pricePerDay
    │
    ├── POST http://PAYMENT-SERVICE/payments
    │       └── Returns payment with status=SUCCESS
    │
    └── Save Booking with status=CONFIRMED
```
