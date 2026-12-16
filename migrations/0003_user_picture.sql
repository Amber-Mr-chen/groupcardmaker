-- Google profile pictures are optional, but the session query exposes them.
ALTER TABLE users ADD COLUMN picture TEXT;
