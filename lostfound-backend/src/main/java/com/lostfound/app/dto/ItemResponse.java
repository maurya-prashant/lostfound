package com.lostfound.app.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class ItemResponse {
    private Long id;
    private String title;
    private String description;
    private String location;
    private String category;
    private String status;
    private String type;
    private LocalDateTime lostAt;
    private LocalDateTime foundAt;
    private String reportedBy;
}
