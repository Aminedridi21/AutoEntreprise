
package com.workflowhub.backend.Repositories;

import com.workflowhub.backend.Entities.Tache;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TacheRepository extends JpaRepository<Tache, Long> {

    List<Tache> findByUserId(Long userId);

    List<Tache> findByLeadId(Integer leadId);

    List<Tache> findByStatut(String statut);

    @Query("SELECT t FROM Tache t WHERE t.user.id = :userId AND t.statut != 'fini'")
    List<Tache> findTachesActivesByUser(@Param("userId") Long userId);
}