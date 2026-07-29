package com.lostfound.app.dto;

import lombok.Data;

@Data
public class ReportItemRequest {
    private String title;
    private String description;
    private String location;
    private String category;
}
