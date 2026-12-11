package com.company.vrms.task1;
public class UserValidator {

    public void validate(String email, String pwd) {

        if (email == null || !email.contains("@")) {
            throw new RuntimeException("Invalid email");
        }

        if (pwd == null || pwd.length() < 6) {
            throw new RuntimeException("Password too short");
        }
    }
}