# Ticket Booking System

A simple web-based ticket booking application built using **HTML, CSS, JavaScript, Node.js, Express.js, and SQLite**.

The application allows users to browse events, select seats from a visual seat map, book multiple seats, view booking history using their email address, and cancel existing bookings.

## Features

* Browse movies and concerts
* Search events by name, type, or venue
* View event venue, date, and time
* Visual seat-selection interface
* Premium and Standard seat categories
* Select multiple seats in one booking
* Automatic total price calculation
* Customer name and email collection
* Unique booking reference generation
* View booking history using email
* Cancel confirmed bookings
* Cancelled seats become available again
* Prevent booking seats that are already booked
* SQLite database for storing events, seats, and booking information

## Technologies Used

### Frontend

* HTML5
* CSS3
* Vanilla JavaScript

### Backend

* Node.js
* Express.js

### Database

* SQLite
* better-sqlite3

## Project Structure

ticket-booking/
├── public/
│   └── index.html
├── server.js
├── package.json
├── package-lock.json
├── .gitignore
└── README.md

The SQLite database file `tickets.db` is created automatically when the server is started for the first time.

The database file is excluded from Git using `.gitignore`.

## Installation

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Open the project directory

```bash
cd ticket-booking-system
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the server

```bash
npm start
```

If the start script is not configured, the server can also be started using:

```bash
node server.js
```

### 5. Open the application

Open the following address in a browser:

http://localhost:3000

## How the Application Works

### 1. Browse Events

The home page displays the available movies and concerts.

Users can also search for an event using the search bar.

### 2. Select an Event

Click **Book Tickets** on an event to open its seat-selection page.

The application displays:

* Event name
* Venue
* Date
* Time
* Seat layout
* Seat category
* Seat price

### 3. Select Seats

Seats are displayed using different statuses:

* **Green** — Available
* **Orange** — Selected
* **Grey** — Booked

Users can select multiple available seats.

### 4. Calculate Price

The total booking price is calculated automatically based on the selected seats.

The current sample pricing is:

| Category | Price |
| -------- | ----: |
| Premium  |  ₹500 |
| Standard |  ₹300 |

Premium seats are located in rows **A and B**.

Standard seats are located in rows **C and D**.

### 5. Confirm Booking

The customer enters:

* Name
* Email address

After clicking **Confirm Booking**, the backend creates the booking and generates a unique booking reference.

Example:

BK-583291

The selected seats are then marked as booked.

### 6. View Booking History

The **My Bookings** section allows users to enter their email address and view bookings associated with that email.

Each booking displays:

* Event name
* Booking reference
* Venue
* Date and time
* Selected seats
* Total amount
* Booking status

### 7. Cancel Booking

A confirmed booking can be cancelled from the booking-history page.

When a booking is cancelled:

Confirmed Booking
        ↓
Booking Cancelled
        ↓
Seats Released
        ↓
Seats Available Again


## Sample Events

The database automatically creates sample events when it is first generated.

These include:

* Avengers: Endgame
* Coldplay Live
* Interstellar

Each event has its own set of Premium and Standard seats.

## Booking Flow


Browse Events
      ↓
Select Event
      ↓
View Seat Map
      ↓
Select Seats
      ↓
Enter Customer Details
      ↓
Confirm Booking
      ↓
Booking Reference Generated
      ↓
View Booking History
      ↓
Cancel Booking if Required


## Database

The application uses four SQLite tables.

### `events`

Stores event information such as:

* Event name
* Event type
* Venue
* Date
* Time

### `seats`

Stores:

* Event ID
* Seat number
* Seat category
* Price
* Booking status

### `bookings`

Stores:

* Booking reference
* Customer name
* Customer email
* Event
* Total amount
* Booking status
* Creation time

### `booking_seats`

Connects individual seats with their corresponding booking.

## API Endpoints

| Method | Endpoint                           | Description                                |
| ------ | ---------------------------------- | ------------------------------------------ |
| GET    | `/api/events`                      | Retrieve all events                        |
| GET    | `/api/events/:eventId/seats`       | Retrieve seats for an event                |
| POST   | `/api/book`                        | Create a new booking                       |
| GET    | `/api/bookings/:email`             | Retrieve bookings associated with an email |
| POST   | `/api/bookings/:bookingRef/cancel` | Cancel a booking                           |

## Basic Booking Protection

Before confirming a booking, the backend checks whether the selected seats are still available.

The seat update is performed inside a database transaction so that a seat that has already been booked cannot be successfully booked again through the normal booking API.

## Limitations

This is a simplified academic version of a ticket booking system.

The current implementation does not include:

* User login or registration
* Admin dashboard
* Organiser dashboard
* Online payment gateway
* QR-code tickets
* Email notifications
* Temporary seat-hold timers
* Waitlist management
* Advanced role-based authentication

## Possible Future Improvements

The project can be extended with:

* Customer authentication
* Admin and organiser roles
* Event creation dashboard
* Temporary seat reservation timers
* QR-code ticket generation
* Email booking confirmation
* Online payments
* Waitlist functionality
* Revenue analytics
* Hosted production database

## Running the Project Locally

```bash
npm install
npm start
```

Then visit:
http://localhost:3000

<img width="1918" height="710" alt="image" src="https://github.com/user-attachments/assets/bc9611e4-027a-4f6d-b813-8a2c31dccb4f" />

<img width="1280" height="893" alt="image" src="https://github.com/user-attachments/assets/93928cf8-3314-4c48-9305-7de0bcf05b6d" />
<img width="1187" height="619" alt="image" src="https://github.com/user-attachments/assets/137030e7-d882-4d67-83f9-f300f64c6342" />

<img width="622" height="696" alt="image" src="https://github.com/user-attachments/assets/669f901c-6892-4d5c-9171-828e7003eef3" />


