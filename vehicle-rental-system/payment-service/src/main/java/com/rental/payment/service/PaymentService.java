package com.rental.payment.service;

import com.rental.payment.entity.Payment;
import com.rental.payment.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;

    public Payment processPayment(Payment payment) {
        payment.setTransactionId("TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        payment.setPaidAt(LocalDateTime.now());
        if (payment.getPaymentMode() == null) payment.setPaymentMode("CARD");

        // Simulate realistic payment statuses based on payment mode
        switch (payment.getPaymentMode().toUpperCase()) {
            case "CASH":
                // Cash payments are always pending until collected at pickup
                payment.setStatus("PENDING");
                break;
            case "NET_BANKING":
                // Net banking has a 20% chance of failure (simulate bank timeout)
                payment.setStatus(Math.random() < 0.2 ? "FAILED" : "SUCCESS");
                break;
            case "UPI":
                // UPI has a 10% chance of failure (simulate decline)
                payment.setStatus(Math.random() < 0.1 ? "FAILED" : "SUCCESS");
                break;
            default:
                // CARD always succeeds
                payment.setStatus("SUCCESS");
        }

        return paymentRepository.save(payment);
    }

    public Payment findById(Long id) {
        return paymentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Payment not found with id: " + id));
    }

    public List<Payment> findByBookingId(Long bookingId) {
        List<Payment> payments = paymentRepository.findByBookingId(bookingId);
        if (payments.isEmpty())
            throw new RuntimeException("No payment found for booking id: " + bookingId);
        return payments;
    }
}
