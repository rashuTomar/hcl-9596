package com.company.vrms.task2;


public class Main {

    public static void main(String[] args) {

        ShippingService service = new ShippingService();

        ShippingStrategy standard = new StandardShipping();
        ShippingStrategy express = new ExpressShipping();

        System.out.println(
                service.calculateShipping(standard)
        );

        System.out.println(
                service.calculateShipping(express)
        );
    }
}