package main

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestGetTasksEmpty(t *testing.T) {
	mu.Lock()
	tasks = []Task{}
	nextID = 1
	mu.Unlock()

	req := httptest.NewRequest(http.MethodGet, "/tasks", nil)
	w := httptest.NewRecorder()

	getTasks(w, req)

	resp := w.Result()
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("expected status 200, got %d", resp.StatusCode)
	}

	var got []Task
	err := json.NewDecoder(resp.Body).Decode(&got)
	if err != nil {
		t.Fatalf("decode error: %v", err)
	}

	if len(got) != 0 {
		t.Errorf("expected empty tasks, got %v", got)
	}
}

func TestCreateTask(t *testing.T) {
	mu.Lock()
	tasks = []Task{}
	nextID = 1
	mu.Unlock()

	body := `{"title":"Test Task","completed":false}`
	req := httptest.NewRequest(http.MethodPost, "/tasks", strings.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()

	createTask(w, req)

	resp := w.Result()
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("expected status 200, got %d", resp.StatusCode)
	}

	var got Task
	err := json.NewDecoder(resp.Body).Decode(&got)
	if err != nil {
		t.Fatalf("decode error: %v", err)
	}

	if got.ID != 1 || got.Title != "Test Task" || got.Completed {
		t.Errorf("unexpected task created: %+v", got)
	}

	// verify stored
	mu.Lock()
	if len(tasks) != 1 || tasks[0].ID != 1 {
		t.Errorf("tasks not updated correctly: %+v", tasks)
	}
	mu.Unlock()
}

func TestCreateTaskInvalidJSON(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/tasks", strings.NewReader("invalid json"))
	w := httptest.NewRecorder()

	createTask(w, req)

	resp := w.Result()
	if resp.StatusCode != http.StatusBadRequest {
		t.Errorf("expected 400 bad request, got %d", resp.StatusCode)
	}
}

func TestUpdateTask(t *testing.T) {
	mu.Lock()
	tasks = []Task{{ID: 1, Title: "Old Title", Completed: false}}
	nextID = 2
	mu.Unlock()

	body := `{"title":"New Title","completed":true}`
	req := httptest.NewRequest(http.MethodPut, "/tasks/1", strings.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()

	updateTask(w, req)

	resp := w.Result()
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("expected 200 OK, got %d", resp.StatusCode)
	}

	var got Task
	err := json.NewDecoder(resp.Body).Decode(&got)
	if err != nil {
		t.Fatalf("decode error: %v", err)
	}

	if got.Title != "New Title" || !got.Completed {
		t.Errorf("task not updated correctly: %+v", got)
	}
}

func TestUpdateTaskInvalidID(t *testing.T) {
	body := `{"title":"New Title","completed":true}`
	req := httptest.NewRequest(http.MethodPut, "/tasks/abc", strings.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()

	updateTask(w, req)

	resp := w.Result()
	if resp.StatusCode != http.StatusBadRequest {
		t.Errorf("expected 400 bad request, got %d", resp.StatusCode)
	}
}

func TestUpdateTaskNotFound(t *testing.T) {
	mu.Lock()
	tasks = []Task{}
	nextID = 1
	mu.Unlock()

	body := `{"title":"New Title","completed":true}`
	req := httptest.NewRequest(http.MethodPut, "/tasks/99", strings.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()

	updateTask(w, req)

	resp := w.Result()
	if resp.StatusCode != http.StatusNotFound {
		t.Errorf("expected 404 not found, got %d", resp.StatusCode)
	}
}

func TestDeleteTask(t *testing.T) {
	mu.Lock()
	tasks = []Task{{ID: 1, Title: "Task", Completed: false}}
	nextID = 2
	mu.Unlock()

	req := httptest.NewRequest(http.MethodDelete, "/tasks/1", nil)
	w := httptest.NewRecorder()

	deleteTask(w, req)

	resp := w.Result()
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("expected 200 OK, got %d", resp.StatusCode)
	}

	mu.Lock()
	defer mu.Unlock()
	if len(tasks) != 0 {
		t.Errorf("task not deleted, tasks: %+v", tasks)
	}
}

func TestDeleteTaskInvalidID(t *testing.T) {
	req := httptest.NewRequest(http.MethodDelete, "/tasks/abc", nil)
	w := httptest.NewRecorder()

	deleteTask(w, req)

	resp := w.Result()
	if resp.StatusCode != http.StatusBadRequest {
		t.Errorf("expected 400 bad request, got %d", resp.StatusCode)
	}
}

func TestDeleteTaskNotFound(t *testing.T) {
	mu.Lock()
	tasks = []Task{}
	nextID = 1
	mu.Unlock()

	req := httptest.NewRequest(http.MethodDelete, "/tasks/99", nil)
	w := httptest.NewRecorder()

	deleteTask(w, req)

	resp := w.Result()
	if resp.StatusCode != http.StatusNotFound {
		t.Errorf("expected 404 not found, got %d", resp.StatusCode)
	}
}
