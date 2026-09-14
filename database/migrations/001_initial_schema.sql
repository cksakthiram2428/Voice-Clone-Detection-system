-- VoxShield Enterprise PostgreSQL Schema
-- Version: 1.0.0

CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'ANALYST',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS analyses (
    id VARCHAR(36) PRIMARY KEY,
    case_id VARCHAR(64) UNIQUE NOT NULL,
    user_id VARCHAR(36) REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    duration FLOAT NOT NULL,
    language VARCHAR(64) DEFAULT 'English',
    risk_score INT NOT NULL,
    risk_level VARCHAR(20) NOT NULL,
    status VARCHAR(50) NOT NULL,
    stored_audio BOOLEAN DEFAULT FALSE,
    audio_sha256 VARCHAR(64)
);

CREATE TABLE IF NOT EXISTS audio_segments (
    id VARCHAR(36) PRIMARY KEY,
    analysis_id VARCHAR(36) REFERENCES analyses(id) ON DELETE CASCADE,
    start_time FLOAT NOT NULL,
    end_time FLOAT NOT NULL,
    synthetic_probability FLOAT NOT NULL,
    dominant_indicator VARCHAR(100) NOT NULL,
    explanation TEXT
);

CREATE TABLE IF NOT EXISTS detection_results (
    id VARCHAR(36) PRIMARY KEY,
    analysis_id VARCHAR(36) REFERENCES analyses(id) ON DELETE CASCADE,
    spectral_anomaly FLOAT NOT NULL,
    prosody_score FLOAT NOT NULL,
    speaker_score FLOAT NOT NULL,
    temporal_score FLOAT NOT NULL,
    context_score FLOAT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS alerts (
    id VARCHAR(36) PRIMARY KEY,
    case_id VARCHAR(64) NOT NULL,
    level VARCHAR(20) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    risk_score INT NOT NULL,
    status VARCHAR(50) DEFAULT 'ACTIVE',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS forensic_reports (
    id VARCHAR(36) PRIMARY KEY,
    case_id VARCHAR(64) NOT NULL,
    report_id VARCHAR(64) UNIQUE NOT NULL,
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    sha256_hash VARCHAR(128) NOT NULL,
    content_json JSONB
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id VARCHAR(36) PRIMARY KEY,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    analyst VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    action VARCHAR(255) NOT NULL,
    target_case_id VARCHAR(64),
    risk_snapshot INT,
    outcome VARCHAR(100),
    compliance_hash VARCHAR(64)
);
