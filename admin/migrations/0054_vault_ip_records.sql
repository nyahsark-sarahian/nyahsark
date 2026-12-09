CREATE TABLE IF NOT EXISTS vault_ip_records(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 project_id TEXT NOT NULL REFERENCES vault_projects(id) ON DELETE RESTRICT,
 document_id TEXT NOT NULL REFERENCES vault_documents(id) ON DELETE RESTRICT,
 version_id TEXT NOT NULL REFERENCES vault_document_versions(id) ON DELETE RESTRICT,
 ip_type TEXT NOT NULL CHECK(ip_type IN ('ENGINEERING_DESIGN','FIRMWARE','TECHNICAL_DOC','OTHER_IP')),
 custodian_subject TEXT NOT NULL CHECK(length(custodian_subject) BETWEEN 8 AND 120),
 jurisdiction TEXT NOT NULL CHECK(length(jurisdiction) BETWEEN 2 AND 80),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','RESTRICTED','ARCHIVED')),
 evidence_ref TEXT NOT NULL CHECK(length(evidence_ref) BETWEEN 8 AND 160),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(document_id,version_id,ip_type)
);

CREATE TABLE IF NOT EXISTS vault_ip_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 project_id TEXT NOT NULL REFERENCES vault_projects(id) ON DELETE RESTRICT,
 record_id TEXT NOT NULL REFERENCES vault_ip_records(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE_IP_RECORD')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS vault_ip_command_immutable_update
BEFORE UPDATE ON vault_ip_commands
BEGIN
  SELECT RAISE(ABORT,'VAULT_IP_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS vault_ip_command_immutable_delete
BEFORE DELETE ON vault_ip_commands
BEGIN
  SELECT RAISE(ABORT,'VAULT_IP_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS vault_ip_project_type
ON vault_ip_records(project_id,ip_type,status);

CREATE INDEX IF NOT EXISTS vault_ip_schema_v1
ON vault_ip_records(id);
