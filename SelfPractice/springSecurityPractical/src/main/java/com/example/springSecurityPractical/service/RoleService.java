package com.example.springSecurityPractical.service;


import com.example.springSecurityPractical.entity.Role;
import com.example.springSecurityPractical.repository.RoleRepository;
import org.springframework.stereotype.Service;

@Service
public class RoleService {

    private RoleRepository roleRepository;

    public RoleService(RoleRepository roleRepository) {
        this.roleRepository = roleRepository;
    }

    public void addRole(Role role){
        roleRepository.save(role);

    }
}
