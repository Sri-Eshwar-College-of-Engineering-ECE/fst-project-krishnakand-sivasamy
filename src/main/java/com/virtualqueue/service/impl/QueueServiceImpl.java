package com.virtualqueue.service.impl;

import com.virtualqueue.dto.QueueDTO;
import com.virtualqueue.entity.Queue;
import com.virtualqueue.entity.Token;
import com.virtualqueue.exception.ResourceNotFoundException;
import com.virtualqueue.repository.QueueRepository;
import com.virtualqueue.repository.TokenRepository;
import com.virtualqueue.service.QueueService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class QueueServiceImpl implements QueueService {

    private final QueueRepository queueRepository;
    private final TokenRepository tokenRepository;

    @Override
    public QueueDTO.Response createQueue(QueueDTO.CreateRequest request) {
        Queue queue = Queue.builder()
                .name(request.getName())
                .description(request.getDescription())
                .maxSize(request.getMaxSize())
                .avgServiceTimeMinutes(request.getAvgServiceTimeMinutes())
                .build();
        return toResponse(queueRepository.save(queue));
    }

    @Override
    public List<QueueDTO.Response> getAllQueues() {
        return queueRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Override
    public QueueDTO.Response getQueueById(Long id) {
        return toResponse(findOrThrow(id));
    }

    @Override
    public QueueDTO.Response updateQueueStatus(Long id, Queue.QueueStatus status) {
        Queue queue = findOrThrow(id);
        queue.setStatus(status);
        return toResponse(queueRepository.save(queue));
    }

    @Override
    public void deleteQueue(Long id) {
        queueRepository.delete(findOrThrow(id));
    }

    private Queue findOrThrow(Long id) {
        return queueRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Queue not found: " + id));
    }

    private QueueDTO.Response toResponse(Queue queue) {
        int waiting = tokenRepository.countWaitingByQueueId(queue.getId());
        return QueueDTO.Response.builder()
                .id(queue.getId())
                .name(queue.getName())
                .description(queue.getDescription())
                .maxSize(queue.getMaxSize())
                .avgServiceTimeMinutes(queue.getAvgServiceTimeMinutes())
                .status(queue.getStatus())
                .createdAt(queue.getCreatedAt())
                .waitingCount(waiting)
                .activeTokenCount(waiting)
                .build();
    }
}
