package com.lostfound.app.repository;

import com.lostfound.app.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {


     Optional<User> findByEmail(String email); //for login/auth
     //Optional<User> findByUsername(String username);


}
