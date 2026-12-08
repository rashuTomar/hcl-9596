package com.example.basicMockito.service;

import com.example.basicMockito.entity.Student;
import com.example.basicMockito.repository.StudentRepository;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class StudentService {

    private final StudentRepository studentRepository;

    public StudentService(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    public Student save(Student student) {
        return studentRepository.save(student);
    }

    public Optional<Student> existsByEmail(String email) {
        return studentRepository.existsByEmail(email);
    }

    public boolean deleteById(Long id) {
        return studentRepository.deleteById(id);
    }
}