{{ config(materialized='view') }}

select
    safe_cast(PaymentID as int64) as PaymentID,
    safe_cast(LoanID as int64) as LoanID,
    safe.parse_timestamp('%Y-%m-%dT%H:%M:%SZ', DueDate) as DueDate,
    safe.parse_timestamp('%Y-%m-%dT%H:%M:%SZ', PaymentDate) as PaymentDate,
    safe_cast(AmountDue as numeric) as AmountDue,
    safe_cast(AmountPaid as numeric) as AmountPaid,
    trim(PaymentStatus) as PaymentStatus,
    _batch_id,
    _source_file,
    _ingested_at,
    _record_hash
from {{ source('bronze', 'bronze_loanpayments') }}
qualify row_number() over (partition by PaymentID order by _ingested_at desc) = 1
