package com.example.jpaRelationships.service;

import com.example.jpaRelationships.entity.Department;
import com.example.jpaRelationships.entity.Student;
import com.example.jpaRelationships.repository.DepartmentRepository;
import com.example.jpaRelationships.repository.StudentRepository;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

@Service
public class StudentService {

    private StudentRepository studentRepository;
    private DepartmentRepository departmentRepository;

    public StudentService(StudentRepository studentRepository, DepartmentRepository departmentRepository) {
        this.studentRepository = studentRepository;
        this.departmentRepository = departmentRepository;
    }

    @Transactional
    public void creatStudent(Student student, Long dept_id){
        Department department= departmentRepository.getDepartmentById(dept_id);
        student.setDepartment(department);
        studentRepository.save(student,department);
    }
}
