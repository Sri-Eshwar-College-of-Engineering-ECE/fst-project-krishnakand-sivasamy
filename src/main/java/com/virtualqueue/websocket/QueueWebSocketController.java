package com.virtualqueue.websocket;

import com.virtualqueue.dto.TokenDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

/**
 * Handles WebSocket messages from clients.
 * Clients can subscribe to:
 *   /topic/queue/{queueId}  — queue-wide updates
 *   /topic/token/{tokenId}  — personal turn notifications
 */
@Controller
@RequiredArgsConstructor
public class QueueWebSocketController {

    private final SimpMessagingTemplate messagingTemplate;

    // Client sends to /app/queue/{queueId}/ping to request current state
    @MessageMapping("/queue/{queueId}/ping")
    @SendTo("/topic/queue/{queueId}")
    public TokenDTO.QueueUpdateMessage ping(@DestinationVariable Long queueId) {
        return TokenDTO.QueueUpdateMessage.builder()
                .queueId(queueId)
                .message("pong")
                .build();
    }
}
