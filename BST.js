// BST.js
// Binary Search Tree for organizing tasks by deadline
// Left child < Parent < Right child

// Node structure - each node in the tree
class TreeNode {
    constructor(task) {
        this.task = task;
        this.left = null;  // Left child (earlier deadlines)
        this.right = null; // Right child (later deadlines)
    }
}

export class BST {
    constructor() {
        this.root = null;
    }

    // INSERT: Add a task to the tree
    // Time Complexity: O(log n) average, O(n) worst case
    insert(task) {
        const newNode = new TreeNode(task);
        
        // If tree is empty, new node becomes root
        if (this.root === null) {
            this.root = newNode;
            return;
        }
        
        // Otherwise, find the right place
        this.insertNode(this.root, newNode);
    }

    // Helper function to insert node recursively
    insertNode(node, newNode) {
        // Convert deadlines to timestamps for comparison
        const nodeDate = new Date(node.task.deadline).getTime();
        const newDate = new Date(newNode.task.deadline).getTime();
        
        // If new deadline is EARLIER, go LEFT
        if (newDate < nodeDate) {
            if (node.left === null) {
                // Found empty spot, place it here
                node.left = newNode;
            } else {
                // Keep searching in left subtree
                this.insertNode(node.left, newNode);
            }
        } 
        // If new deadline is LATER or EQUAL, go RIGHT
        else {
            if (node.right === null) {
                // Found empty spot, place it here
                node.right = newNode;
            } else {
                // Keep searching in right subtree
                this.insertNode(node.right, newNode);
            }
        }
    }

    // IN-ORDER TRAVERSAL: Get tasks sorted by deadline
    // Pattern: LEFT → ROOT → RIGHT
    // Time Complexity: O(n)
    inOrder() {
        const result = [];
        this.inOrderTraversal(this.root, result);
        return result;
    }

    // Helper for in-order traversal
    inOrderTraversal(node, result) {
        if (node !== null) {
            // 1. Visit LEFT subtree first
            this.inOrderTraversal(node.left, result);
            
            // 2. Visit current node (ROOT)
            result.push(node.task);
            
            // 3. Visit RIGHT subtree last
            this.inOrderTraversal(node.right, result);
        }
    }

    // SEARCH: Find task with specific deadline
    // Time Complexity: O(log n) average
    search(deadline) {
        return this.searchNode(this.root, deadline);
    }

    // Helper for search
    searchNode(node, deadline) {
        // Base case: empty tree or not found
        if (node === null) return null;
        
        const nodeDate = new Date(node.task.deadline).getTime();
        const searchDate = new Date(deadline).getTime();
        
        // Found it!
        if (searchDate === nodeDate) {
            return node.task;
        } 
        // Search LEFT (earlier dates)
        else if (searchDate < nodeDate) {
            return this.searchNode(node.left, deadline);
        } 
        // Search RIGHT (later dates)
        else {
            return this.searchNode(node.right, deadline);
        }
    }

    // DELETE: Remove a task by ID
    delete(taskId) {
        this.root = this.deleteNode(this.root, taskId);
    }

    // Helper for delete (most complex operation!)
    deleteNode(node, taskId) {
        if (node === null) return null;
        
        // Found the node to delete
        if (taskId === node.task.id) {
            // Case 1: Leaf node (no children)
            if (node.left === null && node.right === null) {
                return null;
            }
            
            // Case 2: One child
            if (node.left === null) return node.right;
            if (node.right === null) return node.left;
            
            // Case 3: Two children
            // Find minimum in right subtree (successor)
            const minRight = this.findMin(node.right);
            // Replace current node with successor
            node.task = minRight.task;
            // Delete the successor
            node.right = this.deleteNode(node.right, minRight.task.id);
            return node;
        }
        
        // Search for the node to delete
        node.left = this.deleteNode(node.left, taskId);
        node.right = this.deleteNode(node.right, taskId);
        return node;
    }

    // Find minimum node (leftmost)
    findMin(node) {
        while (node.left !== null) {
            node = node.left;
        }
        return node;
    }

    // GET ALL: Return all tasks sorted by deadline
    getAll() {
        return this.inOrder();
    }

    // SIZE: Count total nodes
    size() {
        return this.countNodes(this.root);
    }

    countNodes(node) {
        if (node === null) return 0;
        return 1 + this.countNodes(node.left) + this.countNodes(node.right);
    }
}