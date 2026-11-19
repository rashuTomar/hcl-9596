package com.example.springSecurityPractical.controller;


import com.example.springSecurityPractical.dto.UserRegisterRequestDto;
import com.example.springSecurityPractical.dto.UserRegisterResponseDto;
import com.example.springSecurityPractical.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private AuthService authService;

    @GetMapping("/hello")
    public String hello() {
        return "Hello, User!";
    }

    @PostMapping("/register")
    public ResponseEntity<UserRegisterResponseDto> register(
            @RequestBody
            UserRegisterRequestDto registerRequestDto){
          return ResponseEntity.ok(authService.register(registerRequestDto));
    }


}
