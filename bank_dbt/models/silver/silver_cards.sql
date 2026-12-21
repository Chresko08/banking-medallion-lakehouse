{{ config(materialized='view') }}

select
    safe_cast(CardID as int64) as CardID,
    safe_cast(AccountID as int64) as AccountID,
    trim(CardNumberMasked) as MaskedCardNumber,
    trim(CardType) as CardType,
    safe.parse_timestamp('%Y-%m-%dT%H:%M:%SZ', IssueDate) as IssueDate,
    safe.parse_timestamp('%Y-%m-%dT%H:%M:%SZ', ExpiryDate) as ExpiryDate,
    trim(Status) as Status,
    _batch_id,
    _source_file,
    _ingested_at,
    _record_hash
from {{ source('bronze', 'bronze_cards') }}
qualify row_number() over (partition by CardID order by _ingested_at desc) = 1
