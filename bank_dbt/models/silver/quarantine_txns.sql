{{
    config(
        materialized='incremental',
        incremental_strategy='merge',
        unique_key=['TransactionID', 'rule_code', '_batch_id']
    )
}}

with txns as (
    select * from {{ source('bronze', 'bronze_transactions') }}
    {% if is_incremental() %}
    where _ingested_at > (select coalesce(max(_ingested_at), timestamp('1970-01-01')) from {{ this }})
    {% endif %}
),

accts as (
    select
        safe_cast(AccountID as int64) as AccountID,
        trim(Currency) as Currency,
        safe.parse_timestamp('%Y-%m-%dT%H:%M:%SZ', OpenDate) as OpenDate,
        safe.parse_timestamp('%Y-%m-%dT%H:%M:%SZ', CloseDate) as CloseDate,
        safe_cast(AccountTypeID as int64) as AccountTypeID
    from {{ source('bronze', 'bronze_accounts') }}
    qualify row_number() over (partition by AccountID order by _ingested_at desc) = 1
),

act_types as (
    select
        safe_cast(AccountTypeID as int64) as AccountTypeID,
        safe_cast(OverdraftLimit as float64) as OverdraftLimit
    from {{ source('bronze', 'bronze_accounttypes') }}
    qualify row_number() over (partition by AccountTypeID order by _ingested_at desc) = 1
),

duplicate_txns as (
    select
        safe_cast(t.TransactionID as int64) as TransactionID,
        safe_cast(t.AccountID as int64) as AccountID,
        'DUPLICATE_TXN' as rule_code,
        'Duplicate TransactionID in batch' as failure_reason,
        t._batch_id,
        t._ingested_at,
        current_timestamp() as quarantined_at
    from (
        select *, row_number() over (partition by TransactionID order by _ingested_at) as rn
        from txns
    ) t
    where t.rn > 1
),

currency_mismatch as (
    select
        safe_cast(t.TransactionID as int64) as TransactionID,
        safe_cast(t.AccountID as int64) as AccountID,
        'CURRENCY_MISMATCH' as rule_code,
        concat('Txn currency ', coalesce(t.Currency, 'NULL'), ' != Acct currency ', coalesce(a.Currency, 'NULL')) as failure_reason,
        t._batch_id,
        t._ingested_at,
        current_timestamp() as quarantined_at
    from txns t
    inner join accts a on safe_cast(t.AccountID as int64) = a.AccountID
    where trim(t.Currency) != trim(a.Currency)
),

invalid_txn_date as (
    select
        safe_cast(t.TransactionID as int64) as TransactionID,
        safe_cast(t.AccountID as int64) as AccountID,
        'INVALID_TXN_DATE' as rule_code,
        'Transaction timestamp outside account active range' as failure_reason,
        t._batch_id,
        t._ingested_at,
        current_timestamp() as quarantined_at
    from txns t
    inner join accts a on safe_cast(t.AccountID as int64) = a.AccountID
    where (
        safe.parse_timestamp('%Y-%m-%dT%H:%M:%SZ', t.TransactionDateTime) < a.OpenDate
        or (a.CloseDate is not null and safe.parse_timestamp('%Y-%m-%dT%H:%M:%SZ', t.TransactionDateTime) > a.CloseDate)
    )
),

overdraft_violation as (
    select
        safe_cast(t.TransactionID as int64) as TransactionID,
        safe_cast(t.AccountID as int64) as AccountID,
        'OVERDRAFT_VIOLATION' as rule_code,
        'BalanceAfter breaches overdraft limit' as failure_reason,
        t._batch_id,
        t._ingested_at,
        current_timestamp() as quarantined_at
    from txns t
    inner join accts a on safe_cast(t.AccountID as int64) = a.AccountID
    inner join act_types act on a.AccountTypeID = act.AccountTypeID
    where safe_cast(t.BalanceAfter as float64) < (-1.0 * abs(coalesce(act.OverdraftLimit, 0.0)))
)

select * from duplicate_txns
union all
select * from currency_mismatch
union all
select * from invalid_txn_date
union all
select * from overdraft_violation
