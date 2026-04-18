package com.virtualqueue.controller;

import com.virtualqueue.dto.QueueDTO;
import com.virtualqueue.entity.Queue;
import com.virtualqueue.service.QueueService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/queue")
@RequiredArgsConstructor
@Tag(name = "Queue Management")
@SecurityRequirement(name = "bearerAuth")
public class QueueController {

    private final QueueService queueService;

    @PostMapping("/create")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create a new queue (Admin only)")
    public ResponseEntity<QueueDTO.Response> create(@Valid @RequestBody QueueDTO.CreateRequest request) {
        return ResponseEntity.ok(queueService.createQueue(request));
    }

    @GetMapping("/all")
    @Operation(summary = "Get all queues")
    public ResponseEntity<List<QueueDTO.Response>> getAll() {
        return ResponseEntity.ok(queueService.getAllQueues());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get queue by ID")
    public ResponseEntity<QueueDTO.Response> getById(@PathVariable Long id) {
        return ResponseEntity.ok(queueService.getQueueById(id));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update queue status (Admin only)")
    public ResponseEntity<QueueDTO.Response> updateStatus(@PathVariable Long id,
                                                           @RequestParam Queue.QueueStatus status) {
        return ResponseEntity.ok(queueService.updateQueueStatus(id, status));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete queue (Admin only)")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        queueService.deleteQueue(id);
        return ResponseEntity.noContent().build();
    }
}
