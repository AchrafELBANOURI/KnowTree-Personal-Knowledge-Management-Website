package dev.knowtree.knowledge;

import java.time.Instant;
import java.util.UUID;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

@Entity
@Table(name = "knowledge_nodes")
public class KnowledgeNode {
    @Id
    private UUID id;
    @Column(name = "owner_id", nullable = false)
    private UUID ownerId;
    @Column(name = "parent_id")
    private UUID parentId;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private NodeKind kind;
    @Column(nullable = false, length = 300)
    private String title;
    @Column(name = "sort_order", nullable = false)
    private long sortOrder;
    @Column(name = "archived_at")
    private Instant archivedAt;
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;
    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected KnowledgeNode() {}

    public KnowledgeNode(UUID ownerId, UUID parentId, NodeKind kind, String title, long sortOrder) {
        this.id = UUID.randomUUID();
        this.ownerId = ownerId;
        this.parentId = parentId;
        this.kind = kind;
        this.title = title;
        this.sortOrder = sortOrder;
    }

    public UUID getId() { return id; }
    public UUID getOwnerId() { return ownerId; }
    public UUID getParentId() { return parentId; }
    public NodeKind getKind() { return kind; }
    public String getTitle() { return title; }
    public long getSortOrder() { return sortOrder; }
    public Instant getArchivedAt() { return archivedAt; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void rename(String title) { this.title = title; }
    public void moveTo(UUID parentId, long sortOrder) { this.parentId = parentId; this.sortOrder = sortOrder; }
    public void setSortOrder(long sortOrder) { this.sortOrder = sortOrder; }
    public void archive() { this.archivedAt = Instant.now(); }
}
