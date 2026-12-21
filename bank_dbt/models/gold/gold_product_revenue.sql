{{ config(materialized='table') }}

with accts as (
    select *
    from {{ ref('silver_accounts') }}
),

products as (
    select *
    from {{ ref('silver_accounttypes') }}
),

txns as (
    select *
    from {{ ref('silver_transactions') }}
),

summary as (
    select
        a.AccountTypeID,
        count(distinct a.AccountID) as active_accounts,
        count(t.TransactionID) as transaction_count,
        sum(abs(t.Amount)) as total_volume
    from accts a
    left join txns t on a.AccountID = t.AccountID
    group by 1
)

select
    p.AccountTypeID,
    p.TypeName as product_name,
    coalesce(s.active_accounts, 0) as active_accounts,
    coalesce(s.transaction_count, 0) as total_transactions,
    round(coalesce(s.total_volume, 0.0), 2) as total_transaction_volume,
    round(
        coalesce(s.total_volume, 0.0) * 100.0 / nullif(sum(coalesce(s.total_volume, 0.0)) over (), 0.0),
        2
    ) as percentage_contribution,
    current_timestamp() as refreshed_at
from products p
left join summary s on p.AccountTypeID = s.AccountTypeID
order by total_transaction_volume desc
