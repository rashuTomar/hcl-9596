package com.example.springSecurityPractical.dto;

import jakarta.persistence.Entity;
import lombok.Getter;
import lombok.Setter;


@Getter
@Setter
public class UserRegisterRequestDto {

    private String username;
    private String password;

}
