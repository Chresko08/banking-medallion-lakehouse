{{ config(materialized='table') }}

with active_cust as (
    select *
    from {{ ref('customers_scd2') }}
    where dbt_valid_to is null
),

valid_txns as (
    select *
    from {{ ref('silver_transactions') }}
),

accts as (
    select *
    from {{ ref('silver_accounts') }}
)

select
    c.CustomerID,
    c.FirstName,
    c.LastName,
    c.CustomerSegment,
    c.KYCStatus,
    count(t.TransactionID) as total_transactions,
    round(sum(abs(t.Amount)), 2) as total_volume_gbp,
    round(avg(abs(t.Amount)), 2) as avg_ticket_size_gbp,
    current_timestamp() as refreshed_at
from valid_txns t
inner join accts a on t.AccountID = a.AccountID
inner join active_cust c on a.CustomerID = c.CustomerID
group by 1, 2, 3, 4, 5
order by total_volume_gbp desc
limit 5
