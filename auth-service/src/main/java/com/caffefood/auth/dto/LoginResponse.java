package com.caffefood.auth.dto;

public record LoginResponse(
    String accessToken,
    String tokenType,
    long expiresIn,
    UserDto user
) {
    public LoginResponse(String accessToken, long expiresIn, UserDto user) {
        this(accessToken, "Bearer", expiresIn, user);
    }
}
