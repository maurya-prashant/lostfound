//package com.lostfound.app.service;
//
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.http.ResponseEntity;
//import org.springframework.stereotype.Service;
//import org.springframework.web.client.RestTemplate;
//
//import java.util.HashMap;
//import java.util.Map;
//
//@Service
//public class AiClientService {
//    @Autowired
//    private RestTemplate restTemplate;
//
//    private static final String AI_URL =
//            "http://localhost:5000/match";
//
//    public String matchItem(String description) {
//
//        Map<String, String> request = new HashMap<>();
//        request.put("description", description);
//
//        ResponseEntity<String> response =
//                restTemplate.postForEntity(
//                        AI_URL,
//                        request,
//                        String.class
//                );
//
//        return response.getBody();
//    }
//}

// new code for ai matching service

package com.lostfound.app.service;

import com.lostfound.app.model.Item;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * AiClientService is responsible for all HTTP communication with the
 * Python Flask AI microservice running on localhost:5000.
 * Think of this as a wrapper around the Flask API.
 * Spring Boot (ItemService) calls this → this calls Flask
 */
@Service
public class AiClientService {

    @Autowired
    private RestTemplate restTemplate; // Spring's HTTP client for making REST calls

    // Base URL of the Flask AI service - move this to application.properties later
    private static final String BASE_URL = "http://localhost:5000";

    /**
     * Adds an item to the Flask AI service's in-memory storage.
     * This must be called AFTER saving the item to the database.
     * Flask uses this to build its vector index for future matching.
     *
     * @param item - the item that was just saved to DB
     */
    public void addItem(Item item) {
        // Build the request body that Flask /add endpoint expects
        Map<String, String> request = new HashMap<>();
        request.put("id", String.valueOf(item.getId()));
        request.put("title", item.getTitle());
        request.put("description", item.getDescription());
        request.put("location", item.getLocation() != null ? item.getLocation() : "");
        request.put("category", item.getCategory() != null ? item.getCategory() : "");
        // "type" tells Flask whether this is a lost or found item
        // Flask uses this to only match lost against found and vice versa
        request.put("type", item.getStatus().name().toLowerCase()); // "lost" or "found"

        // POST to Flask /add - we don't need the response here
        restTemplate.postForEntity(BASE_URL + "/add", request, String.class);
    }

    /**
     * Asks Flask to find matching items for the given item.
     * If item is LOST → Flask searches among FOUND items
     * If item is FOUND → Flask searches among LOST items
     * Returns a JSON string with the top matching items and their scores.
     *
     * @param item - the newly reported item to find matches for
     * @return JSON string of matches from Flask
     */
    public String matchItem(Item item) {
        // Build the request body for Flask /match endpoint
        Map<String, String> request = new HashMap<>();
        request.put("id", String.valueOf(item.getId()));
        request.put("title", item.getTitle());
        request.put("description", item.getDescription());
        request.put("location", item.getLocation() != null ? item.getLocation() : "");
        request.put("category", item.getCategory() != null ? item.getCategory() : "");
        // Flask uses "type" to filter - it matches against the OPPOSITE type
        request.put("type", item.getStatus().name().toLowerCase());

        // POST to Flask /match and get back JSON with matches
        ResponseEntity<String> response = restTemplate.postForEntity(
                BASE_URL + "/match", request, String.class
        );

        return response.getBody(); // JSON string like {"matches": [...]}
    }

    /**
     * Sends all existing DB items to Flask on startup.
     * This is critical because Flask stores everything in memory -
     * every time Flask restarts, its memory is wiped.
     * So on Spring Boot startup, we push all items back into Flask.
     *
     * @param items - all items fetched from the database
     */
    public void reloadItems(List<Item> items) {
        // Convert each Item entity into a simple Map that Flask understands
        List<Map<String, String>> itemList = items.stream().map(item -> {
            Map<String, String> map = new HashMap<>();
            map.put("id", String.valueOf(item.getId()));
            map.put("title", item.getTitle());
            map.put("description", item.getDescription());
            map.put("location", item.getLocation() != null ? item.getLocation() : "");
            map.put("category", item.getCategory() != null ? item.getCategory() : "");
            map.put("type", item.getStatus().name().toLowerCase());
            return map;
        }).toList();

        // Wrap in outer map because Flask expects { "items": [...] }
        Map<String, List<Map<String, String>>> request = new HashMap<>();
        request.put("items", itemList);

        // POST to Flask /reload - Flask will clear its memory and re-index everything
        restTemplate.postForEntity(BASE_URL + "/reload", request, String.class);
    }
}
