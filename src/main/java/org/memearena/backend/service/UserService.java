package org.memearena.backend.service;

import org.memearena.backend.dto.LoginRequestDTO;
import org.memearena.backend.dto.UserResponseDTO;
import org.memearena.backend.entity.User;
import org.memearena.backend.respository.UserRespository;

import org.memearena.backend.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class UserService {
    @Autowired
    private UserRespository userRespository;
    @Autowired
    private PasswordEncoder passwordEncoder;

    //Saves User Details
    public UserResponseDTO saveUser(User user) {
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        User savedUser = userRespository.save(user);
        return new UserResponseDTO(savedUser.getId(), savedUser.getUsername(), savedUser.getEmail(),savedUser.getRole());
    }

    //Get All Users
    public List<UserResponseDTO> getAllUsers() {
        List<User> users = userRespository.findAll();

        List<UserResponseDTO> responseList = new ArrayList<>();

        for (User user : users) {
            UserResponseDTO dto = new UserResponseDTO(user.getId(), user.getUsername(), user.getEmail(),user.getRole());

            responseList.add(dto);
        }
        return responseList;
    }

    //Get User by ID
    public UserResponseDTO getUserById(Long id) {
        User user = userRespository.findById(id).orElse(null);
        return new UserResponseDTO(user.getId(), user.getUsername(), user.getEmail(),user.getRole());
    }

    //Delete User
    public void deleteUser(Long id) {
        userRespository.deleteById(id);
    }

    //Login User
    public String loginUser(LoginRequestDTO loginRequestDTO) {
        User user = userRespository.findByEmail(loginRequestDTO.getEmail()).orElse(null);
        if (user == null) {
            return "User not found";
        }
        boolean passwordMatches = passwordEncoder.matches(loginRequestDTO.getPassword(), user.getPassword());
        if (!passwordMatches) {
            return "Invalid password";
        }
        return JwtUtil.generateToken(user.getEmail(), user.getRole());
    }

}
