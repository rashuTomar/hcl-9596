package com.example.jpaRelationships.controller;


import com.example.jpaRelationships.entity.Student;
import com.example.jpaRelationships.service.StudentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/students")
public class StudentController {
    private StudentService studentService;
    public  StudentController(StudentService studentService){
        this.studentService = studentService;
    }

    @PostMapping("/{dept_id}")
    public ResponseEntity<String> createStudent(@RequestBody Student student,
                                                    @PathVariable Long dept_id){
        studentService.creatStudent(student, dept_id);
        return ResponseEntity.ok("Student created successfully");
    }
}
