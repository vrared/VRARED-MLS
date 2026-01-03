import { useState } from 'react';
import { Calculator, DollarSign, Percent, Building, Wallet, TrendingUp, Users } from 'lucide-react';
import CommissionCalculator from '../components/CommissionCalculator';

export default function FinancialCalculatorsPage() {
    const [activeTab, setActiveTab] = useState<'mortgage' | 'affordability' | 'investment' | 'commission'>('mortgage');

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-serif font-bold text-navy-900">Financial Calculators</h1>
                <p className="text-gray-600 mt-2">Tools to analyze property costs, loans, investment returns, and commissions.</p>
            </div>

            {/* Navigation Tabs */}
            <div className="flex flex-wrap gap-2 mb-8 bg-white p-2 rounded-xl border border-gray-200 shadow-sm w-fit">
                <button
                    onClick={() => setActiveTab('mortgage')}
                    className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${activeTab === 'mortgage'
                        ? 'bg-navy-900 text-white shadow-md'
                        : 'text-gray-600 hover:bg-gray-100'
                        }`}
                >
                    <Building className="w-5 h-5" />
                    Mortgage Calculator
                </button>
                <button
                    onClick={() => setActiveTab('affordability')}
                    className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${activeTab === 'affordability'
                        ? 'bg-navy-900 text-white shadow-md'
                        : 'text-gray-600 hover:bg-gray-100'
                        }`}
                >
                    <Wallet className="w-5 h-5" />
                    Affordability
                </button>
                <button
                    onClick={() => setActiveTab('investment')}
                    className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${activeTab === 'investment'
                        ? 'bg-navy-900 text-white shadow-md'
                        : 'text-gray-600 hover:bg-gray-100'
                        }`}
                >
                    <TrendingUp className="w-5 h-5" />
                    Investment Analysis
                </button>
                <button
                    onClick={() => setActiveTab('commission')}
                    className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${activeTab === 'commission'
                        ? 'bg-navy-900 text-white shadow-md'
                        : 'text-gray-600 hover:bg-gray-100'
                        }`}
                >
                    <Users className="w-5 h-5" />
                    Commission Calculator
                </button>
            </div>

            {/* Calculator Content */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 min-h-[500px]">
                {activeTab === 'mortgage' && <MortgageCalculator />}
                {activeTab === 'affordability' && <AffordabilityCalculator />}
                {activeTab === 'investment' && <InvestmentCalculator />}
                {activeTab === 'commission' && <StandaloneCommissionCalculator />}
            </div>
        </div>
    );
}

function StandaloneCommissionCalculator() {
    const [price, setPrice] = useState(0);
    const [includeBuyerAgent, setIncludeBuyerAgent] = useState(true);

    return (
        <div className="p-8">
            <div className="max-w-3xl mx-auto space-y-8">
                <div className="grid md:grid-cols-2 gap-8 items-end">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Sale Price (GHS)</label>
                        <div className="relative">
                            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="number"
                                value={price}
                                onChange={(e) => setPrice(Number(e.target.value))}
                                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gold-500 font-semibold"
                            />
                        </div>
                    </div>

                    <div className="pb-3">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={includeBuyerAgent}
                                onChange={(e) => setIncludeBuyerAgent(e.target.checked)}
                                className="w-5 h-5 text-gold-500 rounded focus:ring-gold-500"
                            />
                            <span className="font-medium text-gray-700">Include Buyer Agent</span>
                        </label>
                    </div>
                </div>

                <CommissionCalculator
                    salePrice={price}
                    listingAgentId="demo"
                    buyerAgentId={includeBuyerAgent ? "demo" : undefined}
                />
            </div>
        </div>
    );
}

