package com.rental.booking.service;

import com.rental.booking.dto.PaymentDto;
import com.rental.booking.dto.VehicleDto;
import com.rental.booking.entity.Booking;
import com.rental.booking.repository.BookingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepository bookingRepository;
    private final WebClient.Builder webClientBuilder;

    public Booking createBooking(Booking booking, String token) {
        // Step 1: Fetch vehicle details
        VehicleDto vehicle;
        try {
            vehicle = webClientBuilder.build()
                    .get()
                    .uri("http://VEHICLE-SERVICE/vehicles/" + booking.getVehicleId())
                    .header("Authorization", token)
                    .retrieve()
                    .bodyToMono(VehicleDto.class)
                    .block();
        } catch (WebClientResponseException e) {
            throw new RuntimeException("Vehicle not found with id: " + booking.getVehicleId());
        }

        // Step 2: Calculate total cost
        long days = ChronoUnit.DAYS.between(booking.getStartDate(), booking.getEndDate());
        if (days <= 0) throw new RuntimeException("End date must be after start date");
        double totalAmount = days * vehicle.getPricePerDay();
        booking.setTotalAmount(totalAmount);

        // Step 3: Save booking first to get real ID
        booking.setStatus("PENDING");
        Booking savedBooking = bookingRepository.save(booking);

        // Step 4: Call Payment Service with real bookingId
        PaymentDto paymentRequest = new PaymentDto();
        paymentRequest.setBookingId(savedBooking.getId());
        paymentRequest.setAmount(totalAmount);
        paymentRequest.setPaymentMode(booking.getPaymentMode() != null ? booking.getPaymentMode() : "CARD");

        try {
            PaymentDto paymentResponse = webClientBuilder.build()
                    .post()
                    .uri("http://PAYMENT-SERVICE/payments")
                    .header("Authorization", token)
                    .bodyValue(paymentRequest)
                    .retrieve()
                    .bodyToMono(PaymentDto.class)
                    .block();

            savedBooking.setStatus("SUCCESS".equals(paymentResponse.getStatus()) ? "CONFIRMED" : "FAILED");
        } catch (Exception e) {
            savedBooking.setStatus("FAILED");
        }

        return bookingRepository.save(savedBooking);
    }

    public Booking findById(Long id) {
        return bookingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found with id: " + id));
    }

    public List<Booking> findByUserId(Long userId) {
        List<Booking> bookings = bookingRepository.findByUserId(userId);
        if (bookings.isEmpty()) {
            throw new RuntimeException("No bookings found for user id: " + userId);
        }
        return bookings;
    }
}
