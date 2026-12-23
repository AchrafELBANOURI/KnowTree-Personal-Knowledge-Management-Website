package dev.knowtree.knowledge;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class KnowledgeNodeDtos {
    private KnowledgeNodeDtos() {}

    public record CreateNodeRequest(@NotBlank @Size(max = 300) String title, UUID parentId, NodeKind kind) {}
    public record RenameNodeRequest(@NotBlank @Size(max = 300) String title) {}
    public record MoveNodeRequest(UUID parentId, Long sortOrder) {}
    public record ReorderNodeRequest(List<UUID> orderedIds) {}
    public record NodeResponse(UUID id, UUID parentId, NodeKind kind, String title, long sortOrder, Instant archivedAt, Instant createdAt, Instant updatedAt) {
        static NodeResponse from(KnowledgeNode node) {
            return new NodeResponse(node.getId(), node.getParentId(), node.getKind(), node.getTitle(), node.getSortOrder(), node.getArchivedAt(), node.getCreatedAt(), node.getUpdatedAt());
        }
    }
    public record TreeNode(UUID id, UUID parentId, NodeKind kind, String title, long sortOrder, boolean archived, List<TreeNode> children) {}
}
