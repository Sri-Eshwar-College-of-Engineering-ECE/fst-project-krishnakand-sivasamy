package com.virtualqueue.service.impl;

import com.virtualqueue.dto.TokenDTO;
import com.virtualqueue.entity.Queue;
import com.virtualqueue.entity.Token;
import com.virtualqueue.entity.User;
import com.virtualqueue.exception.QueueFullException;
import com.virtualqueue.exception.ResourceNotFoundException;
import com.virtualqueue.repository.QueueRepository;
import com.virtualqueue.repository.TokenRepository;
import com.virtualqueue.repository.UserRepository;
import com.virtualqueue.service.TokenService;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TokenServiceImpl implements TokenService {

    private final TokenRepository tokenRepository;
    private final QueueRepository queueRepository;
    private final UserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;

    @Override
    @Transactional
    public TokenDTO.Response joinQueue(TokenDTO.JoinRequest request) {
        Queue queue = queueRepository.findById(request.getQueueId())
                .orElseThrow(() -> new ResourceNotFoundException("Queue not found"));
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (queue.getStatus() != Queue.QueueStatus.ACTIVE) {
            throw new IllegalStateException("Queue is not active");
        }

        int waiting = tokenRepository.countWaitingByQueueId(queue.getId());
        if (waiting >= queue.getMaxSize()) {
            throw new QueueFullException("Queue is full. Max size: " + queue.getMaxSize());
        }

        // Prevent duplicate join — check most recent token for this user in this queue
        List<Token> existing = tokenRepository.findByQueueIdAndUserIdOrderByJoinTimeDesc(queue.getId(), user.getId());
        if (!existing.isEmpty()) {
            Token latest = existing.get(0);
            if (latest.getStatus() == Token.TokenStatus.WAITING || latest.getStatus() == Token.TokenStatus.CALLED) {
                throw new IllegalStateException("You are already in this queue");
            }
        }

        int nextNumber = tokenRepository.findMaxTokenNumberByQueueId(queue.getId()).orElse(0) + 1;

        Token token = Token.builder()
                .queue(queue)
                .user(user)
                .tokenNumber(nextNumber)
                .build();

        token = tokenRepository.save(token);
        broadcastQueueUpdate(queue);
        return toResponse(token, queue);
    }

    @Override
    public TokenDTO.Response getTokenStatus(Long tokenId) {
        Token token = tokenRepository.findById(tokenId)
                .orElseThrow(() -> new ResourceNotFoundException("Token not found"));
        return toResponse(token, token.getQueue());
    }

    @Override
    public List<TokenDTO.Response> getUserTokens(Long userId) {
        return tokenRepository.findByUserId(userId).stream()
                .map(t -> toResponse(t, t.getQueue())).toList();
    }

    @Override
    public List<TokenDTO.Response> getQueueTokens(Long queueId) {
        return tokenRepository.findWaitingTokensOrdered(queueId).stream()
                .map(t -> toResponse(t, t.getQueue())).toList();
    }

    @Override
    @Transactional
    public TokenDTO.Response callNextToken(Long queueId) {
        Queue queue = queueRepository.findById(queueId)
                .orElseThrow(() -> new ResourceNotFoundException("Queue not found"));

        List<Token> waiting = tokenRepository.findWaitingTokensOrdered(queueId);
        if (waiting.isEmpty()) {
            throw new IllegalStateException("No waiting tokens in queue");
        }

        Token next = waiting.get(0);
        next.setStatus(Token.TokenStatus.CALLED);
        next.setServedTime(LocalDateTime.now());
        tokenRepository.save(next);

        // Notify the specific user their turn is now
        messagingTemplate.convertAndSend(
                "/topic/token/" + next.getId(),
                TokenDTO.QueueUpdateMessage.builder()
                        .queueId(queueId)
                        .queueName(queue.getName())
                        .currentTokenNumber(next.getTokenNumber())
                        .message("Your turn! Token #" + next.getTokenNumber() + " is now being called.")
                        .build()
        );

        broadcastQueueUpdate(queue);
        return toResponse(next, queue);
    }

    @Override
    @Transactional
    public void cancelToken(Long tokenId) {
        Token token = tokenRepository.findById(tokenId)
                .orElseThrow(() -> new ResourceNotFoundException("Token not found"));
        token.setStatus(Token.TokenStatus.CANCELLED);
        tokenRepository.save(token);
        broadcastQueueUpdate(token.getQueue());
    }

    // ── Helpers ──────────────────────────────────────────────────────────────

    private void broadcastQueueUpdate(Queue queue) {
        int waiting = tokenRepository.countWaitingByQueueId(queue.getId());
        List<Token> waitingTokens = tokenRepository.findWaitingTokensOrdered(queue.getId());
        int currentToken = waitingTokens.isEmpty() ? 0 : waitingTokens.get(0).getTokenNumber();

        messagingTemplate.convertAndSend(
                "/topic/queue/" + queue.getId(),
                TokenDTO.QueueUpdateMessage.builder()
                        .queueId(queue.getId())
                        .queueName(queue.getName())
                        .waitingCount(waiting)
                        .currentTokenNumber(currentToken)
                        .message("Queue updated")
                        .build()
        );
    }

    private TokenDTO.Response toResponse(Token token, Queue queue) {
        List<Token> waitingTokens = tokenRepository.findWaitingTokensOrdered(queue.getId());
        int position = 0;
        for (int i = 0; i < waitingTokens.size(); i++) {
            if (waitingTokens.get(i).getId().equals(token.getId())) {
                position = i + 1;
                break;
            }
        }
        int estimatedWait = position * queue.getAvgServiceTimeMinutes();

        return TokenDTO.Response.builder()
                .id(token.getId())
                .tokenNumber(token.getTokenNumber())
                .status(token.getStatus())
                .joinTime(token.getJoinTime())
                .servedTime(token.getServedTime())
                .position(position)
                .estimatedWaitMinutes(estimatedWait)
                .queueId(queue.getId())
                .queueName(queue.getName())
                .userId(token.getUser().getId())
                .userName(token.getUser().getName())
                .build();
    }
}
