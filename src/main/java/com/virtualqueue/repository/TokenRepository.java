package com.virtualqueue.repository;

import com.virtualqueue.entity.Token;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface TokenRepository extends JpaRepository<Token, Long> {

    List<Token> findByQueueIdAndStatusOrderByTokenNumberAsc(Long queueId, Token.TokenStatus status);

    List<Token> findByUserIdAndStatusOrderByJoinTimeDesc(Long userId, Token.TokenStatus status);

    List<Token> findByUserId(Long userId);

    List<Token> findByQueueIdAndUserIdOrderByJoinTimeDesc(Long queueId, Long userId);

    @Query("SELECT COUNT(t) FROM Token t WHERE t.queue.id = :queueId AND t.status = 'WAITING'")
    int countWaitingByQueueId(Long queueId);

    @Query("SELECT MAX(t.tokenNumber) FROM Token t WHERE t.queue.id = :queueId")
    Optional<Integer> findMaxTokenNumberByQueueId(Long queueId);

    @Query("SELECT t FROM Token t WHERE t.queue.id = :queueId AND t.status = 'WAITING' ORDER BY t.tokenNumber ASC")
    List<Token> findWaitingTokensOrdered(Long queueId);
}
