package com.example.springSecurityPractical.service;

import com.example.springSecurityPractical.dto.UserRegisterRequestDto;
import com.example.springSecurityPractical.dto.UserRegisterResponseDto;
import com.example.springSecurityPractical.entity.Role;
import com.example.springSecurityPractical.entity.User;
import com.example.springSecurityPractical.repository.RoleRepository;
import com.example.springSecurityPractical.repository.UserRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private UserRepository userRepository;
    private PasswordEncoder passwordEncoder;
    private RoleRepository roleRepository;

    public AuthService(UserRepository userRepository,
                       RoleRepository roleRepository,
                       PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;

    }

    public UserRegisterResponseDto register
            (UserRegisterRequestDto registerRequestDto) {

        User user  = new User();
        user.setUsername(registerRequestDto.getUsername());
        user.setPassword(passwordEncoder.encode(registerRequestDto.getPassword()));
        user.setEnabled(true);

        Role role= roleRepository.findByName("ROLE_USER").get();
        user.getRoles().add(role);


        userRepository.save(user);

        UserRegisterResponseDto responseDto = new UserRegisterResponseDto();
        responseDto.setUsername(user.getUsername());
        responseDto.setMessage("User registered successfully");

        return responseDto;

    }
}
