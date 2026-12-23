-- A node's parent must belong to the same owner. Application checks provide
-- friendly errors; this composite FK is the final database integrity guard.
ALTER TABLE knowledge_nodes
    ADD CONSTRAINT knowledge_nodes_parent_owner_fk
    FOREIGN KEY (parent_id, owner_id)
    REFERENCES knowledge_nodes(id, owner_id)
    ON DELETE CASCADE;

-- Parent kind constraints are checked in the transaction-aware domain service:
-- SPACE is root-only; NOTE cannot contain children; cycle-free moves only.
