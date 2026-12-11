package com.company.vrms.task1;

public class Main {

    public static void main(String[] args) {

        UserService userService = new UserService();

        userService.register("test@gmail.com", "123456");

    }
}
