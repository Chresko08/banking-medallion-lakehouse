{{ config(materialized='view') }}

select
    AccountID,
    CustomerID,
    AccountTypeID,
    BranchID,
    AccountNumber,
    SortCode,
    Currency,
    CurrentBalance,
    Status,
    OpenDate,
    CloseDate,
    _batch_id,
    _source_file,
    _ingested_at,
    _record_hash
from {{ ref('accounts_scd2') }}
where dbt_valid_to is null
