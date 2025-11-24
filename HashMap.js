// HashMap.js
// Purpose: Store tasks with O(1) lookup by ID

export class HashMap {
    constructor() {
        // Internal storage - a plain JavaScript object
        this.map = {};
    }

    // INSERT/UPDATE: Add a task
    // Time Complexity: O(1)
    set(key, value) {
        this.map[key] = value;
    }

    // Get a task by ID
    // Time Complexity: O(1)
    get(key) {
        return this.map[key];
    }

    // DELETE: Remove a task
    // Time Complexity: O(1)
    delete(key) {
        delete this.map[key];
    }

    // Does this key exists?
    // Time Complexity: O(1)
    has(key) {
        return key in this.map;
    }

    // Return all tasks as an array
    // Time Complexity: O(n)
    values() {
        return Object.values(this.map);
    }

    // SIZE: How many tasks are stored?
    // Time Complexity: O(1)
    size() {
        return Object.keys(this.map).length;
    }

    // Time Complexity: O(1)
    clear() {
        this.map = {};
    }
}