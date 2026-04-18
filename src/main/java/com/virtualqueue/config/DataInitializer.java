package com.virtualqueue.config;

import com.virtualqueue.entity.Queue;
import com.virtualqueue.entity.User;
import com.virtualqueue.repository.QueueRepository;
import com.virtualqueue.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final QueueRepository queueRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() == 0) {
            User admin = User.builder()
                    .name("Admin User")
                    .phone("1234567890")
                    .email("admin@demo.com")
                    .password(passwordEncoder.encode("admin123"))
                    .role(User.Role.ADMIN)
                    .build();

            User customer1 = User.builder()
                    .name("Alice Smith")
                    .phone("5551234567")
                    .email("alice@demo.com")
                    .password(passwordEncoder.encode("password"))
                    .role(User.Role.CUSTOMER)
                    .build();

            User customer2 = User.builder()
                    .name("Bob Jones")
                    .phone("5559876543")
                    .email("bob@demo.com")
                    .password(passwordEncoder.encode("password"))
                    .role(User.Role.CUSTOMER)
                    .build();

            userRepository.saveAll(List.of(admin, customer1, customer2));

            Queue q1 = Queue.builder()
                    .name("Customer Support")
                    .description("General inquiries and support tickets.")
                    .maxSize(50)
                    .avgServiceTimeMinutes(10)
                    .status(Queue.QueueStatus.ACTIVE)
                    .build();

            Queue q2 = Queue.builder()
                    .name("Technical Helpdesk")
                    .description("Hardware and software troubleshooting.")
                    .maxSize(20)
                    .avgServiceTimeMinutes(15)
                    .status(Queue.QueueStatus.ACTIVE)
                    .build();

            Queue q3 = Queue.builder()
                    .name("Billing Inquiries")
                    .description("Questions about invoices and payments.")
                    .maxSize(30)
                    .avgServiceTimeMinutes(5)
                    .status(Queue.QueueStatus.PAUSED)
                    .build();

            queueRepository.saveAll(List.of(q1, q2, q3));
        }
    }
}
