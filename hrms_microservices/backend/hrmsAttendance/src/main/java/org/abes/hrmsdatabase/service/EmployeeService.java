
package org.abes.hrmsdatabase.service;

import org.abes.hrmsdatabase.model.Employee;
import org.abes.hrmsdatabase.repository.EmployeeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;



@Service
public class EmployeeService {
    @Autowired
    private EmployeeRepository employeeRepository;

    public String createNewEmployee(Employee newEmp){
        employeeRepository.save(newEmp);
        return "Employee is addedd successfully";
    }

    public String createnewEmployee(Employee newEmp){
        return createNewEmployee(newEmp);
    }

    public Employee getEmployeeById(long empid){
        return  employeeRepository.findById(empid).orElse(null);
    }



    public String verification(Employee emp){
        if(employeeRepository.existsByEmail(emp.getEmail())){
            return "Email already exists";
        }
        return "Email is available";
    }

    public String login(Employee emp){
        return employeeRepository.findByEmail(emp.getEmail())
                .filter(existing -> existing.getPassword().equals(emp.getPassword()))
                .map(existing -> "Login successful")
                .orElse("Invalid email or password");
    }

    public Employee DeleteById(long empId){
        return employeeRepository.findById(empId)
                .map(existing -> {
                    employeeRepository.delete(existing);
                    return existing;
                })
                .orElse(null);
    }

    public Employee updateEmployee(long empId, Employee updatedEmployee){
        return employeeRepository.findById(empId)
                .map(existing -> {
                    existing.setEmpName(updatedEmployee.getEmpName());
                    existing.setEmail(updatedEmployee.getEmail());
                    existing.setPassword(updatedEmployee.getPassword());
                    existing.setDesignation(updatedEmployee.getDesignation());
                    existing.setStack(updatedEmployee.getStack());
                    return employeeRepository.save(existing);
                })
                .orElse(null);
    }

}