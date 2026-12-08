package com.example.basicMockito.repository;

import com.example.basicMockito.entity.Student;

import java.util.Optional;

public interface StudentRepository {
    Student save(Student student);
    Optional<Student> existsByEmail(String email);
    boolean deleteById(Long id);
}

