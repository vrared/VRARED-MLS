import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { client } from '../lib/sanity';
import { VOLTA_DISTRICTS, PROJECT_TYPES, PROJECT_STATUS } from '../types/index.js';
import type { Member } from '../types/index.js';
import { ArrowLeft, Upload, X, Plus, Loader2 } from 'lucide-react';

const PROJECT_FEATURES = [
    // Basic Infrastructure
    'Tarred Roads', 'Street Lights', 'Water Supply', 'Electricity', 'Drainage System',
    // Security & Access
    'Gated Community', '24/7 Security', 'CCTV Surveillance', 'Access Control',
    // Recreation & Lifestyle
    'Playground', 'Green Spaces', 'Community Park', 'Swimming Pool', 'Gym/Fitness Center',
    'Clubhouse', 'Tennis Court', 'Basketball Court',
    // Commercial & Convenience
    'Commercial Area', 'Shopping Center', 'School Nearby', 'Hospital Nearby',
    // Advanced/Modern
    'Solar Street Lights', 'Fiber Internet', 'Underground Utilities'
];

const COMPLETION_STATUSES = ['Off-Plan', 'Under Construction', 'Near Completion', 'Completed'];

const DEVELOPER_TYPES = ['Private Individual', 'Corporate Developer', 'Joint Venture', 'Government'];

