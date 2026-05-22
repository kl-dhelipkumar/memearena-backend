package org.memearena.backend.entity;

import jakarta.persistence.ElementCollection;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;

import java.util.List;

public class Submission {
    @id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    private  String roomCode;

    private String playerEmail;

    @ElementCollection
    private List<String> texts;

    public Submission(long id, String roomCode, String playerEmail, List<String> texts) {
        this.id = id;
        this.roomCode = roomCode;
        this.playerEmail = playerEmail;
        this.texts = texts;
    }

    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public String getRoomCode() {
        return roomCode;
    }

    public void setRoomCode(String roomCode) {
        this.roomCode = roomCode;
    }

    public String getPlayerEmail() {
        return playerEmail;
    }

    public void setPlayerEmail(String playerEmail) {
        this.playerEmail = playerEmail;
    }

    public List<String> getTexts() {
        return texts;
    }

    public void setTexts(List<String> texts) {
        this.texts = texts;
    }
}
