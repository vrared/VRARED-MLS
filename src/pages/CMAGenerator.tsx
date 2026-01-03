import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { generateCMAReport } from '../utils/cmaCalculations';
import CMAReportView from '../components/CMAReportView';
import { ArrowLeft, FileText, CheckCircle, Home, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function CMAGeneratorPage() {
    const { user } = useAuth();
    const [step, setStep] = useState<1 | 2 | 3>(1);
    const [clientName, setClientName] = useState('');
    const [selectedComps, setSelectedComps] = useState<string[]>([]);

    // TODO: Implement form to collect subject property details
    const [subjectProperty, setSubjectProperty] = useState<any>(null); // setSubjectProperty unused
    const [availableComparables, setAvailableComparables] = useState<any[]>([]); // setAvailableComparables unused
    // Supress linter warnings for unused setters
    void setSubjectProperty;
    void setAvailableComparables;

    const steps = [
        { id: 1, title: 'Property Details', icon: Home },
        { id: 2, title: 'Select Comparables', icon: Users },
        { id: 3, title: 'View Report', icon: FileText }
    ];

    const generateReport = () => {
        const selectedComparablesData = availableComparables.filter(c => selectedComps.includes(c.id));

        // Mock agent data if user detail is missing
        const agent = {
            name: (user as any)?.name || 'VRARED Agent',
            company: 'VRARED Realty',
            email: (user as any)?.email || 'agent@vrared.com',
            phone: '+233 20 000 0000'
        };

        if (!subjectProperty) return null;

        return generateCMAReport(clientName, agent, subjectProperty, selectedComparablesData);
    };

    const toggleComp = (id: string) => {
        if (selectedComps.includes(id)) {
            setSelectedComps(selectedComps.filter(c => c !== id));
        } else {
            if (selectedComps.length >= 4) {
                alert('You can select a maximum of 4 comparables.');
                return;
            }
            setSelectedComps([...selectedComps, id]);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 pb-20">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 sticky top-0 z-40 px-6 py-4">
                <div className="container mx-auto max-w-5xl flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link to="/dashboard" className="p-2 hover:bg-gray-100 rounded-lg text-gray-500">
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                        <div>
                            <h1 className="text-xl font-bold text-navy-900">CMA Generator</h1>
                            <p className="text-sm text-gray-500">Create a comparative market analysis</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container mx-auto max-w-5xl px-6 py-8">
                {/* Progress Steps */}
                <div className="flex justify-between max-w-2xl mx-auto mb-12 relative">
                    <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gray-200 -z-10 -translate-y-1/2"></div>
                    {steps.map((s) => (
                        <div key={s.id} className="flex flex-col items-center gap-2 bg-slate-50 px-4">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors ${step >= s.id
                                ? 'bg-gold-500 border-gold-500 text-navy-950'
                                : 'bg-white border-gray-300 text-gray-400'
                                }`}>
                                <s.icon className="w-5 h-5" />
                            </div>
                            <span className={`text-sm font-medium ${step >= s.id ? 'text-navy-900' : 'text-gray-400'}`}>
                                {s.title}
                            </span>
                        </div>
                    ))}
                </div>

                {/* Step 1: Subject Property & Client */}
                {step === 1 && (
                    <div className="max-w-2xl mx-auto">
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 space-y-6">
                            <h2 className="text-2xl font-bold text-navy-900 mb-6">Start New Report</h2>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Client Name</label>
                                <input
                                    type="text"
                                    value={clientName}
                                    onChange={(e) => setClientName(e.target.value)}
                                    className="w-full p-2 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500"
                                    placeholder="Enter client's name"
                                />
                            </div>

                            {subjectProperty && (
                                <div className="p-4 bg-navy-50 rounded-lg border border-navy-100 flex gap-4">
                                    <div className="w-20 h-20 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                                        <img src={subjectProperty.image} className="w-full h-full object-cover" alt="" />
                                    </div>
                                    <div>
                                        <p className="text-xs uppercase font-bold text-gold-600 mb-1">Subject Property</p>
                                        <h3 className="font-bold text-navy-900">{subjectProperty.address}</h3>
                                        <p className="text-sm text-gray-600">{subjectProperty.bedrooms} Bed • {subjectProperty.bathrooms} Bath • {subjectProperty.size} {subjectProperty.sizeUnit}</p>
                                        <p className="text-sm text-gray-600">Condition: {subjectProperty.condition}</p>
                                    </div>
                                </div>
                            )}

                            <p className="text-sm text-gray-500 italic">
                                * To proceed, you will need to select a property. (Feature coming)
                            </p>

                            <button
                                onClick={() => setStep(2)}
                                disabled={!clientName}
                                className="w-full py-3 bg-navy-900 text-white font-semibold rounded-lg hover:bg-navy-800 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Continue to Comparables
                            </button>
                        </div>
                    </div>
                )}

                {/* Step 2: Select Comparables */}
                {step === 2 && (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center">
                            <h2 className="text-2xl font-bold text-navy-900">Select Comparables</h2>
                        </div>
                        <p className="text-gray-600 text-sm mb-4">{selectedComps.length}/4 selected</p>

                        <div className="grid md:grid-cols-2 gap-4">
                            {availableComparables.map(comp => (
                                <div
                                    key={comp.id}
                                    onClick={() => toggleComp(comp.id)}
                                    className={`relative cursor-pointer rounded-xl border-2 p-4 transition-all ${selectedComps.includes(comp.id)
                                        ? 'border-gold-500 bg-gold-50/20'
                                        : 'border-gray-100 bg-white hover:border-gray-200'
                                        }`}
                                >
                                    {selectedComps.includes(comp.id) && (
                                        <div className="absolute top-3 right-3 text-gold-500">
                                            <CheckCircle className="w-6 h-6 fill-gold-500 text-white" />
                                        </div>
                                    )}


                                    <div className="flex gap-4">
                                        <div className="w-24 h-24 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                                            <img src={comp.image} className="w-full h-full object-cover" alt="" />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${comp.status === 'Sold' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                                                    }`}>
                                                    {comp.status}
                                                </span>
                                                <span className="text-xs text-gray-500">{comp.distance}km away</span>
                                            </div>
                                            <h3 className="font-bold text-navy-900">{comp.address}</h3>
                                            <p className="font-bold text-lg mb-1">
                                                {new Intl.NumberFormat('en-GH', { style: 'currency', currency: 'GHS', minimumFractionDigits: 0 }).format(comp.price)}
                                            </p>
                                            <p className="text-sm text-gray-600">{comp.bedrooms} Bed • {comp.bathrooms} Bath • {comp.size} {comp.sizeUnit}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="max-w-md mx-auto flex gap-4 mt-8">
                            <button
                                onClick={() => setStep(1)}
                                className="flex-1 py-3 border border-gray-300 font-semibold rounded-lg hover:bg-gray-50 text-gray-700"
                            >
                                Back
                            </button>
                            <button
                                onClick={() => setStep(3)}
                                disabled={selectedComps.length === 0}
                                className="flex-1 py-3 bg-navy-900 text-white font-semibold rounded-lg hover:bg-navy-800 disabled:opacity-50"
                            >
                                Generate Report
                            </button>
                        </div>
                    </div>
                )}

                {/* Step 3: View Report */}
                {step === 3 && (
                    <div>
                        <div className="mb-6 flex justify-between items-center no-print">
                            <button
                                onClick={() => setStep(2)}
                                className="text-gray-500 hover:text-navy-900 flex items-center gap-2"
                            >
                                <ArrowLeft className="w-4 h-4" /> Edit Selection
                            </button>
                            <span className="text-green-600 font-medium flex items-center gap-2">
                                <CheckCircle className="w-4 h-4" /> Report Ready
                            </span>
                        </div>

                        {/* Temporary check until report generation is robust */}
                        {generateReport() ? (
                            <CMAReportView report={generateReport()!} />
                        ) : (
                            <div>Error generating report. Please check selection.</div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