export default function ProjectFormPage() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [agents, setAgents] = useState<Member[]>([]);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        projectType: 'Land Subdivision' as typeof PROJECT_TYPES[number],
        status: 'Ready for Sale' as typeof PROJECT_STATUS[number],

        // Developer & Timeline (New)
        developerName: user?.memberName || '',
        developerType: 'Corporate Developer' as string,
        startDate: '',
        completionDate: '',
        completionStatus: 'Under Construction' as string,

        district: 'Ho Municipal' as typeof VOLTA_DISTRICTS[number],
        town: '',
        address: '',
        totalUnits: '',
        availableUnits: '',
        priceMin: '',
        priceMax: '',
        features: [] as string[],
        assignmentType: 'open' as 'exclusive' | 'open',
        assignedAgents: [] as string[],
        commissionRate: '',
        lat: '',
        lng: '',

        // Documentation & Legal (New)
        landTitleNumber: '',
        permitNumber: '',
        websiteUrl: '',
        brochureUrl: ''
    });

    const [imageFiles, setImageFiles] = useState<File[]>([]);
    const [imagePreviews, setImagePreviews] = useState<string[]>([]);

    useEffect(() => {
        fetchAgents();
    }, []);

    const fetchAgents = async () => {
        try {
            // Fetch active brokers and agents for assignment
            const query = `*[_type == "member" && (category == "Broker" || category == "Agent") && status == "Verified"] | order(name asc) {
                _id,
                name,
                category,
                district
            }`;
            const result = await client.fetch(query);
            setAgents(result);
        } catch (error) {
            console.error('Error fetching agents:', error);
        }
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        if (files.length + imageFiles.length > 10) {
            setError('Maximum 10 images allowed');
            return;
        }

        setImageFiles(prev => [...prev, ...files]);

        // Create previews
        files.forEach(file => {
            const reader = new FileReader();
            reader.onload = () => {
                setImagePreviews(prev => [...prev, reader.result as string]);
            };
            reader.readAsDataURL(file);
        });
    };

    const removeImage = (index: number) => {
        setImageFiles(prev => prev.filter((_, i) => i !== index));
        setImagePreviews(prev => prev.filter((_, i) => i !== index));
    };

    const toggleFeature = (feature: string) => {
        setFormData(prev => ({
            ...prev,
            features: prev.features.includes(feature)
                ? prev.features.filter(f => f !== feature)
                : [...prev.features, feature]
        }));
    };

    const toggleAgent = (agentId: string) => {
        setFormData(prev => ({
            ...prev,
            assignedAgents: prev.assignedAgents.includes(agentId)
                ? prev.assignedAgents.filter(id => id !== agentId)
                : [...prev.assignedAgents, agentId]
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!formData.title || !formData.projectType || !formData.district) {
            setError('Please fill in all required fields');
            return;
        }

        setIsSubmitting(true);

        try {
            // Upload images
            const uploadedImages = [];
            for (const file of imageFiles) {
                const uploaded = await client.assets.upload('image', file);
                uploadedImages.push({
                    _type: 'image',
                    asset: {
                        _type: 'reference',
                        _ref: uploaded._id
                    }
                });
            }

            // Create project document
            const projectDoc = {
                _type: 'project',
                title: formData.title,
                slug: {
                    _type: 'slug',
                    current: formData.title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
                },
                developer: {
                    _type: 'reference',
                    _ref: user?.memberId
                },
                description: formData.description,
                projectType: formData.projectType,
                status: formData.status,
                district: formData.district,
                town: formData.town || undefined,
                address: formData.address || undefined,
                totalUnits: formData.totalUnits ? Number(formData.totalUnits) : undefined,
                availableUnits: formData.availableUnits ? Number(formData.availableUnits) : undefined,
                priceRange: (formData.priceMin || formData.priceMax) ? {
                    min: Number(formData.priceMin) || 0,
                    max: Number(formData.priceMax) || 0
                } : undefined,
                features: formData.features.length > 0 ? formData.features : undefined,
                coordinates: (formData.lat && formData.lng) ? {
                    lat: Number(formData.lat),
                    lng: Number(formData.lng)
                } : undefined,
                assignmentType: formData.assignmentType,
                assignedAgents: formData.assignmentType === 'exclusive' && formData.assignedAgents.length > 0
                    ? formData.assignedAgents.map(id => ({
                        _type: 'reference',
                        _ref: id,
                        _key: id
                    }))
                    : undefined,
                commissionRate: formData.commissionRate ? Number(formData.commissionRate) : undefined,
                images: uploadedImages.length > 0 ? uploadedImages : undefined,
                createdAt: new Date().toISOString()
            };

            await client.create(projectDoc);
            navigate('/projects');
        } catch (err: any) {
            console.error('Error creating project:', err);
            setError(err.message || 'Failed to create project');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="flex items-center gap-4 mb-8">
                <button
                    onClick={() => navigate('/projects')}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                    <h1 className="text-2xl font-serif font-bold text-navy-900">Add New Project</h1>
                    <p className="text-gray-500">Create a development project for agents to market</p>
                </div>
            </div>

            {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
                {/* Basic Information */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-bold text-navy-900 mb-6">Project Information</h2>

                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Project Name *
                            </label>
                            <input
                                type="text"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                placeholder="e.g., Sunrise Gardens Estate"
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gold-500"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Project Type *
                            </label>
                            <select
                                value={formData.projectType}
                                onChange={(e) => setFormData({ ...formData, projectType: e.target.value as typeof PROJECT_TYPES[number] })}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gold-500 bg-white"
                                required
                            >
                                {PROJECT_TYPES.map(type => (
                                    <option key={type} value={type}>{type}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Status *
                            </label>
                            <select
                                value={formData.status}
                                onChange={(e) => setFormData({ ...formData, status: e.target.value as typeof PROJECT_STATUS[number] })}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gold-500 bg-white"
                            >
                                {PROJECT_STATUS.map(status => (
                                    <option key={status} value={status}>{status}</option>
                                ))}
                            </select>
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Description
                            </label>
                            <textarea
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                rows={4}
                                placeholder="Describe your development project..."
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gold-500 resize-none"
                            />
                        </div>
                    </div>
                </div>

                {/* Developer & Timeline (New Section) */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-bold text-navy-900 mb-6">Developer & Timeline</h2>
                    <div className="grid md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Developer Name</label>
                            <input
                                type="text"
                                value={formData.developerName}
                                onChange={(e) => setFormData({ ...formData, developerName: e.target.value })}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gold-500"
                                placeholder="Enter developer or company name"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Developer Type</label>
                            <select
                                value={formData.developerType}
                                onChange={(e) => setFormData({ ...formData, developerType: e.target.value })}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gold-500 bg-white"
                            >
                                {DEVELOPER_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Project Start Date</label>
                            <input
                                type="date"
                                value={formData.startDate}
                                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gold-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Completion Date (Est.)</label>
                            <input
                                type="date"
                                value={formData.completionDate}
                                onChange={(e) => setFormData({ ...formData, completionDate: e.target.value })}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gold-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Current Status</label>
                            <select
                                value={formData.completionStatus}
                                onChange={(e) => setFormData({ ...formData, completionStatus: e.target.value })}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gold-500 bg-white"
                            >
                                {COMPLETION_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Location */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-bold text-navy-900 mb-6">Location</h2>

                    <div className="grid md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                District *
                            </label>
                            <select
                                value={formData.district}
                                onChange={(e) => setFormData({ ...formData, district: e.target.value as typeof VOLTA_DISTRICTS[number] })}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gold-500 bg-white"
                                required
                            >
                                {VOLTA_DISTRICTS.map(district => (
                                    <option key={district} value={district}>{district}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Town/Area
                            </label>
                            <input
                                type="text"
                                value={formData.town}
                                onChange={(e) => setFormData({ ...formData, town: e.target.value })}
                                placeholder="e.g., Sokode Estates"
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gold-500"
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Full Address
                            </label>
                            <input
                                type="text"
                                value={formData.address}
                                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                placeholder="e.g., Near Ho Teaching Hospital"
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gold-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                GPS Latitude
                            </label>
                            <input
                                type="number"
                                step="any"
                                value={formData.lat}
                                onChange={(e) => setFormData({ ...formData, lat: e.target.value })}
                                placeholder="e.g., 6.6000"
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gold-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                GPS Longitude
                            </label>
                            <input
                                type="number"
                                step="any"
                                value={formData.lng}
                                onChange={(e) => setFormData({ ...formData, lng: e.target.value })}
                                placeholder="e.g., 0.4700"
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gold-500"
                            />
                        </div>
                    </div>
                </div>

                {/* Units & Pricing */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-bold text-navy-900 mb-6">Units & Pricing</h2>

                    <div className="grid md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Total Units/Plots
                            </label>
                            <input
                                type="number"
                                value={formData.totalUnits}
                                onChange={(e) => setFormData({ ...formData, totalUnits: e.target.value })}
                                placeholder="e.g., 50"
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gold-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Available Units/Plots
                            </label>
                            <input
                                type="number"
                                value={formData.availableUnits}
                                onChange={(e) => setFormData({ ...formData, availableUnits: e.target.value })}
                                placeholder="e.g., 35"
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gold-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Minimum Price (GHS)
                            </label>
                            <input
                                type="number"
                                value={formData.priceMin}
                                onChange={(e) => setFormData({ ...formData, priceMin: e.target.value })}
                                placeholder="e.g., 30000"
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gold-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Maximum Price (GHS)
                            </label>
                            <input
                                type="number"
                                value={formData.priceMax}
                                onChange={(e) => setFormData({ ...formData, priceMax: e.target.value })}
                                placeholder="e.g., 50000"
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gold-500"
                            />
                        </div>
                    </div>
                </div>

                {/* Features */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-bold text-navy-900 mb-6">Project Features</h2>

                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                        {PROJECT_FEATURES.map(feature => (
                            <button
                                key={feature}
                                type="button"
                                onClick={() => toggleFeature(feature)}
                                className={`px-4 py-2 text-sm rounded-lg border transition-colors ${formData.features.includes(feature)
                                    ? 'border-gold-500 bg-gold-50 text-gold-700'
                                    : 'border-gray-200 hover:border-gold-300'
                                    }`}
                            >
                                {feature}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Agent Assignment */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-bold text-navy-900 mb-2">Agent Assignment</h2>
                    <p className="text-gray-500 text-sm mb-6">Choose who can market properties from this project</p>

                    <div className="flex gap-4 mb-6">
                        <button
                            type="button"
                            onClick={() => setFormData({ ...formData, assignmentType: 'open', assignedAgents: [] })}
                            className={`flex-1 p-4 rounded-xl border-2 transition-colors ${formData.assignmentType === 'open'
                                ? 'border-green-500 bg-green-50'
                                : 'border-gray-200 hover:border-gray-300'
                                }`}
                        >
                            <p className="font-bold text-navy-900">Open Assignment</p>
                            <p className="text-sm text-gray-500">Any VRARED broker or agent can market this project</p>
                        </button>
                        <button
                            type="button"
                            onClick={() => setFormData({ ...formData, assignmentType: 'exclusive' })}
                            className={`flex-1 p-4 rounded-xl border-2 transition-colors ${formData.assignmentType === 'exclusive'
                                ? 'border-purple-500 bg-purple-50'
                                : 'border-gray-200 hover:border-gray-300'
                                }`}
                        >
                            <p className="font-bold text-navy-900">Exclusive Assignment</p>
                            <p className="text-sm text-gray-500">Only selected agents can market this project</p>
                        </button>
                    </div>

                    {formData.assignmentType === 'exclusive' && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-3">
                                Select Agents (click to toggle)
                            </label>
                            {agents.length === 0 ? (
                                <p className="text-gray-500 text-sm">No verified agents available</p>
                            ) : (
                                <div className="max-h-60 overflow-y-auto border border-gray-200 rounded-xl p-3 space-y-2">
                                    {agents.map(agent => (
                                        <button
                                            key={agent._id}
                                            type="button"
                                            onClick={() => toggleAgent(agent._id)}
                                            className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors ${formData.assignedAgents.includes(agent._id)
                                                ? 'bg-purple-100 border border-purple-300'
                                                : 'bg-gray-50 hover:bg-gray-100'
                                                }`}
                                        >
                                            <div className="text-left">
                                                <p className="font-medium text-navy-900">{agent.name}</p>
                                                <p className="text-xs text-gray-500">{agent.category} • {agent.district}</p>
                                            </div>
                                            {formData.assignedAgents.includes(agent._id) && (
                                                <span className="text-purple-600 text-xs font-bold">SELECTED</span>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    <div className="mt-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Commission Rate (%)
                        </label>
                        <input
                            type="number"
                            step="0.5"
                            min="0"
                            max="20"
                            value={formData.commissionRate}
                            onChange={(e) => setFormData({ ...formData, commissionRate: e.target.value })}
                            placeholder="e.g., 5"
                            className="w-32 px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gold-500"
                        />
                        <p className="text-xs text-gray-500 mt-1">Commission offered to selling agents</p>
                    </div>
                </div>

                {/* Documentation & Legal (New Section) */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-bold text-navy-900 mb-6">Documentation & Legal</h2>
                    <div className="grid md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Land Title / Cert Number</label>
                            <input
                                type="text"
                                value={formData.landTitleNumber}
                                onChange={(e) => setFormData({ ...formData, landTitleNumber: e.target.value })}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gold-500"
                                placeholder="e.g. VR-HO-2024-001"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Building Permit Number</label>
                            <input
                                type="text"
                                value={formData.permitNumber}
                                onChange={(e) => setFormData({ ...formData, permitNumber: e.target.value })}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gold-500"
                                placeholder="Optional"
                            />
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Project Website / Brochure URL</label>
                            <div className="relative">
                                <input
                                    type="url"
                                    value={formData.websiteUrl}
                                    onChange={(e) => setFormData({ ...formData, websiteUrl: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gold-500 pl-4"
                                    placeholder="https://"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Images */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-bold text-navy-900 mb-6">Project Images</h2>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        {imagePreviews.map((preview, index) => (
                            <div key={index} className="relative aspect-square rounded-xl overflow-hidden group">
                                <img src={preview} alt="" className="w-full h-full object-cover" />
                                <button
                                    type="button"
                                    onClick={() => removeImage(index)}
                                    className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        ))}

                        {imagePreviews.length < 10 && (
                            <label className="aspect-square rounded-xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center cursor-pointer hover:border-gold-500 transition-colors">
                                <Upload className="w-8 h-8 text-gray-400 mb-2" />
                                <span className="text-sm text-gray-500">Add Image</span>
                                <input
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    onChange={handleImageUpload}
                                    className="hidden"
                                />
                            </label>
                        )}
                    </div>
                    <p className="text-xs text-gray-500">Upload up to 10 images. Site plans, renders, and photos of the location.</p>
                </div>

                {/* Submit */}
                <div className="flex gap-4">
                    <button
                        type="button"
                        onClick={() => navigate('/projects')}
                        className="px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gold-500 text-navy-950 font-bold rounded-xl hover:bg-gold-400 transition-colors disabled:opacity-50"
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                Creating Project...
                            </>
                        ) : (
                            <>
                                <Plus className="w-5 h-5" />
                                Create Project
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}
