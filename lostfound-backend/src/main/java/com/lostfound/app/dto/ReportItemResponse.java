package com.lostfound.app.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class ReportItemResponse {
    private String message;
    private ItemResponse item;
    private List<AiMatchResponse> matches;
}
