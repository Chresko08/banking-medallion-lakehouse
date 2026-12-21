{% snapshot customers_scd2 %}

{{
    config(
        target_database='retail-lambda-lakehouse',
        target_schema='banking_silver',
        unique_key='CustomerID',
        strategy='check',
        check_cols=['CustomerSegment', 'AddressLine1', 'Town', 'PostCode', 'Phone', 'Email', 'KYCStatus'],
        invalidate_hard_deletes=True
    )
}}

select
    cast(CustomerID as int64) as CustomerID,
    trim(FirstName) as FirstName,
    trim(LastName) as LastName,
    safe.parse_timestamp('%Y-%m-%dT%H:%M:%SZ', DateOfBirth) as DateOfBirth,
    trim(Email) as Email,
    trim(Phone) as Phone,
    trim(AddressLine1) as AddressLine1,
    trim(Town) as Town,
    trim(County) as County,
    trim(PostCode) as PostCode,
    trim(CustomerSegment) as CustomerSegment,
    trim(KYCStatus) as KYCStatus,
    trim(NationalInsuranceNumber) as NationalInsuranceNumber,
    safe.parse_timestamp('%Y-%m-%dT%H:%M:%SZ', CreatedDate) as CreatedDate,
    _batch_id,
    _source_file,
    _ingested_at,
    _record_hash
from {{ source('bronze', 'bronze_customers') }}
qualify row_number() over (partition by CustomerID order by _ingested_at desc) = 1

{% endsnapshot %}


{% snapshot accounts_scd2 %}

{{
    config(
        target_database='retail-lambda-lakehouse',
        target_schema='banking_silver',
        unique_key='AccountID',
        strategy='check',
        check_cols=['CurrentBalance', 'Status', 'CloseDate', 'AccountTypeID', 'Currency'],
        invalidate_hard_deletes=True
    )
}}

select
    cast(AccountID as int64) as AccountID,
    cast(CustomerID as int64) as CustomerID,
    cast(AccountTypeID as int64) as AccountTypeID,
    cast(BranchID as int64) as BranchID,
    trim(AccountNumber) as AccountNumber,
    trim(SortCode) as SortCode,
    trim(Currency) as Currency,
    cast(CurrentBalance as numeric) as CurrentBalance,
    trim(Status) as Status,
    safe.parse_timestamp('%Y-%m-%dT%H:%M:%SZ', OpenDate) as OpenDate,
    safe.parse_timestamp('%Y-%m-%dT%H:%M:%SZ', CloseDate) as CloseDate,
    _batch_id,
    _source_file,
    _ingested_at,
    _record_hash
from {{ source('bronze', 'bronze_accounts') }}
qualify row_number() over (partition by AccountID order by _ingested_at desc) = 1

{% endsnapshot %}
