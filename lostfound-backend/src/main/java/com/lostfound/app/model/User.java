package com.lostfound.app.model;

import jakarta.persistence.*;
import lombok.*;
import java.util.List;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private String email; // used as username for login

    private String username; // optional, can be same as email
    private String name;
    private String password; // BCrypt hashed
    private Long contact;

    @OneToMany(mappedBy = "reportedBy")
    private List<Item> items;
}
