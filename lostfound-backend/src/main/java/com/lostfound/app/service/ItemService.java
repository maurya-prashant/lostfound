package com.lostfound.app.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lostfound.app.dto.AiMatchResponse;
import com.lostfound.app.dto.ItemResponse;
import com.lostfound.app.dto.ReportItemRequest;
import com.lostfound.app.dto.ReportItemResponse;
import com.lostfound.app.model.Item;
import com.lostfound.app.model.ItemStatus;
import com.lostfound.app.model.User;
import com.lostfound.app.repository.ItemRepository;
import com.lostfound.app.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ItemService {

    private final ItemRepository itemRepository;
    private final UserRepository userRepository;
    private final AiClientService aiClientService;
    private final ObjectMapper objectMapper;
    private final EmailNotificationService emailNotificationService;

    public ReportItemResponse reportLostItem(String email, ReportItemRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        Item item = new Item();
        item.setTitle(request.getTitle());
        item.setDescription(request.getDescription());
        item.setLocation(request.getLocation());
        item.setCategory(request.getCategory());
        item.setLostAt(LocalDateTime.now());
        item.setStatus(ItemStatus.LOST);
        item.setReportedBy(user);

        itemRepository.save(item);
        aiClientService.addItem(item);

        String aiResult = aiClientService.matchItem(item);
        List<AiMatchResponse> matches = parseMatches(aiResult);
        emailMatchedUsers(item, matches);

        return new ReportItemResponse(
                "Lost item reported successfully",
                toItemResponse(item),
                matches
        );
    }

    public ReportItemResponse reportFoundItem(String email, ReportItemRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        Item item = new Item();
        item.setTitle(request.getTitle());
        item.setDescription(request.getDescription());
        item.setLocation(request.getLocation());
        item.setCategory(request.getCategory());
        item.setFoundAt(LocalDateTime.now());
        item.setStatus(ItemStatus.FOUND);
        item.setReportedBy(user);

        itemRepository.save(item);
        aiClientService.addItem(item);

        String aiResult = aiClientService.matchItem(item);
        List<AiMatchResponse> matches = parseMatches(aiResult);
        emailMatchedUsers(item, matches);

        return new ReportItemResponse(
                "Found item reported successfully",
                toItemResponse(item),
                matches
        );
    }

    public List<ItemResponse> getItems(ItemStatus status) {
        List<Item> items = (status == null)
                ? itemRepository.findAll()
                : itemRepository.findByStatus(status);

        return items.stream().map(this::toItemResponse).toList();
    }

    public List<ItemResponse> getItemsForUser(String email, ItemStatus status) {
        List<Item> items = (status == null)
                ? itemRepository.findByReportedByEmail(email)
                : itemRepository.findByReportedByEmailAndStatus(email, status);

        return items.stream().map(this::toItemResponse).toList();
    }

    public void markAsFound(Long itemId, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        Item item = itemRepository.findById(itemId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Item not found"));

        if (!item.getReportedBy().getId().equals(user.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not allowed to mark this item as found"
            );
        }

        item.setStatus(ItemStatus.FOUND);
        itemRepository.save(item);
    }

    public Item getItemById(Long id) {
        return itemRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Item not found"));
    }

    private ItemResponse toItemResponse(Item item) {
        ItemResponse res = new ItemResponse();
        res.setId(item.getId());
        res.setTitle(item.getTitle());
        res.setDescription(item.getDescription());
        res.setLocation(item.getLocation());
        res.setCategory(item.getCategory());
        res.setStatus(item.getStatus().name());
        res.setType(item.getStatus() == ItemStatus.FOUND ? "found" : "lost");
        res.setLostAt(item.getLostAt());
        res.setFoundAt(item.getFoundAt());
        res.setReportedBy(item.getReportedBy().getName());
        return res;
    }

    private List<AiMatchResponse> parseMatches(String aiResult) {
        try {
            JsonNode root = objectMapper.readTree(aiResult);
            JsonNode matchesNode = root.path("matches");

            if (!matchesNode.isArray()) {
                return List.of();
            }

            return java.util.stream.StreamSupport.stream(matchesNode.spliterator(), false)
                    .map(match -> {
                        JsonNode item = match.path("item");
                        return new AiMatchResponse(
                                item.path("id").isMissingNode() ? null : item.path("id").asLong(),
                                item.path("title").asText("Untitled item"),
                                item.path("description").asText(""),
                                item.path("location").asText(""),
                                item.path("category").asText(""),
                                item.path("type").asText(""),
                                match.path("score").asDouble(0.0)
                        );
                    })
                    .toList();
        } catch (Exception e) {
            return List.of();
        }
    }

    private void emailMatchedUsers(Item sourceItem, List<AiMatchResponse> matches) {
        if (matches == null || matches.isEmpty()) {
            return;
        }

        java.util.Set<Long> emailedItemIds = new java.util.HashSet<>();

        for (AiMatchResponse match : matches) {
            if (match.getItemId() == null || !emailedItemIds.add(match.getItemId())) {
                continue;
            }

            Item matchedItem = itemRepository.findById(match.getItemId()).orElse(null);
            if (matchedItem == null || matchedItem.getReportedBy() == null) {
                continue;
            }

            if (sourceItem.getReportedBy() == null
                    || matchedItem.getReportedBy().getId().equals(sourceItem.getReportedBy().getId())) {
                continue;
            }

            User lostOwner;
            User finder;
            Item lostItem;
            Item foundItem;

            if (sourceItem.getStatus() == ItemStatus.FOUND) {
                lostOwner = matchedItem.getReportedBy();
                finder = sourceItem.getReportedBy();
                lostItem = matchedItem;
                foundItem = sourceItem;
            } else {
                lostOwner = sourceItem.getReportedBy();
                finder = matchedItem.getReportedBy();
                lostItem = sourceItem;
                foundItem = matchedItem;
            }

            if (lostOwner == null || finder == null || lostOwner.getId().equals(finder.getId())) {
                continue;
            }

            String subject = "A possible match was found for your lost item";

            String body = String.format(
                    "A found item may match your lost item.%n%n"
                            + "Your lost item:%n"
                            + "- Title: %s%n"
                            + "- Location: %s%n%n"
                            + "Matched found item:%n"
                            + "- Title: %s%n"
                            + "- Location: %s%n"
                            + "- Match confidence: %.0f%%%n%n"
                            + "Finder details:%n"
                            + "- Name: %s%n"
                            + "- Email: %s%n"
                            + "- Contact: %s%n%n"
                            + "Please contact the finder directly to verify and arrange recovery.",
                    safeValue(lostItem.getTitle()),
                    safeValue(lostItem.getLocation()),
                    safeValue(foundItem.getTitle()),
                    safeValue(foundItem.getLocation()),
                    match.getScore() * 100,
                    safeValue(finder.getName()),
                    safeValue(finder.getEmail()),
                    safeContact(finder.getContact())
            );

            emailNotificationService.sendMatchEmail(
                    lostOwner.getEmail(),
                    subject,
                    body
            );
        }
    }

    private String safeValue(String value) {
        return value == null || value.isBlank() ? "Unknown item" : value;
    }

    private String safeContact(Long contact) {
        return contact == null ? "Not provided" : String.valueOf(contact);
    }
}
