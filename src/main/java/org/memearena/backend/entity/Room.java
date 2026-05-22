package org.memearena.backend.entity;

import jakarta.persistence.*;
import org.memearena.backend.enums.MemeType;

@Entity
public class Room {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private String roomcode;

    private String ownerEmail;

    private boolean gameStarted;

    private int currentRound;

    private String currentPrompt;

    private boolean acceptingSubmissions;

    private MemeType currentMemeType;

    public Room() {

    }

    public Room(Long id, String roomcode, String ownerEmail, boolean gameStarted, int currentRound, String currentPrompt, boolean acceptingSubmissions, MemeType currentMemeType) {
        this.id = id;
        this.roomcode = roomcode;
        this.ownerEmail = ownerEmail;
        this.gameStarted = gameStarted;
        this.currentRound = currentRound;
        this.currentPrompt = currentPrompt;
        this.acceptingSubmissions = acceptingSubmissions;
        this.currentMemeType=currentMemeType;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getRoomcode() {
        return roomcode;
    }

    public void setRoomcode(String roomcode) {
        this.roomcode = roomcode;
    }

    public String getOwnerEmail() {
        return ownerEmail;
    }

    public void setOwnerEmail(String ownerEmail) {
        this.ownerEmail = ownerEmail;
    }

    public boolean isGameStarted() {
        return gameStarted;
    }

    public void setGameStarted(boolean gameStarted) {
        this.gameStarted = gameStarted;
    }

    public int getCurrentRound() {
        return currentRound;
    }

    public void setCurrentRound(int currentRound) {
        this.currentRound = currentRound;
    }

    public String getCurrentPrompt() {
        return currentPrompt;
    }

    public void setCurrentPrompt(String currentPrompt) {
        this.currentPrompt = currentPrompt;
    }

    public boolean isAcceptingSubmissions() {
        return acceptingSubmissions;
    }

    public void setAcceptingSubmissions(boolean acceptingSubmissions) {
        this.acceptingSubmissions = acceptingSubmissions;
    }

    public MemeType getCurrentMemeType() {
        return currentMemeType;
    }

    public void setCurrentMemeType(MemeType currentMemeType) {
        this.currentMemeType = currentMemeType;
    }
}
