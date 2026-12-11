package com.company.vrms.task1;
public class UserService {

    private UserValidator validator;
    private UserRepository repository;
    private EmailService emailService;

    public UserService() {
        this.validator = new UserValidator();
        this.repository = new UserRepository();
        this.emailService = new EmailService();
    }

    public void register(String email, String pwd) {

        validator.validate(email, pwd);

        repository.save(email, pwd);

        emailService.sendEmail(email);

    }
}