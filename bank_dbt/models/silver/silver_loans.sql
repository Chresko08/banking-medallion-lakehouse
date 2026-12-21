{{ config(materialized='view') }}

select
    safe_cast(LoanID as int64) as LoanID,
    safe_cast(CustomerID as int64) as CustomerID,
    safe_cast(BranchID as int64) as BranchID,
    trim(LoanType) as LoanType,
    safe_cast(PrincipalAmount as numeric) as PrincipalAmount,
    safe_cast(InterestRate as numeric) as InterestRate,
    safe_cast(TermMonths as int64) as TermMonths,
    safe.parse_timestamp('%Y-%m-%dT%H:%M:%SZ', StartDate) as StartDate,
    trim(Status) as Status,
    _batch_id,
    _source_file,
    _ingested_at,
    _record_hash
from {{ source('bronze', 'bronze_loans') }}
qualify row_number() over (partition by LoanID order by _ingested_at desc) = 1
