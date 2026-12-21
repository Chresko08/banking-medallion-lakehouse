{{ config(materialized='view') }}

select
    safe_cast(BranchID as int64) as BranchID,
    trim(BranchName) as BranchName,
    trim(Town) as Town,
    trim(County) as County,
    trim(Region) as Region,
    trim(SortCodePrefix) as SortCodePrefix,
    safe.parse_timestamp('%Y-%m-%dT%H:%M:%SZ', OpenDate) as OpenDate
from {{ source('bronze', 'bronze_branches') }}
qualify row_number() over (partition by BranchID order by _ingested_at desc) = 1
