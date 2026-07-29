package com.lostfound.app.repository;

import com.lostfound.app.model.Item;
import com.lostfound.app.model.ItemStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ItemRepository extends JpaRepository<Item, Long> {
    List<Item> findByStatus(ItemStatus status);
    List<Item> findByReportedByEmail(String email);
    List<Item> findByReportedByEmailAndStatus(String email, ItemStatus status);
}
