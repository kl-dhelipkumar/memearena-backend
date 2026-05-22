package org.memearena.backend.controller;

import org.memearena.backend.dto.ChatMessageDTO;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller;

@Controller
public class ChatController {
    @MessageMapping("/chat")

    @SendTo("/topic/chat")
    public ChatMessageDTO sendMessage(ChatMessageDTO message){
        return message;
    }
}
