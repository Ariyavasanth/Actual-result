-- Widen narrow legacy NVARCHAR columns on dbo.openai_requests so full metadata
-- (especially JSON session_id from Question Bank / Paper Authoring and OpenAI finish_reason/fingerprint)
-- never triggers SQL Server error 22001 truncation on INSERT.

IF OBJECT_ID('dbo.openai_requests', 'U') IS NOT NULL
BEGIN
    IF COL_LENGTH('dbo.openai_requests', 'session_id') IS NOT NULL
       AND COL_LENGTH('dbo.openai_requests', 'session_id') < 2000
        ALTER TABLE dbo.openai_requests ALTER COLUMN session_id NVARCHAR(1000) NULL;

    IF COL_LENGTH('dbo.openai_requests', 'id') IS NOT NULL
       AND COL_LENGTH('dbo.openai_requests', 'id') < 256
        ALTER TABLE dbo.openai_requests ALTER COLUMN id NVARCHAR(128) NULL;

    IF COL_LENGTH('dbo.openai_requests', 'service_tier') IS NOT NULL
       AND COL_LENGTH('dbo.openai_requests', 'service_tier') < 64
        ALTER TABLE dbo.openai_requests ALTER COLUMN service_tier NVARCHAR(32) NULL;

    IF COL_LENGTH('dbo.openai_requests', 'system_fingerprint') IS NOT NULL
       AND COL_LENGTH('dbo.openai_requests', 'system_fingerprint') < 256
        ALTER TABLE dbo.openai_requests ALTER COLUMN system_fingerprint NVARCHAR(128) NULL;

    IF COL_LENGTH('dbo.openai_requests', 'role') IS NOT NULL
       AND COL_LENGTH('dbo.openai_requests', 'role') < 64
        ALTER TABLE dbo.openai_requests ALTER COLUMN role NVARCHAR(32) NULL;

    IF COL_LENGTH('dbo.openai_requests', 'finish_reason') IS NOT NULL
       AND COL_LENGTH('dbo.openai_requests', 'finish_reason') < 128
        ALTER TABLE dbo.openai_requests ALTER COLUMN finish_reason NVARCHAR(64) NULL;

    IF COL_LENGTH('dbo.openai_requests', 'created_by') IS NOT NULL
       AND COL_LENGTH('dbo.openai_requests', 'created_by') < 510
        ALTER TABLE dbo.openai_requests ALTER COLUMN created_by NVARCHAR(255) NULL;

    IF COL_LENGTH('dbo.openai_requests', 'model') IS NOT NULL
       AND COL_LENGTH('dbo.openai_requests', 'model') < 256
    BEGIN
        IF EXISTS (
            SELECT 1 FROM sys.indexes
            WHERE name = 'IX_OpenAIReq_PendingPricing'
              AND object_id = OBJECT_ID('dbo.openai_requests')
        )
            DROP INDEX IX_OpenAIReq_PendingPricing ON dbo.openai_requests;

        ALTER TABLE dbo.openai_requests ALTER COLUMN model NVARCHAR(128) NULL;
    END;
END;
GO

IF OBJECT_ID('dbo.openai_requests', 'U') IS NOT NULL
   AND COL_LENGTH('dbo.openai_requests', 'cost_status') IS NOT NULL
   AND COL_LENGTH('dbo.openai_requests', 'model') IS NOT NULL
   AND NOT EXISTS (
       SELECT 1 FROM sys.indexes
       WHERE name = 'IX_OpenAIReq_PendingPricing'
         AND object_id = OBJECT_ID('dbo.openai_requests')
   )
BEGIN
    CREATE INDEX IX_OpenAIReq_PendingPricing
        ON dbo.openai_requests (cost_status, model)
        WHERE cost_status = 'PENDING_PRICING';
END;
GO
