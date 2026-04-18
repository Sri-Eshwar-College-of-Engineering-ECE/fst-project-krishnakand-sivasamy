package com.virtualqueue.dto;

import com.virtualqueue.entity.Token;
import lombok.*;

import java.time.LocalDateTime;

public class TokenDTO {

    @Data
    public static class JoinRequest {
        private Long queueId;
        private Long userId;
    }

    @Data
    @Builder
    @AllArgsConstructor
    @NoArgsConstructor
    public static class Response {
        private Long id;
        private Integer tokenNumber;
        private Token.TokenStatus status;
        private LocalDateTime joinTime;
        private LocalDateTime servedTime;
        private Integer position;
        private Integer estimatedWaitMinutes;
        private Long queueId;
        private String queueName;
        private Long userId;
        private String userName;
    }

    @Data
    @Builder
    @AllArgsConstructor
    @NoArgsConstructor
    public static class QueueUpdateMessage {
        private Long queueId;
        private String queueName;
        private Integer waitingCount;
        private Integer currentTokenNumber;
        private String message;
    }
}
