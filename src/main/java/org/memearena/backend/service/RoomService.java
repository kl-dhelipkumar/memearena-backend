package org.memearena.backend.service;

import org.memearena.backend.entity.Room;
import org.memearena.backend.entity.RoomPlayer;
import org.memearena.backend.entity.Submission;
import org.memearena.backend.enums.MemeType;
import org.memearena.backend.respository.RoomPlayerRepository;
import org.memearena.backend.respository.RoomRepository;
import org.memearena.backend.respository.SubmissionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;


@Service
public class RoomService {
    @Autowired
    private RoomRepository roomRepository;
    @Autowired
    private RoomPlayerRepository roomPlayerRepository;
    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Autowired
    private SubmissionRepository submissionRepository;

    public Room createRoom(String ownerEmail) {

        String roomCode = generateRoomCode();
        Room room = new Room();
        room.setRoomcode(roomCode);
        room.setOwnerEmail(ownerEmail);
        room.setGameStarted(false);
        roomRepository.save(room);
        return room;
    }

    private String generateRoomCode() {

        String chars = "ABCDEFGHIJKLMNOPQRSTUVWXZ1234567890";
        StringBuilder code = new StringBuilder();
        Random random = new Random();

        for (int i = 0; i < 6; i++) {
            code.append(
                    chars.charAt(
                            random.nextInt(chars.length())
                    )
            );
        }
        return code.toString();
    }

    public String joinRoom(String roomCode, String playerEmail) {
        System.out.println(roomCode);
        System.out.println(playerEmail);
        Room room = roomRepository
                .findByRoomcode(roomCode)
                .orElse(null);

        if (room == null) {
            return "Room not found";
        }
        RoomPlayer player = new RoomPlayer();
        player.setRoomCode(roomCode);
        player.setPlayerEmail(playerEmail);
        player.setScore(0);
        roomPlayerRepository.save(player);

        messagingTemplate.convertAndSend("/topic/room/" + roomCode, playerEmail + " joined room");
        return "Joined room successfully";
    }

    public List<String> getPlayerInRoom(String roomCode) {
        List<RoomPlayer> players = roomPlayerRepository.findByRoomCode(roomCode);
        List<String> emails = new ArrayList<>();

        for (RoomPlayer player : players) {
            emails.add(player.getPlayerEmail());
        }
        return emails;
    }

    public String startGame(String roomCode, String email) {
        Room room = roomRepository
                .findByRoomcode(roomCode)
                .orElse(null);
        MemeType type = getRandomType();
        room.setCurrentMemeType(type);
        if (room == null) {
            return "Room not found";
        }
        if (!room.getOwnerEmail().equals(email)) {
            return "Only owner can start the game";
        }
        if (room.isGameStarted()) {
            return "Game already started";
        }
        room.setGameStarted(true);

        room.setCurrentRound(1);

        String prompt = generatePrompt();

        room.setCurrentPrompt(prompt);

        room.setAcceptingSubmissions(true);

        roomRepository.save(room);

        messagingTemplate.convertAndSend("/topic/room/" + roomCode, "Game Started");

        return "Game started successfully";

    }

    private MemeType getRandomType() {
        MemeType[] types = MemeType.values();
        return types[new Random().nextInt(types.length)];
    }

    private String generatePrompt() {
        String[] prompts = {
                "hi"
        };
        Random random = new Random();
        return prompts[random.nextInt(prompts.length)];
    }

    public String submit(String roomCode, String email, List<String> texts) {
        Submission submission = new Submission();

        submission.setRoomCode(roomCode);
        submission.setPlayerEmail(email);
        submission.setTexts(texts);

        return "Submitted successfully";
    }
}

