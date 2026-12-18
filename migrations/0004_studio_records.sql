ALTER TABLE shipsite_contact_messages ADD COLUMN path TEXT;
ALTER TABLE shipsite_contact_messages ADD COLUMN payload TEXT;
ALTER TABLE shipsite_events ADD COLUMN sid TEXT;
ALTER TABLE shipsite_events ADD COLUMN occurred_at TEXT;
CREATE INDEX shipsite_events_occurred_at ON shipsite_events(occurred_at);
