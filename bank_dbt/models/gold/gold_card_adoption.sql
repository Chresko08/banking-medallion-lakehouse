{{ config(materialized='table') }}

with active_customers as (
    select *
    from {{ ref('customers_scd2') }}
    where dbt_valid_to is null
),

accts as (
    select
        AccountID,
        CustomerID,
        Status
    from {{ ref('silver_accounts') }}
),

cards as (
    select
        CardID,
        AccountID,
        CardType,
        Status
    from {{ ref('silver_cards') }}
    where Status = 'Active'
),

customer_cards as (
    select
        c.CustomerID,
        c.FirstName,
        c.LastName,
        c.CustomerSegment,
        c.Email,
        count(distinct a.AccountID) as active_account_count,
        count(distinct cd.CardID) as active_card_count,
        countif(cd.CardType = 'Credit') as credit_card_count,
        countif(cd.CardType = 'Debit') as debit_card_count
    from active_customers c
    left join accts a on c.CustomerID = a.CustomerID
    left join cards cd on a.AccountID = cd.AccountID
    group by 1, 2, 3, 4, 5
)

select
    CustomerID,
    FirstName,
    LastName,
    CustomerSegment,
    Email,
    active_account_count,
    active_card_count,
    credit_card_count,
    debit_card_count,
    case
        when active_card_count = 0 then 'NO_CARD_HOLDING'
        when credit_card_count > 0 and debit_card_count > 0 then 'MULTI_PRODUCT_ADOPTER'
        when credit_card_count > 0 then 'CREDIT_ONLY'
        else 'DEBIT_ONLY'
    end as card_adoption_segment,
    case
        when active_card_count = 0 then 'TARGET_DEBIT_AND_CREDIT'
        when credit_card_count = 0 and CustomerSegment in ('Premier', 'Private', 'SmallBusiness') then 'HIGH_PRIORITY_CREDIT_CROSS_SELL'
        when credit_card_count = 0 then 'STANDARD_CREDIT_CROSS_SELL'
        else 'RETAIN_AND_ENGAGE'
    end as cross_sell_recommendation,
    current_timestamp() as evaluated_at
from customer_cards
order by active_card_count desc, active_account_count desc
