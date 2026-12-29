-- Phase 2: Centralized AI Model Pricing Management System
-- Idempotent, non-destructive SQL Server migration.
-- Preserves all existing token, credit, and balance columns.

IF OBJECT_ID('dbo.AI_Pricing_Sync_Logs', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.AI_Pricing_Sync_Logs (
        sync_id UNIQUEIDENTIFIER NOT NULL
            CONSTRAINT PK_AI_Pricing_Sync_Logs PRIMARY KEY DEFAULT NEWID(),
        provider NVARCHAR(64) NOT NULL
            CONSTRAINT DF_AIPSL_provider DEFAULT ('openai'),
        source_url NVARCHAR(500) NULL,
        started_at DATETIME2 NOT NULL
            CONSTRAINT DF_AIPSL_started_at DEFAULT SYSUTCDATETIME(),
        completed_at DATETIME2 NULL,
        status NVARCHAR(32) NOT NULL,
        is_verified_update BIT NOT NULL
            CONSTRAINT DF_AIPSL_is_verified_update DEFAULT (0),
        models_discovered INT NOT NULL
            CONSTRAINT DF_AIPSL_models_discovered DEFAULT (0),
        new_models_count INT NOT NULL
            CONSTRAINT DF_AIPSL_new_models_count DEFAULT (0),
        price_changes_count INT NOT NULL
            CONSTRAINT DF_AIPSL_price_changes_count DEFAULT (0),
        discontinued_count INT NOT NULL
            CONSTRAINT DF_AIPSL_discontinued_count DEFAULT (0),
        pending_approvals_count INT NOT NULL
            CONSTRAINT DF_AIPSL_pending_approvals_count DEFAULT (0),
        rejected_count INT NOT NULL
            CONSTRAINT DF_AIPSL_rejected_count DEFAULT (0),
        error_message NVARCHAR(MAX) NULL,
        triggered_by NVARCHAR(64) NOT NULL
            CONSTRAINT DF_AIPSL_triggered_by DEFAULT ('scheduler')
    );
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_AIPSL_Status_Started' AND object_id = OBJECT_ID('dbo.AI_Pricing_Sync_Logs'))
BEGIN
    CREATE INDEX IX_AIPSL_Status_Started
        ON dbo.AI_Pricing_Sync_Logs (status, started_at DESC);
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_AIPSL_Verified_Completed' AND object_id = OBJECT_ID('dbo.AI_Pricing_Sync_Logs'))
BEGIN
    CREATE INDEX IX_AIPSL_Verified_Completed
        ON dbo.AI_Pricing_Sync_Logs (is_verified_update, completed_at DESC);
END;
GO

IF OBJECT_ID('dbo.AI_Model_Pricing_Versions', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.AI_Model_Pricing_Versions (
        pricing_version_id UNIQUEIDENTIFIER NOT NULL
            CONSTRAINT PK_AI_Model_Pricing_Versions PRIMARY KEY DEFAULT NEWID(),
        provider NVARCHAR(64) NOT NULL
            CONSTRAINT DF_AIMPV_provider DEFAULT ('openai'),
        model_id NVARCHAR(128) NOT NULL,
        model_display_name NVARCHAR(200) NULL,
        processing_tier NVARCHAR(32) NOT NULL
            CONSTRAINT DF_AIMPV_processing_tier DEFAULT ('standard'),
        context_tier NVARCHAR(64) NOT NULL
            CONSTRAINT DF_AIMPV_context_tier DEFAULT ('default'),
        context_min_tokens INT NULL,
        context_max_tokens INT NULL,
        input_price_per_m DECIMAL(18, 8) NOT NULL,
        output_price_per_m DECIMAL(18, 8) NOT NULL,
        cached_input_price_per_m DECIMAL(18, 8) NULL,
        extra_rates_json NVARCHAR(MAX) NULL,
        currency NVARCHAR(10) NOT NULL
            CONSTRAINT DF_AIMPV_currency DEFAULT ('USD'),
        effective_start DATETIME2 NOT NULL
            CONSTRAINT DF_AIMPV_effective_start DEFAULT SYSUTCDATETIME(),
        effective_end DATETIME2 NULL,
        is_active BIT NOT NULL
            CONSTRAINT DF_AIMPV_is_active DEFAULT (1),
        verification_status NVARCHAR(32) NOT NULL
            CONSTRAINT DF_AIMPV_verification_status DEFAULT ('VERIFIED'),
        source_url NVARCHAR(500) NOT NULL,
        sync_id UNIQUEIDENTIFIER NULL,
        created_at DATETIME2 NOT NULL
            CONSTRAINT DF_AIMPV_created_at DEFAULT SYSUTCDATETIME(),
        approved_by NVARCHAR(64) NULL,
        approved_at DATETIME2 NULL,
        notes NVARCHAR(500) NULL,
        CONSTRAINT FK_AIMPV_SyncLog FOREIGN KEY (sync_id)
            REFERENCES dbo.AI_Pricing_Sync_Logs(sync_id),
        CONSTRAINT CK_AIMPV_EffectiveRange CHECK (effective_end IS NULL OR effective_end >= effective_start),
        CONSTRAINT CK_AIMPV_RatesNonNegative CHECK (
            input_price_per_m >= 0
            AND output_price_per_m >= 0
            AND (cached_input_price_per_m IS NULL OR cached_input_price_per_m >= 0)
        )
    );
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'UX_AIMPV_Active_Current' AND object_id = OBJECT_ID('dbo.AI_Model_Pricing_Versions'))
BEGIN
    CREATE UNIQUE INDEX UX_AIMPV_Active_Current
        ON dbo.AI_Model_Pricing_Versions (provider, model_id, processing_tier, context_tier)
        WHERE effective_end IS NULL AND verification_status = 'VERIFIED' AND is_active = 1;
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_AIMPV_Model_Effective' AND object_id = OBJECT_ID('dbo.AI_Model_Pricing_Versions'))
BEGIN
    CREATE INDEX IX_AIMPV_Model_Effective
        ON dbo.AI_Model_Pricing_Versions (provider, model_id, processing_tier, effective_start, effective_end);
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_AIMPV_Status' AND object_id = OBJECT_ID('dbo.AI_Model_Pricing_Versions'))
BEGIN
    CREATE INDEX IX_AIMPV_Status
        ON dbo.AI_Model_Pricing_Versions (verification_status, is_active);
END;
GO

-- Extend dbo.openai_requests with immutable pricing & cost columns
IF COL_LENGTH('dbo.openai_requests', 'cached_input_tokens') IS NULL
    ALTER TABLE dbo.openai_requests ADD cached_input_tokens INT NOT NULL
        CONSTRAINT DF_openai_requests_cached_input_tokens DEFAULT (0);
IF COL_LENGTH('dbo.openai_requests', 'pricing_version_id') IS NULL
    ALTER TABLE dbo.openai_requests ADD pricing_version_id UNIQUEIDENTIFIER NULL;
IF COL_LENGTH('dbo.openai_requests', 'applied_input_rate') IS NULL
    ALTER TABLE dbo.openai_requests ADD applied_input_rate DECIMAL(18, 8) NULL;
IF COL_LENGTH('dbo.openai_requests', 'applied_output_rate') IS NULL
    ALTER TABLE dbo.openai_requests ADD applied_output_rate DECIMAL(18, 8) NULL;
IF COL_LENGTH('dbo.openai_requests', 'applied_cached_input_rate') IS NULL
    ALTER TABLE dbo.openai_requests ADD applied_cached_input_rate DECIMAL(18, 8) NULL;
IF COL_LENGTH('dbo.openai_requests', 'input_cost_usd') IS NULL
    ALTER TABLE dbo.openai_requests ADD input_cost_usd DECIMAL(28, 12) NULL;
IF COL_LENGTH('dbo.openai_requests', 'output_cost_usd') IS NULL
    ALTER TABLE dbo.openai_requests ADD output_cost_usd DECIMAL(28, 12) NULL;
IF COL_LENGTH('dbo.openai_requests', 'cached_input_cost_usd') IS NULL
    ALTER TABLE dbo.openai_requests ADD cached_input_cost_usd DECIMAL(28, 12) NULL;
IF COL_LENGTH('dbo.openai_requests', 'total_cost_usd') IS NULL
    ALTER TABLE dbo.openai_requests ADD total_cost_usd DECIMAL(28, 12) NULL;
IF COL_LENGTH('dbo.openai_requests', 'cost_status') IS NULL
    ALTER TABLE dbo.openai_requests ADD cost_status NVARCHAR(32) NULL;
IF COL_LENGTH('dbo.openai_requests', 'cost_unavailable_reason') IS NULL
    ALTER TABLE dbo.openai_requests ADD cost_unavailable_reason NVARCHAR(500) NULL;
GO

-- Explicitly classify all existing pre-migration transactions as LEGACY_UNPRICED
UPDATE dbo.openai_requests
SET cost_status = 'LEGACY_UNPRICED',
    cost_unavailable_reason = COALESCE(
        cost_unavailable_reason,
        'Pre-versioning historical transaction; original pricing not recorded'
    )
WHERE pricing_version_id IS NULL
  AND cost_status IS NULL;
GO

IF EXISTS (
    SELECT 1 FROM sys.columns
    WHERE object_id = OBJECT_ID('dbo.openai_requests')
      AND name = 'cost_status'
      AND is_nullable = 1
)
BEGIN
    ALTER TABLE dbo.openai_requests ALTER COLUMN cost_status NVARCHAR(32) NOT NULL;
END;
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.default_constraints dc
    INNER JOIN sys.columns c ON dc.parent_object_id = c.object_id AND dc.parent_column_id = c.column_id
    WHERE dc.parent_object_id = OBJECT_ID('dbo.openai_requests')
      AND c.name = 'cost_status'
)
BEGIN
    ALTER TABLE dbo.openai_requests
        ADD CONSTRAINT DF_openai_requests_cost_status DEFAULT ('PENDING_PRICING') FOR cost_status;
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_openai_requests_pricing_version')
BEGIN
    ALTER TABLE dbo.openai_requests
        ADD CONSTRAINT FK_openai_requests_pricing_version
        FOREIGN KEY (pricing_version_id) REFERENCES dbo.AI_Model_Pricing_Versions(pricing_version_id);
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_OpenAIReq_Inst_Created' AND object_id = OBJECT_ID('dbo.openai_requests'))
BEGIN
    CREATE INDEX IX_OpenAIReq_Inst_Created
        ON dbo.openai_requests (institute_id, created_date)
        INCLUDE (total_tokens, prompt_tokens, completion_tokens, cached_input_tokens, input_cost_usd, output_cost_usd, cached_input_cost_usd, total_cost_usd, cost_status);
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_OpenAIReq_PendingPricing' AND object_id = OBJECT_ID('dbo.openai_requests'))
BEGIN
    CREATE INDEX IX_OpenAIReq_PendingPricing
        ON dbo.openai_requests (cost_status, model)
        WHERE cost_status = 'PENDING_PRICING';
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_OpenAIReq_PricingVersion' AND object_id = OBJECT_ID('dbo.openai_requests'))
BEGIN
    CREATE INDEX IX_OpenAIReq_PricingVersion
        ON dbo.openai_requests (pricing_version_id);
