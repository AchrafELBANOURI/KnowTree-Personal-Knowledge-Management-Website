package dev.knowtree.knowledge;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import static dev.knowtree.knowledge.KnowledgeNodeDtos.*;

@Service
@Transactional
public class KnowledgeNodeService {
    private final KnowledgeNodeRepository nodes;

    public KnowledgeNodeService(KnowledgeNodeRepository nodes) { this.nodes = nodes; }

    @Transactional(readOnly = true)
    public List<NodeResponse> list(UUID ownerId) {
        return nodes.findAllByOwnerIdAndArchivedAtIsNullOrderByParentIdAscSortOrderAsc(ownerId).stream().map(NodeResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<TreeNode> tree(UUID ownerId) {
        var flat = nodes.findAllByOwnerIdAndArchivedAtIsNullOrderByParentIdAscSortOrderAsc(ownerId);
        Map<UUID, List<KnowledgeNode>> children = new HashMap<>();
        flat.forEach(node -> children.computeIfAbsent(node.getParentId(), ignored -> new ArrayList<>()).add(node));
        return children.getOrDefault(null, List.of()).stream().map(root -> toTree(root, children)).toList();
    }

    private TreeNode toTree(KnowledgeNode node, Map<UUID, List<KnowledgeNode>> children) {
        return new TreeNode(node.getId(), node.getParentId(), node.getKind(), node.getTitle(), node.getSortOrder(), false,
            children.getOrDefault(node.getId(), List.of()).stream().map(child -> toTree(child, children)).toList());
    }

    public NodeResponse create(UUID ownerId, CreateNodeRequest request) {
        var kind = request.kind() == null ? (request.parentId() == null ? NodeKind.SPACE : null) : request.kind();
        if (kind == null) throw badRequest("kind is required for a child node");
        validateParentAndKind(ownerId, request.parentId(), kind);
        var node = new KnowledgeNode(ownerId, request.parentId(), kind, request.title().trim(),
            nodes.countByOwnerIdAndParentIdAndArchivedAtIsNull(ownerId, request.parentId()));
        return NodeResponse.from(nodes.save(node));
    }

    public NodeResponse rename(UUID ownerId, UUID id, RenameNodeRequest request) {
        var node = owned(ownerId, id);
        node.rename(request.title().trim());
        return NodeResponse.from(nodes.save(node));
    }

    public NodeResponse move(UUID ownerId, UUID id, MoveNodeRequest request) {
        var node = owned(ownerId, id);
        if (node.getKind() == NodeKind.SPACE && request.parentId() != null) throw badRequest("spaces must remain at the root");
        if (node.getKind() != NodeKind.SPACE && request.parentId() == null) throw badRequest("folders and notes need a parent");
        if (request.parentId() != null) {
            var parent = owned(ownerId, request.parentId());
            if (parent.getKind() == NodeKind.NOTE) throw badRequest("notes cannot contain children");
            if (parent.getKind() == NodeKind.SPACE && node.getKind() == NodeKind.SPACE) throw badRequest("spaces cannot contain spaces");
            if (node.getKind() == NodeKind.SPACE && parent.getKind() != NodeKind.SPACE) throw badRequest("spaces must remain at the root");
            if (isDescendant(ownerId, parent.getId(), node.getId())) throw conflict("moving this node would create a cycle");
        }
        long order = request.sortOrder() == null ? nodes.countByOwnerIdAndParentIdAndArchivedAtIsNull(ownerId, request.parentId()) : Math.max(0, request.sortOrder());
        node.moveTo(request.parentId(), order);
        return NodeResponse.from(nodes.save(node));
    }

    public List<NodeResponse> reorder(UUID ownerId, UUID parentId, ReorderNodeRequest request) {
        var siblings = nodes.findAllByOwnerIdAndParentIdAndArchivedAtIsNullOrderBySortOrderAsc(ownerId, parentId);
        if (request.orderedIds() == null || request.orderedIds().size() != siblings.size() || new HashSet<>(request.orderedIds()).size() != siblings.size())
            throw badRequest("orderedIds must contain every active sibling exactly once");
        var byId = new HashMap<UUID, KnowledgeNode>();
        siblings.forEach(node -> byId.put(node.getId(), node));
        if (!byId.keySet().equals(new HashSet<>(request.orderedIds()))) throw badRequest("orderedIds must contain every active sibling exactly once");
        for (int i = 0; i < request.orderedIds().size(); i++) byId.get(request.orderedIds().get(i)).setSortOrder(i);
        nodes.saveAll(siblings);
        return list(ownerId).stream().filter(node -> java.util.Objects.equals(node.parentId(), parentId)).toList();
    }

    public NodeResponse archive(UUID ownerId, UUID id) {
        var node = owned(ownerId, id);
        archiveTree(ownerId, node);
        return NodeResponse.from(node);
    }

    private void archiveTree(UUID ownerId, KnowledgeNode node) {
        nodes.findAllByOwnerIdAndParentIdAndArchivedAtIsNullOrderBySortOrderAsc(ownerId, node.getId())
            .forEach(child -> archiveTree(ownerId, child));
        node.archive();
        nodes.save(node);
    }

    public NodeResponse duplicate(UUID ownerId, UUID id) {
        var source = owned(ownerId, id);
        var duplicate = new KnowledgeNode(ownerId, source.getParentId(), source.getKind(), source.getTitle() + " (copy)",
            nodes.countByOwnerIdAndParentIdAndArchivedAtIsNull(ownerId, source.getParentId()));
        var copy = nodes.save(duplicate);
        if (source.getKind() != NodeKind.NOTE) copyChildren(ownerId, source.getId(), copy.getId());
        return NodeResponse.from(copy);
    }

    private void copyChildren(UUID ownerId, UUID sourceParent, UUID destinationParent) {
        var children = nodes.findAllByOwnerIdAndParentIdAndArchivedAtIsNullOrderBySortOrderAsc(ownerId, sourceParent);
        for (var child : children) {
            var copy = nodes.save(new KnowledgeNode(ownerId, destinationParent, child.getKind(), child.getTitle(), child.getSortOrder()));
            if (child.getKind() == NodeKind.FOLDER) copyChildren(ownerId, child.getId(), copy.getId());
        }
    }

    public void delete(UUID ownerId, UUID id) { nodes.delete(owned(ownerId, id)); }

    private boolean isDescendant(UUID ownerId, UUID candidate, UUID ancestor) {
        if (candidate.equals(ancestor)) return true;
        var current = owned(ownerId, candidate);
        while (current.getParentId() != null) {
            if (current.getParentId().equals(ancestor)) return true;
            current = owned(ownerId, current.getParentId());
        }
        return false;
    }

    private void validateParentAndKind(UUID ownerId, UUID parentId, NodeKind kind) {
        if (kind == NodeKind.SPACE) {
            if (parentId != null) throw badRequest("spaces must be created at the root");
            return;
        }
        if (parentId == null) throw badRequest("folders and notes need a parent");
        var parent = owned(ownerId, parentId);
        if (parent.getKind() == NodeKind.NOTE) throw badRequest("notes cannot contain children");
    }

    private KnowledgeNode owned(UUID ownerId, UUID id) {
        return nodes.findByIdAndOwnerId(id, ownerId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }
    private ResponseStatusException badRequest(String message) { return new ResponseStatusException(HttpStatus.BAD_REQUEST, message); }
    private ResponseStatusException conflict(String message) { return new ResponseStatusException(HttpStatus.CONFLICT, message); }
}
