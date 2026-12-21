{{ config(materialized='table') }}

with branches as (
    select * from {{ ref('silver_branches') }}
),

accts as (
    select * from {{ ref('silver_accounts') }}
),

txns as (
    select * from {{ ref('silver_transactions') }}
),

branch_metrics as (
    select
        b.BranchID,
        b.BranchName,
        b.Region,
        b.Town,
        count(distinct a.CustomerID) as assigned_customers,
        count(distinct a.AccountID) as active_accounts,
        count(t.TransactionID) as total_transactions,
        round(coalesce(sum(abs(t.Amount)), 0), 2) as total_volume_gbp,
        round(coalesce(sum(case when t.Amount > 0 then t.Amount else 0 end), 0), 2) as total_inflow_gbp,
        round(coalesce(sum(case when t.Amount < 0 then abs(t.Amount) else 0 end), 0), 2) as total_outflow_gbp,
        round(coalesce(avg(abs(t.Amount)), 0), 2) as avg_ticket_gbp
    from branches b
    left join accts a on b.BranchID = a.BranchID
    left join txns t on a.AccountID = t.AccountID
    group by 1, 2, 3, 4
)

select
    BranchID,
    BranchName,
    Region,
    Town,
    assigned_customers,
    active_accounts,
    total_transactions,
    total_volume_gbp,
    total_inflow_gbp,
    total_outflow_gbp,
    avg_ticket_gbp,
    dense_rank() over (order by total_volume_gbp desc) as volume_rank,
    current_timestamp() as calculated_at
from branch_metrics
order by total_volume_gbp desc
