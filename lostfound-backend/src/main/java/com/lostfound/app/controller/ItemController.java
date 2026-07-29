package com.lostfound.app.controller;

import com.lostfound.app.dto.ItemResponse;
import com.lostfound.app.dto.ReportItemRequest;
import com.lostfound.app.dto.ReportItemResponse;
import com.lostfound.app.model.ItemStatus;
import com.lostfound.app.service.ItemService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;
import java.util.List;

@RequiredArgsConstructor
@RestController
@RequestMapping("/api/v1/items")
public class ItemController {

    private final ItemService itemService;

    @PostMapping("/report")
    public ReportItemResponse reportLostItem(
            @RequestBody ReportItemRequest request,
            Principal principal
    ) {
        return itemService.reportLostItem(principal.getName(), request);
    }

    @PostMapping("/found")
    public ReportItemResponse reportFoundItem(
            @RequestBody ReportItemRequest request,
            Principal principal
    ) {
        return itemService.reportFoundItem(principal.getName(), request);
    }

    @GetMapping
    public List<ItemResponse> getItems(
            @RequestParam(required = false) ItemStatus status
    ) {
        return itemService.getItems(status);
    }

    @GetMapping("/mine")
    public List<ItemResponse> getMyItems(
            @RequestParam(required = false) ItemStatus status,
            Principal principal
    ) {
        return itemService.getItemsForUser(principal.getName(), status);
    }

    @PutMapping("/{id}/found")
    public String markItemAsFound(@PathVariable Long id, Principal principal) {
        itemService.markAsFound(id, principal.getName());
        return "item marked as found";
    }
}
