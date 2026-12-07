package com.example.hrmsPayroll.repository;


import com.example.hrmsPayroll.*;

import java.util.Optional;

import com.example.hrmsPayroll.entity.SalaryStructure;
import org.springframework.data.jpa.repository.JpaRepository;



public interface SalaryStructureRepository
        extends JpaRepository<SalaryStructure, Long> {

    Optional<SalaryStructure> findByEmployeeId(Long employeeId);
}