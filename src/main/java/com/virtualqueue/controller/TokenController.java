package com.virtualqueue.controller;

import com.virtualqueue.dto.TokenDTO;
import com.virtualqueue.service.TokenService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/token")
@RequiredArgsConstructor
@Tag(name = "Token Management")
@SecurityRequirement(name = "bearerAuth")
public class TokenController {

    private final TokenService tokenService;

    @PostMapping("/join")
    @Operation(summary = "Join a queue and get a token")
    public ResponseEntity<TokenDTO.Response> join(@RequestBody TokenDTO.JoinRequest request) {
        return ResponseEntity.ok(tokenService.joinQueue(request));
    }

    @GetMapping("/status/{tokenId}")
    @Operation(summary = "Get token status and position")
    public ResponseEntity<TokenDTO.Response> getStatus(@PathVariable Long tokenId) {
        return ResponseEntity.ok(tokenService.getTokenStatus(tokenId));
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "Get all tokens for a user")
    public ResponseEntity<List<TokenDTO.Response>> getUserTokens(@PathVariable Long userId) {
        return ResponseEntity.ok(tokenService.getUserTokens(userId));
    }

    @GetMapping("/queue/{queueId}")
    @Operation(summary = "Get all waiting tokens in a queue")
    public ResponseEntity<List<TokenDTO.Response>> getQueueTokens(@PathVariable Long queueId) {
        return ResponseEntity.ok(tokenService.getQueueTokens(queueId));
    }

    @PostMapping("/next")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Call next token in queue (Admin only)")
    public ResponseEntity<TokenDTO.Response> callNext(@RequestParam Long queueId) {
        return ResponseEntity.ok(tokenService.callNextToken(queueId));
    }

    @DeleteMapping("/cancel/{tokenId}")
    @Operation(summary = "Cancel a token")
    public ResponseEntity<Void> cancel(@PathVariable Long tokenId) {
        tokenService.cancelToken(tokenId);
        return ResponseEntity.noContent().build();
    }
}
