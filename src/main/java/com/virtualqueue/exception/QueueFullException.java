package com.virtualqueue.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.BAD_REQUEST)
public class QueueFullException extends RuntimeException {
    public QueueFullException(String message) {
        super(message);
    }
}