END;
GO

-- Extend dbo.ai_page_token_usage (child drilldown only)
IF COL_LENGTH('dbo.ai_page_token_usage', 'cached_input_tokens') IS NULL
    ALTER TABLE dbo.ai_page_token_usage ADD cached_input_tokens INT NOT NULL
        CONSTRAINT DF_ai_page_token_usage_cached_input_tokens DEFAULT (0);
IF COL_LENGTH('dbo.ai_page_token_usage', 'pricing_version_id') IS NULL
    ALTER TABLE dbo.ai_page_token_usage ADD pricing_version_id UNIQUEIDENTIFIER NULL;
IF COL_LENGTH('dbo.ai_page_token_usage', 'input_cost_usd') IS NULL
    ALTER TABLE dbo.ai_page_token_usage ADD input_cost_usd DECIMAL(28, 12) NULL;
IF COL_LENGTH('dbo.ai_page_token_usage', 'output_cost_usd') IS NULL
    ALTER TABLE dbo.ai_page_token_usage ADD output_cost_usd DECIMAL(28, 12) NULL;
IF COL_LENGTH('dbo.ai_page_token_usage', 'cached_input_cost_usd') IS NULL
    ALTER TABLE dbo.ai_page_token_usage ADD cached_input_cost_usd DECIMAL(28, 12) NULL;
