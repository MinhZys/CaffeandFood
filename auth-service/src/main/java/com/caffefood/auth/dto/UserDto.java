package com.caffefood.auth.dto;

import com.caffefood.auth.entity.Role;

public record UserDto(
    Long id,
    String username,
    String fullName,
    String email,
    String phone,
    Role role,
    boolean active
) {}
