package com.rental.booking.dto;

import lombok.Data;

@Data
public class PaymentDto {
    private Long bookingId;
    private Double amount;
    private String paymentMode;
    private String status;
}
