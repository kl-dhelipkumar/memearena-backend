package org.memearena.backend.dto;

public class RoomMessageDTO {
    private String roomCode;
    private String message;

    public RoomMessageDTO() {
    }

    public RoomMessageDTO(String roomCode, String message) {
        this.roomCode = roomCode;
        this.message = message;
    }

    public String getRoomCode() {
        return roomCode;
    }

    public void setRoomCode(String roomCode) {
        this.roomCode = roomCode;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}
