package org.memearena.backend.controller;

import org.memearena.backend.entity.Room;
import org.memearena.backend.service.RoomService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/rooms")
public class RoomController {

    @Autowired
    public RoomService roomService;

    @PostMapping("/create")
    public Room createRoom() {
        String email = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getName();
        return roomService.createRoom(email);
    }

    @PostMapping("/join/{roomCode}")
    public String joinRoom(@PathVariable String roomCode) {
        System.out.println("JOIN CONTROLLER HIT");
        String email = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getName();

        return roomService.joinRoom(roomCode, email);
    }

    @GetMapping("/{roomCode}/players")
    public List<String> getPlayersInRoom(@PathVariable String roomCode) {
        return roomService.getPlayerInRoom(roomCode);
    }


    @PostMapping("{roomCode}/start")
    public String post(@PathVariable String roomCode) {
        String email = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getName();
        return roomService.startGame(roomCode, email);
    }


    @PostMapping("/{roomCode}/submit")
    public String submit(@PathVariable String roomCode, @RequestBody List<String> texts) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
         return roomService.submit(roomCode,email,texts);
    }

}
