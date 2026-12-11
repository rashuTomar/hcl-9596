package com.company.vrms.task2;

public class ShippingService {
    public double calculateShipping(ShippingStrategy strategy) {
        return strategy.calculateCost();
    }


}
