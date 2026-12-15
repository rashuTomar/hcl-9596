package com.example.networkingDemo;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class PingTestController {

    @PostMapping("/pingtest")
    public Map<String, Object> pingTest(@RequestBody Map<String, String> request) {
        String message = request.getOrDefault("message", "");

        System.out.println("Ping received by backend: " + message);

        return Map.of(
                "received", true,
                "message", "Backend received: " + message
        );
    }
}

