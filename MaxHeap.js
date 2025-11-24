// MaxHeap.js
// Max Heap: Parent is always GREATER than children
// Used for Priority Queue - highest priority always on top

export class MaxHeap {
    constructor() {
        // Store heap as array
        // Index 0 is unused (makes math easier)
        this.heap = [null];
    }

    // INSERT: Add a new task
    // Time Complexity: O(log n)
    insert(task) {
        // Add to end of array
        this.heap.push(task);
        
        // Bubble up to maintain heap property
        this.bubbleUp();
    }

    // BUBBLE UP: Move element up if it's greater than parent
    bubbleUp() {
        // Start from last element
        let index = this.heap.length - 1;
        
        // While not at root AND current > parent
        while (index > 1) {
            // Calculate parent index
            const parentIndex = Math.floor(index / 2);
            
            // If current priority > parent priority, SWAP
            if (this.heap[index].priority > this.heap[parentIndex].priority) {
                // Swap current with parent
                [this.heap[index], this.heap[parentIndex]] = 
                [this.heap[parentIndex], this.heap[index]];
                
                // Move up to parent position
                index = parentIndex;
            } else {
                // Heap property satisfied, stop
                break;
            }
        }
    }

    // EXTRACT MAX: Remove and return highest priority task
    // Time Complexity: O(log n)
    extractMax() {
        // Empty heap
        if (this.heap.length === 1) return null;
        
        // Only one element
        if (this.heap.length === 2) return this.heap.pop();
        
        // Save the max (root)
        const max = this.heap[1];
        
        // Move last element to root
        this.heap[1] = this.heap.pop();
        
        // Bubble down to maintain heap property
        this.bubbleDown();
        
        return max;
    }

    // BUBBLE DOWN: Move element down if it's less than children
    bubbleDown() {
        let index = 1; // Start from root
        
        // While has at least left child
        while (index * 2 < this.heap.length) {
            const leftChildIndex = index * 2;
            const rightChildIndex = index * 2 + 1;
            let largerChildIndex;
            
            // Find which child is larger
            if (rightChildIndex < this.heap.length && 
                this.heap[rightChildIndex].priority > this.heap[leftChildIndex].priority) {
                largerChildIndex = rightChildIndex;
            } else {
                largerChildIndex = leftChildIndex;
            }
            
            // If current < larger child, SWAP
            if (this.heap[index].priority < this.heap[largerChildIndex].priority) {
                [this.heap[index], this.heap[largerChildIndex]] = 
                [this.heap[largerChildIndex], this.heap[index]];
                
                // Move down to child position
                index = largerChildIndex;
            } else {
                // Heap property satisfied, stop
                break;
            }
        }
    }

    // PEEK: Look at highest priority without removing
    // Time Complexity: O(1)
    peek() {
        return this.heap.length > 1 ? this.heap[1] : null;
    }

    // SIZE: How many tasks in heap
    size() {
        return this.heap.length - 1;
    }

    // GET ALL: Return all tasks (not sorted)
    getAll() {
        return this.heap.slice(1);
    }

    // IS EMPTY
    isEmpty() {
        return this.heap.length === 1;
    }
}