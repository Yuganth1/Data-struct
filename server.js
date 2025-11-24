import express from 'express';
import { HashMap } from './data-structures/HashMap.js';
import { MaxHeap } from './data-structures/MaxHeap.js';
import { BST } from './data-structures/BST.js';
import { LinkedList } from './data-structures/LinkedList.js';

const app = express();
app.use(express.json());

// Initialize all data structures
const taskMap = new HashMap();      // Fast lookup by ID
const priorityQueue = new MaxHeap(); // Get highest priority
const deadlineTree = new BST();      // Sorted by deadline
const history = new LinkedList();    // Undo functionality

let taskIdCounter = 1;

// ============ API ENDPOINTS ============

// GET all tasks
app.get('/api/tasks', (req, res) => {
    const tasks = taskMap.values();
    res.json(tasks);
});

// GET highest priority task
app.get('/api/tasks/next', (req, res) => {
    const next = priorityQueue.peek();
    res.json(next || {message: "No tasks!"});
});

// GET tasks sorted by deadline
app.get('/api/tasks/by-deadline', (req, res) => {
    const sorted = deadlineTree.inOrder();
    res.json(sorted);
});

// ADD new task
app.post('/api/tasks', (req, res) => {
    const task = {
        id: `t${taskIdCounter++}`,
        ...req.body,
        createdAt: new Date().toISOString()
    };
    
    // Add to all data structures
    taskMap.set(task.id, task);
    priorityQueue.insert(task);
    deadlineTree.insert(task);
    
    // Record action for undo
    history.append({action: 'ADD', task});
    
    res.json({success: true, task});
});

// DELETE task
app.delete('/api/tasks/:id', (req, res) => {
    const id = req.params.id;
    const task = taskMap.get(id);
    
    if (task) {
        taskMap.delete(id);
        deadlineTree.delete(id);
        history.append({action: 'DELETE', task});
    }
    
    res.json({success: true});
});

// UNDO last action
app.post('/api/undo', (req, res) => {
    const lastAction = history.removeLast();
    
    if (!lastAction) {
        return res.json({success: false, message: "Nothing to undo"});
    }
    
    if (lastAction.action === 'ADD') {
        // Undo add = delete
        taskMap.delete(lastAction.task.id);
        deadlineTree.delete(lastAction.task.id);
    } else if (lastAction.action === 'DELETE') {
        // Undo delete = add back
        taskMap.set(lastAction.task.id, lastAction.task);
        priorityQueue.insert(lastAction.task);
        deadlineTree.insert(lastAction.task);
    }
    
    res.json({success: true, action: lastAction.action});
});

// GET action history
app.get('/api/history', (req, res) => {
    res.json(history.getAll());
});

// ============ FRONTEND ============

app.get('/', (req, res) => {
    res.send(`
<!DOCTYPE html>
<html>
<head>
    <title>Task Manager</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; }
        .container { max-width: 1200px; margin: 0 auto; background: white; border-radius: 15px; padding: 30px; }
        h1 { color: #667eea; text-align: center; margin-bottom: 30px; }
        .controls { display: flex; gap: 10px; margin-bottom: 20px; }
        button { padding: 10px 20px; background: #667eea; color: white; border: none; border-radius: 5px; cursor: pointer; }
        button:hover { background: #5568d3; }
        .form { background: #f8f9fa; padding: 20px; border-radius: 10px; margin-bottom: 20px; }
        input, select { width: 100%; padding: 10px; margin: 5px 0; border: 2px solid #ddd; border-radius: 5px; }
        .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; }
        .section { background: #f8f9fa; padding: 15px; border-radius: 10px; }
        .task { background: white; padding: 10px; margin: 5px 0; border-radius: 5px; border-left: 4px solid #667eea; }
        .priority-1 { border-left-color: #6c757d; }
        .priority-2 { border-left-color: #28a745; }
        .priority-3 { border-left-color: #ffc107; }
        .priority-4 { border-left-color: #fd7e14; }
        .priority-5 { border-left-color: #dc3545; }
    </style>
</head>
<body>
    <div class="container">
        <h1>🎯 Task Manager with Data Structures</h1>
        
        <div class="controls">
            <button onclick="loadTasks()">🔄 Refresh</button>
            <button onclick="showNext()">⭐ Next Priority</button>
            <button onclick="undo()">↩️ Undo</button>
        </div>
        
        <div class="form">
            <h3>Add Task</h3>
            <input type="text" id="title" placeholder="Task title" />
            <input type="number" id="priority" placeholder="Priority (1-5)" min="1" max="5" />
            <input type="date" id="deadline" />
            <button onclick="addTask()">Add Task</button>
        </div>
        
        <div class="grid">
            <div class="section">
                <h3>📋 All Tasks</h3>
                <div id="all-tasks"></div>
            </div>
            
            <div class="section">
                <h3>📅 By Deadline</h3>
                <div id="deadline-tasks"></div>
            </div>
        </div>
        
        <div class="section" style="margin-top: 20px;">
            <h3>📜 History</h3>
            <div id="history"></div>
        </div>
    </div>

    <script>
        async function addTask() {
            const task = {
                title: document.getElementById('title').value,
                priority: parseInt(document.getElementById('priority').value),
                deadline: document.getElementById('deadline').value
            };
            
            await fetch('/api/tasks', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(task)
            });
            
            document.getElementById('title').value = '';
            document.getElementById('priority').value = '';
            document.getElementById('deadline').value = '';
            loadTasks();
        }
        
        async function loadTasks() {
            const res = await fetch('/api/tasks');
            const tasks = await res.json();
            
            document.getElementById('all-tasks').innerHTML = tasks.map(t => 
                \`<div class="task priority-\${t.priority}">
                    <strong>\${t.title}</strong> (P: \${t.priority})
                    <button onclick="deleteTask('\${t.id}')" style="float: right;">❌</button>
                </div>\`
            ).join('');
            
            const deadlineRes = await fetch('/api/tasks/by-deadline');
            const deadlineTasks = await deadlineRes.json();
            
            document.getElementById('deadline-tasks').innerHTML = deadlineTasks.map(t => 
                \`<div class="task priority-\${t.priority}">
                    \${t.deadline}: <strong>\${t.title}</strong>
                </div>\`
            ).join('');
            
            const historyRes = await fetch('/api/history');
            const history = await historyRes.json();
            
            document.getElementById('history').innerHTML = history.map(h => 
                \`<div>\${h.action}: \${h.task.title}</div>\`
            ).join('');
        }
        
        async function showNext() {
            const res = await fetch('/api/tasks/next');
            const task = await res.json();
            alert(task.title ? \`Next: \${task.title} (Priority \${task.priority})\` : 'No tasks!');
        }
        
        async function deleteTask(id) {
            await fetch('/api/tasks/' + id, {method: 'DELETE'});
            loadTasks();
        }
        
        async function undo() {
            const res = await fetch('/api/undo', {method: 'POST'});
            const data = await res.json();
            alert(data.success ? \`Undone: \${data.action}\` : 'Nothing to undo');
            loadTasks();
        }
        
        loadTasks();
    </script>
</body>
</html>
    `);
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log('🚀 Server running at http://localhost:' + PORT);;
});