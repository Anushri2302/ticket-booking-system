const express = require("express");
const Database = require("better-sqlite3");

const app = express();
const dbPath = process.env.VERCEL
    ? "/tmp/tickets.db"
    : "tickets.db";

const db = new Database(dbPath);

app.use(express.json());
app.use(express.static("public"));

/* ---------------- DATABASE ---------------- */

db.exec(`
CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    venue TEXT NOT NULL,
    date TEXT NOT NULL,
    time TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS seats (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_id INTEGER NOT NULL,
    seat_number TEXT NOT NULL,
    category TEXT NOT NULL,
    price INTEGER NOT NULL,
    booked INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    booking_ref TEXT UNIQUE NOT NULL,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    event_id INTEGER NOT NULL,
    total INTEGER NOT NULL,
    status TEXT DEFAULT 'confirmed',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS booking_seats (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    booking_id INTEGER NOT NULL,
    seat_id INTEGER NOT NULL
);
`);

/* ---------------- SAMPLE DATA ---------------- */

const eventCount = db
    .prepare("SELECT COUNT(*) AS count FROM events")
    .get();

if (eventCount.count === 0) {

    const insertEvent = db.prepare(`
        INSERT INTO events (name, type, venue, date, time)
        VALUES (?, ?, ?, ?, ?)
    `);

    const event1 = insertEvent.run(
        "Avengers: Endgame",
        "Movie",
        "PVR Cinemas",
        "25 August 2026",
        "7:30 PM"
    );

    const event2 = insertEvent.run(
        "Coldplay Live",
        "Concert",
        "City Arena",
        "30 August 2026",
        "6:00 PM"
    );

    const event3 = insertEvent.run(
        "Interstellar",
        "Movie",
        "INOX Theatre",
        "2 September 2026",
        "8:00 PM"
    );

    const insertSeat = db.prepare(`
        INSERT INTO seats
        (event_id, seat_number, category, price)
        VALUES (?, ?, ?, ?)
    `);

    function createSeats(eventId) {

        // Premium rows A and B
        for (let row of ["A", "B"]) {
            for (let i = 1; i <= 8; i++) {
                insertSeat.run(
                    eventId,
                    row + i,
                    "Premium",
                    500
                );
            }
        }

        // Standard rows C and D
        for (let row of ["C", "D"]) {
            for (let i = 1; i <= 8; i++) {
                insertSeat.run(
                    eventId,
                    row + i,
                    "Standard",
                    300
                );
            }
        }
    }

    createSeats(event1.lastInsertRowid);
    createSeats(event2.lastInsertRowid);
    createSeats(event3.lastInsertRowid);
}

/* ---------------- EVENTS ---------------- */

app.get("/api/events", (req, res) => {

    const events = db.prepare(`
        SELECT * FROM events
        ORDER BY id
    `).all();

    res.json(events);
});

/* ---------------- SEATS ---------------- */

app.get("/api/events/:eventId/seats", (req, res) => {

    const seats = db.prepare(`
        SELECT *
        FROM seats
        WHERE event_id = ?
        ORDER BY id
    `).all(req.params.eventId);

    res.json(seats);
});

/* ---------------- BOOKING ---------------- */

app.post("/api/book", (req, res) => {

    const {
        eventId,
        seatIds,
        customerName,
        customerEmail
    } = req.body;

    if (
        !customerName ||
        !customerEmail ||
        !seatIds ||
        seatIds.length === 0
    ) {
        return res.status(400).json({
            message: "Please enter your details and select seats."
        });
    }

    const seats = db.prepare(`
        SELECT *
        FROM seats
        WHERE id IN (${seatIds.map(() => "?").join(",")})
    `).all(...seatIds);

    if (seats.length !== seatIds.length) {
        return res.status(400).json({
            message: "Invalid seat selection."
        });
    }

    const alreadyBooked = seats.some(seat => seat.booked === 1);

    if (alreadyBooked) {
        return res.status(400).json({
            message: "One of the selected seats has already been booked."
        });
    }

    const wrongEvent = seats.some(
        seat => Number(seat.event_id) !== Number(eventId)
    );

    if (wrongEvent) {
        return res.status(400).json({
            message: "Invalid seat selection."
        });
    }

    const total = seats.reduce(
        (sum, seat) => sum + seat.price,
        0
    );

    const bookingRef =
        "BK-" +
        Math.floor(100000 + Math.random() * 900000);

    const createBooking = db.transaction(() => {

        // Check again inside transaction
        for (const seat of seats) {

            const result = db.prepare(`
                UPDATE seats
                SET booked = 1
                WHERE id = ?
                AND booked = 0
            `).run(seat.id);

            if (result.changes === 0) {
                throw new Error("Seat already booked");
            }
        }

        const booking = db.prepare(`
            INSERT INTO bookings
            (
                booking_ref,
                customer_name,
                customer_email,
                event_id,
                total
            )
            VALUES (?, ?, ?, ?, ?)
        `).run(
            bookingRef,
            customerName,
            customerEmail,
            eventId,
            total
        );

        for (const seat of seats) {

            db.prepare(`
                INSERT INTO booking_seats
                (booking_id, seat_id)
                VALUES (?, ?)
            `).run(
                booking.lastInsertRowid,
                seat.id
            );
        }
    });

    try {

        createBooking();

        res.json({
            success: true,
            message: "Booking confirmed!",
            bookingRef,
            total
        });

    } catch (error) {

        res.status(400).json({
            message:
                "One of the seats was booked by another customer."
        });
    }
});

/* ---------------- BOOKING HISTORY ---------------- */

app.get("/api/bookings/:email", (req, res) => {

    const bookings = db.prepare(`
        SELECT
            b.*,
            e.name AS event_name,
            e.venue,
            e.date,
            e.time
        FROM bookings b
        JOIN events e
        ON e.id = b.event_id
        WHERE b.customer_email = ?
        ORDER BY b.id DESC
    `).all(req.params.email);

    for (const booking of bookings) {

        booking.seats = db.prepare(`
            SELECT
                s.seat_number,
                s.category
            FROM booking_seats bs
            JOIN seats s
            ON s.id = bs.seat_id
            WHERE bs.booking_id = ?
        `).all(booking.id);
    }

    res.json(bookings);
});

/* ---------------- CANCEL BOOKING ---------------- */

app.post("/api/bookings/:bookingRef/cancel", (req, res) => {

    const booking = db.prepare(`
        SELECT *
        FROM bookings
        WHERE booking_ref = ?
    `).get(req.params.bookingRef);

    if (!booking) {

        return res.status(404).json({
            message: "Booking not found."
        });
    }

    if (booking.status === "cancelled") {

        return res.status(400).json({
            message: "Booking already cancelled."
        });
    }

    const bookingSeats = db.prepare(`
        SELECT seat_id
        FROM booking_seats
        WHERE booking_id = ?
    `).all(booking.id);

    const cancel = db.transaction(() => {

        db.prepare(`
            UPDATE bookings
            SET status = 'cancelled'
            WHERE id = ?
        `).run(booking.id);

        for (const seat of bookingSeats) {

            db.prepare(`
                UPDATE seats
                SET booked = 0
                WHERE id = ?
            `).run(seat.seat_id);
        }
    });

    cancel();

    res.json({
        message: "Booking cancelled successfully."
    });
});

/* ---------------- SERVER ---------------- */

const PORT = process.env.PORT || 3000;

if (!process.env.VERCEL) {
    app.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}`);
    });
}

module.exports = app;