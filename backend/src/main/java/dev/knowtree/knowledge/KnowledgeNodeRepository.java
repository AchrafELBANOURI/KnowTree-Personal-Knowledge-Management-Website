package dev.knowtree.knowledge;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface KnowledgeNodeRepository extends JpaRepository<KnowledgeNode, UUID> {
    Optional<KnowledgeNode> findByIdAndOwnerId(UUID id, UUID ownerId);
    List<KnowledgeNode> findAllByOwnerIdAndArchivedAtIsNullOrderByParentIdAscSortOrderAsc(UUID ownerId);
    List<KnowledgeNode> findAllByOwnerIdAndParentIdAndArchivedAtIsNullOrderBySortOrderAsc(UUID ownerId, UUID parentId);
    long countByOwnerIdAndParentIdAndArchivedAtIsNull(UUID ownerId, UUID parentId);
}
