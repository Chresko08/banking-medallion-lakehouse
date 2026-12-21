{{ config(materialized='table') }}

with high_txns as (
    select
        t.TransactionID,
        t.AccountID,
        t.TransactionDateTime,
        t.TransactionDate,
        t.Amount,
        t.Currency,
        t.Channel,
        t.MerchantCategory,
        t.Description,
        t.BalanceAfter
    from {{ ref('silver_transactions') }} t
    where abs(t.Amount) >= 50000.00
),

accts as (
    select
        AccountID,
        CustomerID,
        BranchID,
        Status
    from {{ ref('silver_accounts') }}
),

cust as (
    select
        CustomerID,
        FirstName,
        LastName,
        CustomerSegment,
        KYCStatus
    from {{ ref('customers_scd2') }}
    where dbt_valid_to is null
)

select
    h.TransactionID,
    h.AccountID,
    a.CustomerID,
    c.FirstName,
    c.LastName,
    c.CustomerSegment,
    c.KYCStatus,
    h.TransactionDateTime,
    h.Amount,
    h.Currency,
    h.Channel,
    h.MerchantCategory,
    h.Description,
    h.BalanceAfter,
    case
        when abs(h.Amount) >= 100000.00 then 'CRITICAL_THRESHOLD_EXCEEDED'
        else 'ELEVATED_HIGH_VALUE'
    end as severity_tier,
    'Flagged for compliance review per high-value transaction policy (£50k+)' as compliance_narrative,
    current_timestamp() as flagged_at
from high_txns h
inner join accts a on h.AccountID = a.AccountID
inner join cust c on a.CustomerID = c.CustomerID
order by abs(h.Amount) desc
