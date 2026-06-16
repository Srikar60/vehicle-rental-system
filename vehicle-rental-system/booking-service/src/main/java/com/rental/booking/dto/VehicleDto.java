package com.rental.booking.dto;

import lombok.Data;

@Data
public class VehicleDto {
    private Long id;
    private String type;
    private String brand;
    private String model;
    private Double pricePerDay;
}
