package com.virtualqueue.service;

import com.virtualqueue.dto.QueueDTO;
import com.virtualqueue.entity.Queue;

import java.util.List;

public interface QueueService {
    QueueDTO.Response createQueue(QueueDTO.CreateRequest request);
    List<QueueDTO.Response> getAllQueues();
    QueueDTO.Response getQueueById(Long id);
    QueueDTO.Response updateQueueStatus(Long id, Queue.QueueStatus status);
    void deleteQueue(Long id);
}
