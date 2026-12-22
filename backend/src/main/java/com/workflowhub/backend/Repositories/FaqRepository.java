package com.workflowhub.backend.Repositories;
import com.workflowhub.backend.Entities.FaqEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FaqRepository extends JpaRepository<FaqEntry, Long> {
    List<FaqEntry> findByActiveTrue();
}