package com.workflowhub.backend.Controllers;

import com.workflowhub.backend.Entities.Produit;
import com.workflowhub.backend.Repositories.ProduitRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/crm/produits")
public class ProduitController {

    private final ProduitRepository produitRepository;

    public ProduitController(ProduitRepository produitRepository) {
        this.produitRepository = produitRepository;
    }

    @GetMapping
    public ResponseEntity<List<Produit>> getAll() {
        return ResponseEntity.ok(produitRepository.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Produit> getById(@PathVariable Long id) {
        return produitRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Produit> create(@RequestBody Produit produit) {
        if (!isValidType(produit.getType())) {
            return ResponseEntity.badRequest().build();
        }
        produit.setId(null); // sécurité : on ignore un id envoyé par erreur
        Produit saved = produitRepository.save(produit);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Produit> update(@PathVariable Long id, @RequestBody Produit body) {
        if (body.getType() != null && !isValidType(body.getType())) {
            return ResponseEntity.badRequest().build();
        }

        return produitRepository.findById(id)
                .map(existing -> {
                    existing.setNom(body.getNom());
                    existing.setType(body.getType());
                    existing.setDescription(body.getDescription());
                    existing.setPrix(body.getPrix());
                    existing.setReference(body.getReference());
                    existing.setStock(body.getStock());
                    return ResponseEntity.ok(produitRepository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!produitRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        produitRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private boolean isValidType(String type) {
        return "produit".equals(type) || "service".equals(type);
    }
}