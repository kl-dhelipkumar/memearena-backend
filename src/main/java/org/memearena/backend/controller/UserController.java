package org.memearena.backend.controller;

import jakarta.validation.Valid;
import org.memearena.backend.dto.LoginRequestDTO;
import org.memearena.backend.dto.UserResponseDTO;
import org.memearena.backend.entity.User;
import org.memearena.backend.enums.Role;
import org.memearena.backend.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/users")
public class UserController {
    @Autowired
    public UserService userService;

    @DeleteMapping("/{id}")
    public String deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return "User deleted successfully";
    }

    @PostMapping("/register")
    public UserResponseDTO registerUser(@Valid @RequestBody User user) {
        user.setRole(Role.USER);
        return userService.saveUser(user);
    }

    @GetMapping
    public List<UserResponseDTO> getAllUser() {
        return userService.getAllUsers();
    }

    @GetMapping("/{id}")
    public UserResponseDTO getUser(@PathVariable Long id) {
        return userService.getUserById(id);
    }

    @PostMapping("/login")
    public String loginUser(@RequestBody LoginRequestDTO loginRequestDTO) {
        return userService.loginUser(loginRequestDTO);
    }

    @GetMapping("/profile")
    public String getProfile() {
        String email = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getName();
        return "Logged in user: " + email;
    }
    @GetMapping("/admin")
    public String adminApi(){
        return "Admin API";
    }
}




