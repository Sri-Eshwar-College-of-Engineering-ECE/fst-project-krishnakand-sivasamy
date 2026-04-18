package com.virtualqueue.service;

import com.virtualqueue.dto.TokenDTO;

import java.util.List;

public interface TokenService {
    TokenDTO.Response joinQueue(TokenDTO.JoinRequest request);
    TokenDTO.Response getTokenStatus(Long tokenId);
    List<TokenDTO.Response> getUserTokens(Long userId);
    List<TokenDTO.Response> getQueueTokens(Long queueId);
    TokenDTO.Response callNextToken(Long queueId);
    void cancelToken(Long tokenId);
}
