package com.example.jpaRelationships.repository;

import com.example.jpaRelationships.entity.Department;
import com.example.jpaRelationships.entity.Student;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Repository;

@Repository
public class StudentRepository {

    @PersistenceContext
    private EntityManager entityManager;


    public void save(Student student, Department department){

        entityManager.persist(student);
    }


}
