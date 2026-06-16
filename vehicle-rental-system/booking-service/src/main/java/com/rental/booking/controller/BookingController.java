package com.rental.booking.controller;

import com.rental.booking.entity.Booking;
import com.rental.booking.service.BookingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/bookings")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;

    @PostMapping
    public ResponseEntity<Booking> createBooking(
            @RequestBody Booking booking,
            @RequestHeader(value = "X-User-Role", required = false) String role,
            @RequestHeader(value = "X-User-Id", required = false) String tokenUserId,
            @RequestHeader(value = "Authorization", required = false) String token) {

        if (!"CUSTOMER".equalsIgnoreCase(role)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only customers can create bookings");
        }

        // CUSTOMER can only book for themselves
        if (!booking.getUserId().toString().equals(tokenUserId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only create bookings for yourself");
        }

        return ResponseEntity.ok(bookingService.createBooking(booking, token));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Booking> getById(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Role", required = false) String role,
            @RequestHeader(value = "X-User-Id", required = false) String tokenUserId) {

        Booking booking = bookingService.findById(id);

        // CUSTOMER can only view their own booking
        if ("CUSTOMER".equalsIgnoreCase(role) && !booking.getUserId().toString().equals(tokenUserId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only view your own bookings");
        }

        return ResponseEntity.ok(booking);
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Booking>> getByUserId(
            @PathVariable Long userId,
            @RequestHeader(value = "X-User-Role", required = false) String role,
            @RequestHeader(value = "X-User-Id", required = false) String tokenUserId) {

        // CUSTOMER can only get their own bookings
        if ("CUSTOMER".equalsIgnoreCase(role) && !userId.toString().equals(tokenUserId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only view your own bookings");
        }

        return ResponseEntity.ok(bookingService.findByUserId(userId));
    }
}
