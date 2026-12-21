{{ config(materialized='table') }}

with last_activity as (
    select
        AccountID,
        max(TransactionDate) as last_transaction_date,
        count(TransactionID) as total_transactions
    from {{ ref('silver_transactions') }}
    group by AccountID
),

baseline as (
    select
        max(TransactionDate) as max_pipeline_date
    from {{ ref('silver_transactions') }}
)

select
    a.AccountID,
    a.CustomerID,
    c.FirstName,
    c.LastName,
    c.CustomerSegment,
    a.Status as account_status,
    l.last_transaction_date,
    date_diff(b.max_pipeline_date, coalesce(l.last_transaction_date, date(a.OpenDate)), day) as days_inactive,
    'INACTIVE_3_MONTHS' as alert_type,
    current_timestamp() as flagged_at
from {{ ref('silver_accounts') }} a
cross join baseline b
left join last_activity l on a.AccountID = l.AccountID
inner join {{ ref('customers_scd2') }} c on a.CustomerID = c.CustomerID and c.dbt_valid_to is null
where coalesce(a.Status, '') != 'Closed'
  and date_diff(b.max_pipeline_date, coalesce(l.last_transaction_date, date(a.OpenDate)), day) >= 90
order by days_inactive desc
