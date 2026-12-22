package com.workflowhub.backend.Repositories;
import com.workflowhub.backend.Entities.Produit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProduitRepository extends JpaRepository<Produit, Long> {

    // Générée automatiquement par Spring Data à partir du nom de la méthode
    List<Produit> findByType(String type);

    
}