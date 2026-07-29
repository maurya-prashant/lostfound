package com.lostfound.app.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class AiMatchResponse {
    private Long itemId;
    private String title;
    private String description;
    private String location;
    private String category;
    private String type;
    private double score;
}
