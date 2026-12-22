package com.workflowhub.backend.Repositories;

import com.workflowhub.backend.Entities.Workflow;
import com.workflowhub.backend.Entities.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface WorkflowRepository extends JpaRepository<Workflow, Long> {

    List<Workflow> findByActiveTrue();

    // Récupérer uniquement les workflows auxquels l'user est autorisé
    @Query("SELECT w FROM Workflow w JOIN w.authorizedUsers u WHERE u = :user AND w.active = true")
    List<Workflow> findByAuthorizedUser(@Param("user") User user);
}
