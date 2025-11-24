// LinkedList.js
// For UNDO functionality - stores action history

class Node {
    constructor(data) {
        this.data = data;
        this.next = null;
    }
}

export class LinkedList {
    constructor() {
        this.head = null;
        this.tail = null;
        this.size = 0;
    }

    // ADD action to history
    // Time: O(1)
    append(data) {
        const newNode = new Node(data);
        
        if (this.head === null) {
            this.head = newNode;
            this.tail = newNode;
        } else {
            this.tail.next = newNode;
            this.tail = newNode;
        }
        
        this.size++;
    }

    // UNDO - remove last action
    // Time: O(n)
    removeLast() {
        if (this.head === null) return null;
        
        if (this.head === this.tail) {
            const data = this.head.data;
            this.head = null;
            this.tail = null;
            this.size--;
            return data;
        }
        
        let current = this.head;
        while (current.next !== this.tail) {
            current = current.next;
        }
        
        const data = this.tail.data;
        current.next = null;
        this.tail = current;
        this.size--;
        return data;
    }

    // PEEK last action
    getLast() {
        return this.tail ? this.tail.data : null;
    }

    // GET ALL actions
    getAll() {
        const result = [];
        let current = this.head;
        while (current !== null) {
            result.push(current.data);
            current = current.next;
        }
        return result;
    }

    // CLEAR history
    clear() {
        this.head = null;
        this.tail = null;
        this.size = 0;
    }

    getSize() {
        return this.size;
    }
}