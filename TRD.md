# Technical Requirement Document - ReuseHub (V1)

## 1. System Architecture Overview

### Recommended Architecture: Modular Monolith (NOT microservices)

One campus, one product, one codebase. Keep it modular internally, not distributed.

### High-Level Components

```
[ Next.js Frontend ]
        |
        | HTTPS (REST API)
        |
[ Spring Boot Backend ]
        |
        | JPA / ORM
        |
[ MySQL Database ]
        |
[ Object Storage (Images - S3/GCS) ]
```

### Core Backend Modules

- Auth Module
- User Module
- Listing Module
- Chat Module
- Transaction Module
- Notification Module (lightweight)

## 2. Frontend Responsibilities (Next.js)

Frontend contains orchestration + UI only. No business rules.

### Responsibilities

- Authentication (token storage, session handling)
- Form handling (listing creation, edits)
- Rendering feeds (SSR/CSR hybrid)
- Chat UI (WebSocket or polling)
- API integration layer
- Basic state management (minimal, avoid over-centralizing)

### Key Pages

- Home Feed
- Listing Detail
- Create/Edit Listing
- Chat Interface
- Profile Dashboard

### Frontend Must NOT Do

- Price validation logic
- Transaction state handling
- Trust or security decisions

## 3. Backend Responsibilities (Spring Boot)

### Auth Service

- Email verification
- JWT generation
- Session validation

### User Service

- Profile management
- Rating aggregation

### Listing Service

- CRUD operations
- Filtering and search
- Status transitions (ACTIVE -> SOLD)

### Chat Service

- Real-time messaging (WebSocket preferred)
- Item-scoped chat rooms

### Transaction Service

- Offer handling
- Swap logic
- Request lifecycle (PENDING -> ACCEPTED -> COMPLETED)

### Notification Service (basic)

- Trigger events -> store notifications
- Email fallback

## 4. Database Schema Proposal (MySQL)

### Users Table

```
id (PK)
email (unique)
password_hash
name
profile_image_url
department
rating_avg
rating_count
is_active
email_verified
created_at
updated_at
```

### Listings Table

```
id (PK)
user_id (FK)
title
description
category
condition
listing_type (SELL | SWAP | DONATE)
price (nullable)
status (ACTIVE | RESERVED | SOLD | SWAPPED | DONATED)
created_at
updated_at
```

### Listing_Images Table

```
id (PK)
listing_id (FK)
image_url
```

### Chats Table

```
id (PK)
listing_id (FK)
buyer_id (FK)
seller_id (FK)
created_at
```

### Messages Table

```
id (PK)
chat_id (FK)
sender_id (FK)
content
created_at
```

### Transactions Table

```
id (PK)
listing_id (FK)
buyer_id (FK)
seller_id (FK)
status (PENDING | ACCEPTED | COMPLETED | CANCELLED)
created_at
updated_at
```

### Swap_Offers Table

```
id (PK)
listing_id (FK)
offered_listing_id (FK)
status (PENDING | ACCEPTED | REJECTED)
```

### Ratings Table

```
id (PK)
from_user_id
to_user_id
transaction_id
rating (1-5)
comment
```

### Notifications Table

```
id (PK)
user_id
type
message
is_read
created_at
```

## 5. API Structure (REST)

### Auth

```
POST /auth/register
POST /auth/login
POST /auth/verify-email
POST /auth/logout
```

### Users

```
GET /users/me
GET /users/{id}
```

### Listings

```
POST   /listings
GET    /listings
GET    /listings/{id}
PUT    /listings/{id}
DELETE /listings/{id}
PATCH  /listings/{id}/status
```

### Search and Filters

```
GET /listings?category=&price_min=&price_max=&type=&keyword=
```

### Chat

```
GET  /chats/{listingId}
POST /messages
GET  /messages/{chatId}
```

WebSocket endpoint:

```
/ws/chat
```

### Transactions

```
POST /transactions/request
POST /transactions/{id}/accept
POST /transactions/{id}/complete
POST /transactions/{id}/cancel
```

### Swap

```
POST /swaps
POST /swaps/{id}/accept
POST /swaps/{id}/reject
```

### Notifications

```
GET /notifications
PATCH /notifications/{id}/read
```

## 6. Authentication Strategy

### JWT-Based Authentication

Flow:

1. User logs in
2. Backend issues:
   - Access token (short-lived)
   - Refresh token (optional for V1)

Storage:

- Frontend uses HTTP-only cookies

Email Verification:

- Token-based verification link

Avoid:

- OAuth for V1
- Complex RBAC (only admin vs user)

## 7. Third-Party Dependencies

- Email: SMTP-based provider (e.g., SendGrid)
- Object Storage: S3-compatible (AWS S3 or equivalent)
- Image processing: server-side resize and format validation
- Observability: application logs + metrics (Prometheus/Grafana optional)

## 8. Scalability Considerations (Lean)

- Start single-region, single database instance
- Use read replicas only when needed
- Use CDN for listing images
- Queue background jobs for email and notifications
- Avoid premature sharding or microservices
