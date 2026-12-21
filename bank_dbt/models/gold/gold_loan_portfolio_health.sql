{{ config(materialized='table') }}

with loans as (
    select * from {{ ref('silver_loans') }}
),

branches as (
    select * from {{ ref('silver_branches') }}
),

payments as (
    select * from {{ ref('silver_loanpayments') }}
),

payment_summary as (
    select
        LoanID,
        countif(PaymentStatus in ('Late', 'Missed')) as delinquent_payment_count,
        count(PaymentID) as total_payments
    from payments
    group by LoanID
),

branch_loans as (
    select
        b.BranchID,
        b.BranchName,
        b.Region,
        count(l.LoanID) as total_loans,
        round(coalesce(sum(l.PrincipalAmount), 0), 2) as total_principal_disbursed,
        countif(l.Status = 'Active') as active_loans_count,
        countif(l.Status in ('Delinquent', 'Default')) as at_risk_loans_count,
        coalesce(sum(ps.delinquent_payment_count), 0) as total_delinquent_payments
    from branches b
    left join loans l on b.BranchID = l.BranchID
    left join payment_summary ps on l.LoanID = ps.LoanID
    group by 1, 2, 3
)

select
    BranchID,
    BranchName,
    Region,
    total_loans,
    total_principal_disbursed,
    active_loans_count,
    at_risk_loans_count,
    total_delinquent_payments,
    round(
        coalesce(at_risk_loans_count, 0) * 100.0 / nullif(total_loans, 0),
        2
    ) as delinquency_rate_pct,
    case
        when (coalesce(at_risk_loans_count, 0) * 100.0 / nullif(total_loans, 0)) >= 15.0 then 'HIGH_RISK'
        when (coalesce(at_risk_loans_count, 0) * 100.0 / nullif(total_loans, 0)) >= 5.0 then 'MEDIUM_RISK'
        else 'LOW_RISK'
    end as portfolio_risk_tier,
    current_timestamp() as refreshed_at
from branch_loans
order by at_risk_loans_count desc, total_principal_disbursed desc
