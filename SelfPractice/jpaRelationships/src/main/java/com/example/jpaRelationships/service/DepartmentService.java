package com.example.jpaRelationships.service;


import com.example.jpaRelationships.entity.Department;
import com.example.jpaRelationships.repository.DepartmentRepository;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

@Service
public class DepartmentService {
    private DepartmentRepository departmentRepository;

    public DepartmentService(DepartmentRepository departmentRepository) {
        this.departmentRepository = departmentRepository;
    }

    @Transactional
    public void createDepartment(Department department){
        departmentRepository.save(department);

    }
}
