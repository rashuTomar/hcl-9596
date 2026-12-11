package com.company.vrms.task2;

public class ExpressShipping implements ShippingStrategy{
    @Override
    public double calculateCost(){
        return 10.0;
    }
}
