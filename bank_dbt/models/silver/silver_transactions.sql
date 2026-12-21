{{
    config(
        materialized='incremental',
        incremental_strategy='merge',
        unique_key='TransactionID',
        partition_by={
            "field": "TransactionDate",
            "data_type": "date"
        },
        cluster_by=["AccountID", "Currency", "Channel"]
    )
}}

with bronze_txns as (
    select
        safe_cast(TransactionID as int64) as TransactionID,
        safe_cast(AccountID as int64) as AccountID,
        safe_cast(TransactionTypeID as int64) as TransactionTypeID,
        safe_cast(EmployeeID as int64) as EmployeeID,
        safe.parse_timestamp('%Y-%m-%dT%H:%M:%SZ', TransactionDateTime) as TransactionDateTime,
        date(safe.parse_timestamp('%Y-%m-%dT%H:%M:%SZ', TransactionDateTime)) as TransactionDate,
        safe_cast(Amount as numeric) as Amount,
        trim(Currency) as Currency,
        trim(Channel) as Channel,
        trim(MerchantCategory) as MerchantCategory,
        trim(Description) as Description,
        safe_cast(BalanceAfter as numeric) as BalanceAfter,
        _batch_id,
        _source_file,
        _ingested_at,
        _record_hash
    from {{ source('bronze', 'bronze_transactions') }}
    {% if is_incremental() %}
    where _ingested_at > (select coalesce(max(_ingested_at), timestamp('1970-01-01')) from {{ this }})
    {% endif %}
    qualify row_number() over (partition by TransactionID order by _ingested_at desc) = 1
),

quarantined as (
    select distinct TransactionID
    from {{ ref('quarantine_txns') }}
)

select
    t.TransactionID,
    t.AccountID,
    t.TransactionTypeID,
    t.EmployeeID,
    t.TransactionDateTime,
    t.TransactionDate,
    t.Amount,
    t.Currency,
    t.Channel,
    t.MerchantCategory,
    t.Description,
    t.BalanceAfter,
    t._batch_id,
    t._source_file,
    t._ingested_at,
    t._record_hash
from bronze_txns t
left join quarantined q on t.TransactionID = q.TransactionID
where q.TransactionID is null
