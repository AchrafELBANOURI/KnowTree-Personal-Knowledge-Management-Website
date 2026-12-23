package dev.knowtree.knowledge;

import java.net.URI;
import java.util.List;
import java.util.UUID;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import static dev.knowtree.knowledge.KnowledgeNodeDtos.*;

@RestController
@RequestMapping("/api/knowledge-nodes")
public class KnowledgeNodeController {
    private final KnowledgeNodeService service;
    private final KnowledgeOwnerResolver ownerResolver;
    public KnowledgeNodeController(KnowledgeNodeService service, KnowledgeOwnerResolver ownerResolver) { this.service = service; this.ownerResolver = ownerResolver; }

    @GetMapping public List<NodeResponse> list(Authentication auth) { return service.list(ownerId(auth)); }
    @GetMapping("/tree") public List<TreeNode> tree(Authentication auth) { return service.tree(ownerId(auth)); }
    @PostMapping public ResponseEntity<NodeResponse> create(Authentication auth, @Valid @RequestBody CreateNodeRequest request) {
        var created = service.create(ownerId(auth), request);
        return ResponseEntity.created(URI.create("/api/knowledge-nodes/" + created.id())).body(created);
    }
    @PatchMapping("/{id}") public NodeResponse rename(Authentication auth, @PathVariable UUID id, @Valid @RequestBody RenameNodeRequest request) { return service.rename(ownerId(auth), id, request); }
    @PostMapping("/{id}/move") public NodeResponse move(Authentication auth, @PathVariable UUID id, @RequestBody MoveNodeRequest request) { return service.move(ownerId(auth), id, request); }
    @PutMapping("/reorder") public List<NodeResponse> reorder(Authentication auth, @RequestParam(required = false) UUID parentId, @Valid @RequestBody ReorderNodeRequest request) { return service.reorder(ownerId(auth), parentId, request); }
    @PostMapping("/{id}/duplicate") public ResponseEntity<NodeResponse> duplicate(Authentication auth, @PathVariable UUID id) { return ResponseEntity.ok(service.duplicate(ownerId(auth), id)); }
    @PostMapping("/{id}/archive") public NodeResponse archive(Authentication auth, @PathVariable UUID id) { return service.archive(ownerId(auth), id); }
    @DeleteMapping("/{id}") public ResponseEntity<Void> delete(Authentication auth, @PathVariable UUID id) { service.delete(ownerId(auth), id); return ResponseEntity.noContent().build(); }

    private UUID ownerId(Authentication auth) { return ownerResolver.resolve(auth); }
}
