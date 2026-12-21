{{ config(materialized='view') }}

select
    safe_cast(AccountTypeID as int64) as AccountTypeID,
    trim(TypeName) as TypeName,
    safe_cast(InterestRate as numeric) as InterestRate,
    safe_cast(MinBalance as numeric) as MinBalance,
    safe_cast(OverdraftLimit as numeric) as OverdraftLimit
from {{ source('bronze', 'bronze_accounttypes') }}
qualify row_number() over (partition by AccountTypeID order by _ingested_at desc) = 1
