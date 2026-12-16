CREATE TABLE users(id TEXT PRIMARY KEY,email TEXT,name TEXT,created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE sessions(hash TEXT PRIMARY KEY,user_id TEXT REFERENCES users(id),expires_at INTEGER);
CREATE TABLE auth_states(hash TEXT PRIMARY KEY,return_path TEXT,expires_at INTEGER);