IF COL_LENGTH('dbo.ai_page_token_usage', 'total_cost_usd') IS NULL
    ALTER TABLE dbo.ai_page_token_usage ADD total_cost_usd DECIMAL(28, 12) NULL;
IF COL_LENGTH('dbo.ai_page_token_usage', 'cost_status') IS NULL
    ALTER TABLE dbo.ai_page_token_usage ADD cost_status NVARCHAR(32) NULL;
GO

UPDATE dbo.ai_page_token_usage
SET cost_status = 'LEGACY_UNPRICED'
WHERE pricing_version_id IS NULL
  AND cost_status IS NULL;
GO

IF EXISTS (
    SELECT 1 FROM sys.columns
    WHERE object_id = OBJECT_ID('dbo.ai_page_token_usage')
      AND name = 'cost_status'
      AND is_nullable = 1
)
BEGIN
    ALTER TABLE dbo.ai_page_token_usage ALTER COLUMN cost_status NVARCHAR(32) NOT NULL;
END;
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.default_constraints dc
    INNER JOIN sys.columns c ON dc.parent_object_id = c.object_id AND dc.parent_column_id = c.column_id
    WHERE dc.parent_object_id = OBJECT_ID('dbo.ai_page_token_usage')
      AND c.name = 'cost_status'
)
BEGIN
    ALTER TABLE dbo.ai_page_token_usage
        ADD CONSTRAINT DF_ai_page_token_usage_cost_status DEFAULT ('PENDING_PRICING') FOR cost_status;
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_ai_page_token_usage_pricing_version')
BEGIN
    ALTER TABLE dbo.ai_page_token_usage
        ADD CONSTRAINT FK_ai_page_token_usage_pricing_version
        FOREIGN KEY (pricing_version_id) REFERENCES dbo.AI_Model_Pricing_Versions(pricing_version_id);
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_AIPageTokenUsage_PricingVersion' AND object_id = OBJECT_ID('dbo.ai_page_token_usage'))
BEGIN
    CREATE INDEX IX_AIPageTokenUsage_PricingVersion
        ON dbo.ai_page_token_usage (pricing_version_id);
END;
GO