function MortgageCalculator() {
    // State
    const [price, setPrice] = useState(0);
    const [downPayment, setDownPayment] = useState(0);
    const [interestRate, setInterestRate] = useState(12.5); // Ghana rate example
    const [termYears, setTermYears] = useState(15);
    const [propertyTax, setPropertyTax] = useState(0);
    const [insurance, setInsurance] = useState(0);

    // Calculations
    const loanAmount = price - downPayment;
    const monthlyRate = interestRate / 100 / 12;
    const numberOfPayments = termYears * 12;

    const monthlyPrincipalAndInterest =
        (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) /
        (Math.pow(1 + monthlyRate, numberOfPayments) - 1);

    const totalMonthlyPayment = monthlyPrincipalAndInterest + (propertyTax / 12) + (insurance / 12);

    return (
        <div className="p-8 grid md:grid-cols-2 gap-12">
            <div className="space-y-6">
                <h2 className="text-xl font-bold text-navy-900 mb-6 flex items-center gap-2">
                    <Calculator className="w-6 h-6 text-gold-500" />
                    Loan Parameters
                </h2>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Property Price (GHS)</label>
                    <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="number"
                            value={price}
                            onChange={(e) => setPrice(Number(e.target.value))}
                            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gold-500 font-semibold"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Down Payment (GHS)</label>
                    <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="number"
                            value={downPayment}
                            onChange={(e) => setDownPayment(Number(e.target.value))}
                            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gold-500"
                        />
                    </div>
                    <div className="text-xs text-gray-500 mt-1 text-right">
                        {((downPayment / price) * 100).toFixed(1)}% of price
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Interest Rate (%)</label>
                        <div className="relative">
                            <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="number"
                                step="0.1"
                                value={interestRate}
                                onChange={(e) => setInterestRate(Number(e.target.value))}
                                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gold-500"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Loan Term (Years)</label>
                        <div className="relative">
                            <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="number"
                                value={termYears}
                                onChange={(e) => setTermYears(Number(e.target.value))}
                                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gold-500"
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-navy-50 rounded-2xl p-8 border border-navy-100">
                <h3 className="text-lg font-semibold text-navy-900 mb-6">Monthly Payment Breakdown</h3>

                <div className="text-center mb-8">
                    <div className="text-4xl font-bold text-navy-900">
                        {new Intl.NumberFormat('en-GH', { style: 'currency', currency: 'GHS' }).format(totalMonthlyPayment)}
                    </div>
                    <p className="text-sm text-gray-600">Total Monthly Payment</p>
                </div>

                <div className="space-y-4">
                    <div className="flex justify-between items-center p-3 bg-white rounded-lg shadow-sm">
                        <span className="text-gray-600">Principal & Interest</span>
                        <span className="font-semibold text-navy-900">
                            {new Intl.NumberFormat('en-GH', { style: 'currency', currency: 'GHS' }).format(monthlyPrincipalAndInterest)}
                        </span>
                    </div>

                    <div className="pt-4 border-t border-navy-200 mt-4 space-y-2">
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Loan Amount</span>
                            <span className="font-medium">{new Intl.NumberFormat('en-GH', { style: 'currency', currency: 'GHS' }).format(loanAmount)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Total Interest Paid</span>
                            <span className="font-medium">
                                {new Intl.NumberFormat('en-GH', { style: 'currency', currency: 'GHS' }).format((monthlyPrincipalAndInterest * numberOfPayments) - loanAmount)}
                            </span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Total Cost of Loan</span>
                            <span className="font-medium">
                                {new Intl.NumberFormat('en-GH', { style: 'currency', currency: 'GHS' }).format(monthlyPrincipalAndInterest * numberOfPayments)}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function AffordabilityCalculator() {
    const [annualIncome, setAnnualIncome] = useState(0);
    const [monthlyDebts, setMonthlyDebts] = useState(0);
    const [downPayment, setDownPayment] = useState(0);
    const [interestRate, setInterestRate] = useState(12.5);
    const [termYears, setTermYears] = useState(15);

    const monthlyIncome = annualIncome / 12;
    const maxHousingPaymentFront = monthlyIncome * 0.28;
    const maxHousingPaymentBack = (monthlyIncome * 0.36) - monthlyDebts;

    const maxAffordablePayment = Math.min(maxHousingPaymentFront, maxHousingPaymentBack);

    const monthlyRate = interestRate / 100 / 12;
    const numberOfPayments = termYears * 12;

    const maxLoanAmount = maxAffordablePayment * ((Math.pow(1 + monthlyRate, numberOfPayments) - 1) / (monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)));
    const maxVHomePrice = maxLoanAmount + downPayment;

    return (
        <div className="p-8 grid md:grid-cols-2 gap-12">
            <div className="space-y-6">
                <h2 className="text-xl font-bold text-navy-900 mb-6 flex items-center gap-2">
                    <Wallet className="w-6 h-6 text-gold-500" />
                    Income & Details
                </h2>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Annual Gross Income (GHS)</label>
                    <input
                        type="number"
                        value={annualIncome}
                        onChange={(e) => setAnnualIncome(Number(e.target.value))}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gold-500"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Total Monthly Debts (GHS)</label>
                    <input
                        type="number"
                        value={monthlyDebts}
                        onChange={(e) => setMonthlyDebts(Number(e.target.value))}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gold-500"
                        placeholder="Credit cards, car loans, etc."
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Down Payment Available (GHS)</label>
                    <input
                        type="number"
                        value={downPayment}
                        onChange={(e) => setDownPayment(Number(e.target.value))}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gold-500"
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Interest Rate (%)</label>
                        <input
                            type="number"
                            value={interestRate}
                            onChange={(e) => setInterestRate(Number(e.target.value))}
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gold-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Term (Years)</label>
                        <input
                            type="number"
                            value={termYears}
                            onChange={(e) => setTermYears(Number(e.target.value))}
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gold-500"
                        />
                    </div>
                </div>
            </div>

            <div className="bg-gradient-to-br from-navy-900 to-navy-800 rounded-2xl p-8 text-white">
                <h3 className="text-lg font-semibold text-white/90 mb-6">Affordability Estimate</h3>

                <div className="text-center mb-8">
                    <p className="text-sm text-gray-300 mb-2">Maximum Home Price</p>
                    <div className="text-4xl font-bold text-gold-500">
                        {new Intl.NumberFormat('en-GH', { style: 'currency', currency: 'GHS' }).format(maxVHomePrice)}
                    </div>
                </div>

                <div className="space-y-4 bg-white/10 rounded-xl p-4">
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-300">Max Monthly Payment</span>
                        <span className="font-semibold text-white">
                            {new Intl.NumberFormat('en-GH', { style: 'currency', currency: 'GHS' }).format(maxAffordablePayment)}
                        </span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-300">Down Payment</span>
                        <span className="font-semibold text-white">
                            {new Intl.NumberFormat('en-GH', { style: 'currency', currency: 'GHS' }).format(downPayment)}
                        </span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-300">Max Loan Amount</span>
                        <span className="font-semibold text-white">
                            {new Intl.NumberFormat('en-GH', { style: 'currency', currency: 'GHS' }).format(maxLoanAmount)}
                        </span>
                    </div>
                </div>
                <p className="text-xs text-gray-400 mt-6 text-center">
                    Based on standard debt-to-income ratios (28/36). Actual approval amounts may vary by lender.
                </p>
            </div>
        </div>
    );
}

function InvestmentCalculator() {
    const [purchasePrice, setPurchasePrice] = useState(0);
    const [monthlyRent, setMonthlyRent] = useState(0);
    const [annualExpenses, setAnnualExpenses] = useState(0);

    const annualRent = monthlyRent * 12;
    const netOperatingIncome = annualRent - annualExpenses;
    const capRate = (netOperatingIncome / purchasePrice) * 100;
    const grossYield = (annualRent / purchasePrice) * 100;

    return (
        <div className="p-8 grid md:grid-cols-2 gap-12">
            <div className="space-y-6">
                <h2 className="text-xl font-bold text-navy-900 mb-6 flex items-center gap-2">
                    <TrendingUp className="w-6 h-6 text-gold-500" />
                    Investment Details
                </h2>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Purchase Price (GHS)</label>
                    <input
                        type="number"
                        value={purchasePrice}
                        onChange={(e) => setPurchasePrice(Number(e.target.value))}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gold-500"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Projected Monthly Rent (GHS)</label>
                    <input
                        type="number"
                        value={monthlyRent}
                        onChange={(e) => setMonthlyRent(Number(e.target.value))}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gold-500"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Annual Expenses (GHS)</label>
                    <input
                        type="number"
                        value={annualExpenses}
                        onChange={(e) => setAnnualExpenses(Number(e.target.value))}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gold-500"
                        placeholder="Maintenance, Tax, Insurance, Vacancy"
                    />
                </div>
            </div>

            <div className="bg-emerald-50 rounded-2xl p-8 border border-emerald-100">
                <h3 className="text-lg font-semibold text-emerald-900 mb-6">Return on Investment</h3>

                <div className="grid grid-cols-2 gap-6 mb-8">
                    <div className="bg-white p-4 rounded-xl shadow-sm">
                        <p className="text-xs text-gray-500 mb-1">Cap Rate</p>
                        <p className="text-2xl font-bold text-emerald-600">{capRate.toFixed(2)}%</p>
                    </div>
                    <div className="bg-white p-4 rounded-xl shadow-sm">
                        <p className="text-xs text-gray-500 mb-1">Gross Yield</p>
                        <p className="text-2xl font-bold text-emerald-600">{grossYield.toFixed(2)}%</p>
                    </div>
                </div>

                <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                        <span className="text-emerald-800">Annual Gross Income</span>
                        <span className="font-medium text-emerald-900">
                            {new Intl.NumberFormat('en-GH', { style: 'currency', currency: 'GHS' }).format(annualRent)}
                        </span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-emerald-800">Net Operating Income (NOI)</span>
                        <span className="font-bold text-emerald-900">
                            {new Intl.NumberFormat('en-GH', { style: 'currency', currency: 'GHS' }).format(netOperatingIncome)}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}

function Clock({ className }: { className?: string }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <circle cx="12" cy="12" r="10"></circle>
            <polyline points="12 6 12 12 16 14"></polyline>
        </svg>
    )
}
