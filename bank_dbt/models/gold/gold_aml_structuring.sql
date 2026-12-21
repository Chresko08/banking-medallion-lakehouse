{{ config(materialized='table') }}

with cash_deposits as (
    select
        t.TransactionID,
        t.AccountID,
        t.TransactionDateTime,
        t.TransactionDate,
        t.Amount,
        t.Channel,
        t.Description
    from {{ ref('silver_transactions') }} t
    where t.Amount between 9000.00 and 9999.99
      and upper(t.Channel) in ('ATM', 'BRANCH', 'CASH')
),

rolling as (
    select
        t1.TransactionID,
        t1.AccountID,
        t1.TransactionDateTime,
        t1.TransactionDate,
        t1.Amount,
        t1.Channel,
        t1.Description,
        count(t2.TransactionID) as rolling_7d_deposit_count,
        round(sum(t2.Amount), 2) as rolling_7d_deposit_sum
    from cash_deposits t1
    inner join cash_deposits t2
        on t1.AccountID = t2.AccountID
       and t2.TransactionDate between date_sub(t1.TransactionDate, interval 6 day) and t1.TransactionDate
    group by 1, 2, 3, 4, 5, 6, 7
)

select
    r.TransactionID,
    r.AccountID,
    a.CustomerID,
    c.FirstName,
    c.LastName,
    c.CustomerSegment,
    r.TransactionDateTime,
    r.Amount,
    r.Channel,
    r.rolling_7d_deposit_count,
    r.rolling_7d_deposit_sum,
    'STRUCTURING_SUSPECTED' as risk_tier,
    'Multiple near-threshold cash deposits in 7-day window' as alert_narrative,
    current_timestamp() as alerted_at
from rolling r
inner join {{ ref('silver_accounts') }} a on r.AccountID = a.AccountID
inner join {{ ref('customers_scd2') }} c on a.CustomerID = c.CustomerID and c.dbt_valid_to is null
where r.rolling_7d_deposit_count >= 2 or r.rolling_7d_deposit_sum >= 10000.00
order by r.rolling_7d_deposit_sum desc
