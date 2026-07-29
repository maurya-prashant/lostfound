package com.lostfound.app.service;

import com.lostfound.app.model.Item;
import com.lostfound.app.repository.ItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * AiServiceSync runs once automatically when Spring Boot finishes starting up.
 *
 * WHY THIS IS NEEDED:
 * Flask stores all item vectors in memory (Python lists).
 * Every time Flask restarts, that memory is wiped clean.
 * So without this sync, Flask would have zero items and matching would always return empty.
 *
 * This class fetches all items from the DB and pushes them into Flask
 * so the AI service is always up to date on startup.
 */
@Component
@RequiredArgsConstructor
public class AiServiceSync {

    private final ItemRepository itemRepository;   // to fetch all items from DB
    private final AiClientService aiClientService; // to push items into Flask

    /**
     * Triggered automatically after Spring Boot fully starts.
     * Fetches all items from DB and sends them to Flask /reload endpoint.
     */
    @EventListener(ApplicationReadyEvent.class)
    public void syncOnStartup() {
        System.out.println("Syncing AI service with database...");

        // Fetch every item from the database (both LOST and FOUND)
        List<Item> allItems = itemRepository.findAll();

        // Send all items to Flask - Flask will clear its memory and re-index everything
        aiClientService.reloadItems(allItems);

        System.out.println("AI Service synced successfully with " + allItems.size() + " items");
    }
}