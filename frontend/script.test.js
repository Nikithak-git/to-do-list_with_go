/**
 * @jest-environment jsdom
 */

import { fireEvent } from '@testing-library/dom';

global.fetch = jest.fn();

document.body.innerHTML = `
<div class="container">
    <input type="text" id="taskInput" placeholder="Enter a new task..." />
    <button id="addBtn">Add</button>
    <ul id="taskList"></ul>
</div>
`;

const API_URL = "http://localhost:8080/tasks";
let script;

beforeEach(() => {
  jest.resetModules();
  fetch.mockClear();
  document.getElementById('taskInput').value = '';
  document.getElementById('addBtn').disabled = true;
  document.getElementById('taskList').innerHTML = '';
  // Require the script fresh to bind event listeners again
  script = require('./script.js');
});

describe('To-Do App Frontend', () => {
  test('Add button enabled only when input has text', () => {
    const input = document.getElementById('taskInput');
    const addBtn = document.getElementById('addBtn');
    expect(addBtn.disabled).toBe(true);
    input.value = 'New Task';
    fireEvent.input(input);
    expect(addBtn.disabled).toBe(false);
    input.value = ' ';
    fireEvent.input(input);
    expect(addBtn.disabled).toBe(true);
  });

  test('loadTasks fetches tasks and renders list', async () => {
    const tasks = [
      { id: 1, title: 'Task 1', completed: false },
      { id: 2, title: 'Task 2', completed: true }
    ];
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => tasks,
    });

    await script.loadTasks();

    const listItems = document.querySelectorAll('#taskList li');
    expect(listItems.length).toBe(2);
    expect(listItems[0].textContent).toContain('Task 1');
    expect(listItems[1].className).toBe('completed');
  });

  test('loadTasks shows error on fetch failure', async () => {
    fetch.mockResolvedValueOnce({ ok: false, status: 500 });
    window.alert = jest.fn();

    await script.loadTasks();

    expect(window.alert).toHaveBeenCalledWith(expect.stringContaining('Error loading tasks'));
  });

  test('createTask sends POST and clears input', async () => {
    fetch.mockResolvedValueOnce({ ok: true, json: async () => ({ id: 3, title: 'New Task', completed: false }) });
    const input = document.getElementById('taskInput');
    input.value = 'New Task';
    const addBtn = document.getElementById('addBtn');
    addBtn.disabled = false;
    window.alert = jest.fn();

    await script.createTask();

    expect(fetch).toHaveBeenCalledWith(API_URL, expect.objectContaining({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    }));
    expect(input.value).toBe('');
    expect(addBtn.disabled).toBe(true);
    expect(window.alert).not.toHaveBeenCalled();
  });

  test('createTask shows alert on failure', async () => {
    fetch.mockResolvedValueOnce({ ok: false, status: 400 });
    const input = document.getElementById('taskInput');
    input.value = 'New Task';
    const addBtn = document.getElementById('addBtn');
    addBtn.disabled = false;
    window.alert = jest.fn();

    await script.createTask();

    expect(window.alert).toHaveBeenCalledWith(expect.stringContaining('Error creating task'));
  });

  test('toggleComplete sends PUT and refreshes', async () => {
    fetch.mockResolvedValueOnce({ ok: true });
    window.alert = jest.fn();

    await script.toggleComplete({ id: 1, title: 'Task 1', completed: false });

    expect(fetch).toHaveBeenCalledWith(`${API_URL}/1`, expect.objectContaining({
      method: 'PUT',
    }));
    expect(window.alert).not.toHaveBeenCalled();
  });

  test('toggleComplete shows alert on failure', async () => {
    fetch.mockResolvedValueOnce({ ok: false, status: 500 });
    window.alert = jest.fn();

    await script.toggleComplete({ id: 1, title: 'Task 1', completed: false });

    expect(window.alert).toHaveBeenCalledWith(expect.stringContaining('Error updating task'));
  });

  test('editTask sends PUT and refreshes', async () => {
    window.prompt = jest.fn().mockReturnValue('Edited Task');
    fetch.mockResolvedValueOnce({ ok: true });
    window.alert = jest.fn();

    await script.editTask({ id: 1, title: 'Old Task', completed: false });

    expect(fetch).toHaveBeenCalledWith(`${API_URL}/1`, expect.objectContaining({
      method: 'PUT',
    }));
    expect(window.alert).not.toHaveBeenCalled();
  });

  test('editTask cancel prompt does nothing', async () => {
    window.prompt = jest.fn().mockReturnValue(null);
    fetch.mockClear();
    await script.editTask({ id: 1, title: 'Old Task', completed: false });
    expect(fetch).not.toHaveBeenCalled();
  });

  test('editTask shows alert on failure', async () => {
    window.prompt = jest.fn().mockReturnValue('Edited Task');
    fetch.mockResolvedValueOnce({ ok: false, status: 400 });
    window.alert = jest.fn();

    await script.editTask({ id: 1, title: 'Old Task', completed: false });

    expect(window.alert).toHaveBeenCalledWith(expect.stringContaining('Error editing task'));
  });

  test('deleteTask sends DELETE and refreshes', async () => {
    fetch.mockResolvedValueOnce({ ok: true });
    window.alert = jest.fn();

    await script.deleteTask(1);

    expect(fetch).toHaveBeenCalledWith(`${API_URL}/1`, { method: 'DELETE' });
    expect(window.alert).not.toHaveBeenCalled();
  });

  test('deleteTask shows alert on failure', async () => {
    fetch.mockResolvedValueOnce({ ok: false, status: 404 });
    window.alert = jest.fn();

    await script.deleteTask(1);

    expect(window.alert).toHaveBeenCalledWith(expect.stringContaining('Error deleting task'));
  });
});
