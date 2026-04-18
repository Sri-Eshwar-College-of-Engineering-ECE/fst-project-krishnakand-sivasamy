package com.virtualqueue.dto;

import com.virtualqueue.entity.Queue;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.time.LocalDateTime;

public class QueueDTO {

    @Data
    public static class CreateRequest {
        @NotBlank private String name;
        private String description;
        @NotNull @Min(1) private Integer maxSize;
        @Min(1) private Integer avgServiceTimeMinutes = 5;
    }

    @Data
    @Builder
    @AllArgsConstructor
    @NoArgsConstructor
    public static class Response {
        private Long id;
        private String name;
        private String description;
        private Integer maxSize;
        private Integer avgServiceTimeMinutes;
        private Queue.QueueStatus status;
        private LocalDateTime createdAt;
        private Integer activeTokenCount;
        private Integer waitingCount;
    }
}
