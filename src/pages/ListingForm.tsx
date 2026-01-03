import { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { client, writeClient } from '../lib/sanity';
import { generatePropertyDescription } from '../lib/ai';
import {
    VOLTA_DISTRICTS,
    PROPERTY_TYPES,
    LISTING_TYPES,
    PROPERTY_STATUS,
    PROPERTY_FEATURES,
    PRICE_CHANGE_REASONS
} from '../types/index.js';
import type {
    PropertyType,
    ListingType,
    PropertyStatus,
    VoltaDistrict
} from '../types/index.js';
import {
    ArrowLeft,
    Save,
    Loader2,
    Upload,
    X,
    MapPin,
    Home,
    FileText,
    Image as ImageIcon,
    CheckCircle,
    Navigation,
    Sparkles,
    DollarSign,
    Lock,
    Video,
    Calendar
} from 'lucide-react';

// Using PROPERTY_FEATURES from types instead of local definition

export default function ListingForm() {
    const { id } = useParams();
    const [searchParams] = useSearchParams();
    const projectId = searchParams.get('project');
    const isEditing = !!id;
    const { user } = useAuth();
    const navigate = useNavigate();

    const [isLoading, setIsLoading] = useState(isEditing || !!projectId);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [currentStep, setCurrentStep] = useState(1);
    const [originalListing, setOriginalListing] = useState<any>(null);

    // Form State - Updated with Phase 1 fields
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        propertyType: 'Land' as PropertyType,
        listingType: 'For Sale' as ListingType,
        status: 'Available' as PropertyStatus,
        price: '',
        priceNegotiable: false,
        commissionRate: '',
        district: 'Ho Municipal' as VoltaDistrict,
        town: '',
        address: '',
        landmark: '',
        size: '',
        sizeUnit: 'plots' as 'sqft' | 'sqm' | 'acres' | 'plots',
        bedrooms: '',
        bathrooms: '',
        yearBuilt: '',
        features: [] as string[],
        hasTitle: false,
        hasSurvey: false,
        hasIndenture: false,
        videoUrl: '',
        virtualTourUrl: '',
        latitude: '',
        longitude: '',
        // Agent-only fields (Phase 1)
        privateRemarks: '',
        showingInstructions: '',
        lockboxInfo: ''
    });

    const [isGettingLocation, setIsGettingLocation] = useState(false);
    const [isGeneratingAI, setIsGeneratingAI] = useState(false);

    const [images, setImages] = useState<File[]>([]);
    const [existingImages, setExistingImages] = useState<any[]>([]);
    const [imagePreviews, setImagePreviews] = useState<string[]>([]);

    const [floorPlans, setFloorPlans] = useState<File[]>([]);
    const [existingFloorPlans, setExistingFloorPlans] = useState<any[]>([]);
    const [floorPlanPreviews, setFloorPlanPreviews] = useState<string[]>([]);

    // AI Description Generator
    const handleGenerateDescription = async () => {
        if (!formData.title || !formData.propertyType || !formData.price) {
            setError('Please fill in title, property type, and price before generating a description.');
            return;
        }

        setIsGeneratingAI(true);
        setError('');

        try {
            const description = await generatePropertyDescription({
                title: formData.title,
                propertyType: formData.propertyType,
                listingType: formData.listingType,
                price: Number(formData.price),
                district: formData.district,
                town: formData.town,
                size: formData.size ? Number(formData.size) : undefined,
                sizeUnit: formData.sizeUnit,
                bedrooms: formData.bedrooms ? Number(formData.bedrooms) : undefined,
                bathrooms: formData.bathrooms ? Number(formData.bathrooms) : undefined,
                features: formData.features,
                hasTitle: formData.hasTitle,
                hasSurvey: formData.hasSurvey,
                hasIndenture: formData.hasIndenture
            });

            setFormData(prev => ({ ...prev, description }));
        } catch (err: any) {
            setError(err.message || 'Failed to generate description');
        } finally {
            setIsGeneratingAI(false);
        }
    };

    useEffect(() => {
        document.title = isEditing ? 'Edit Listing | VRARED MLS' : 'Add New Listing | VRARED MLS';
        if (isEditing) {
            fetchListing();
        } else if (projectId) {
            fetchProjectDetails();
        }
    }, [id, projectId]);

    const fetchProjectDetails = async () => {
        try {
            const query = `*[_type == "project" && _id == $projectId][0]`;
            const project = await client.fetch(query, { projectId });

            if (project) {
                setFormData(prev => ({
                    ...prev,
                    title: `Unit from ${project.title}`,
                    propertyType: project.projectType === 'Land Subdivision' ? 'Land' : 'Residential',
                    district: project.district,
                    town: project.town || '',
                    address: project.address || '',
                    features: project.features || [],
                    latitude: project.coordinates?.lat?.toString() || '',
                    longitude: project.coordinates?.lng?.toString() || ''
                }));
            }
        } catch (error) {
            console.error('Error fetching project:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchListing = async () => {
        try {
            const query = `*[_type == "propertyListing" && _id == $id][0]`;
            const listing = await client.fetch(query, { id });

            if (listing) {
                setFormData({
                    title: listing.title || '',
                    description: listing.description || '',
                    propertyType: listing.propertyType || 'Land',
                    listingType: listing.listingType || 'For Sale',
                    status: listing.status || 'Available',
                    price: listing.price?.toString() || '',
                    priceNegotiable: listing.priceNegotiable || false,
                    commissionRate: listing.commissionRate?.toString() || '',
                    district: listing.district || 'Ho Municipal',
                    town: listing.town || '',
                    address: listing.address || '',
                    landmark: listing.landmark || '',
                    size: listing.size?.toString() || '',
                    sizeUnit: listing.sizeUnit || 'plots',
                    bedrooms: listing.bedrooms?.toString() || '',
                    bathrooms: listing.bathrooms?.toString() || '',
                    yearBuilt: listing.yearBuilt?.toString() || '',
                    features: listing.features || [],
                    hasTitle: listing.hasTitle || false,
                    hasSurvey: listing.hasSurvey || false,
                    hasIndenture: listing.hasIndenture || false,
                    videoUrl: listing.videoUrl || '',
                    virtualTourUrl: listing.virtualTourUrl || '',
                    latitude: listing.coordinates?.lat?.toString() || '',
                    longitude: listing.coordinates?.lng?.toString() || '',
                    // Phase 1 agent fields
                    privateRemarks: listing.privateRemarks || '',
                    showingInstructions: listing.showingInstructions || '',
                    lockboxInfo: listing.lockboxInfo || ''
                });
                setExistingImages(listing.images || []);
                setExistingFloorPlans(listing.floorPlans || []);
                setOriginalListing(listing);
            }
        } catch (error) {
            console.error('Error fetching listing:', error);
            setError('Failed to load listing');
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
        }));
    };

    const handleFeatureToggle = (feature: string) => {
        setFormData(prev => ({
            ...prev,
            features: prev.features.includes(feature)
                ? prev.features.filter(f => f !== feature)
                : [...prev.features, feature]
        }));
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        const validFiles = files.filter(file => file.type.startsWith('image/'));

        if (validFiles.length + images.length + existingImages.length > 10) {
            setError('Maximum 10 images allowed');
            return;
        }

        setImages(prev => [...prev, ...validFiles]);

        // Create previews
        validFiles.forEach(file => {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreviews(prev => [...prev, reader.result as string]);
            };
            reader.readAsDataURL(file);
        });
    };

    const removeImage = (index: number, isExisting: boolean) => {
        if (isExisting) {
            setExistingImages(prev => prev.filter((_, i) => i !== index));
        } else {
            setImages(prev => prev.filter((_, i) => i !== index));
            setImagePreviews(prev => prev.filter((_, i) => i !== index));
        }
    };

    const handleFloorPlanUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        // Allow images and PDFs
        const validFiles = files.filter(file => file.type.startsWith('image/') || file.type === 'application/pdf');

        if (validFiles.length + floorPlans.length + existingFloorPlans.length > 5) {
            setError('Maximum 5 floor plans allowed');
            return;
        }

        setFloorPlans(prev => [...prev, ...validFiles]);

        // Create previews (only for images, PDFs get a generic icon)
        validFiles.forEach(file => {
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onloadend = () => {
                    setFloorPlanPreviews(prev => [...prev, reader.result as string]);
                };
                reader.readAsDataURL(file);
            } else {
                setFloorPlanPreviews(prev => [...prev, 'PDF']);
            }
        });
    };

    const removeFloorPlan = (index: number, isExisting: boolean) => {
        if (isExisting) {
            setExistingFloorPlans(prev => prev.filter((_, i) => i !== index));
        } else {
            setFloorPlans(prev => prev.filter((_, i) => i !== index));
            setFloorPlanPreviews(prev => prev.filter((_, i) => i !== index));
        }
    };

    const generateSlug = (title: string) => {
        return title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsSaving(true);

        try {
            // ... (validation and image upload logic)

            // Validate required fields
            if (!formData.title || !formData.price || !formData.district) {
                setError('Please fill in all required fields');
                setIsSaving(false);
                return;
            }

            // Upload new images to Sanity
            const uploadedImages = [];
            for (const image of images) {
                const asset = await writeClient.assets.upload('image', image);
                uploadedImages.push({
                    _type: 'image',
                    asset: {
                        _type: 'reference',
                        _ref: asset._id
                    }
                });
            }

            // Upload new floor plans to Sanity
            const uploadedFloorPlans = [];
            for (const file of floorPlans) {
                const type = file.type === 'application/pdf' ? 'file' : 'image';
                const asset = await writeClient.assets.upload(type, file);
                uploadedFloorPlans.push({
                    _type: type,
                    asset: {
                        _type: 'reference',
                        _ref: asset._id
                    },
                    label: file.name.split('.')[0] // Default label to filename
                });
            }

            // Combine existing and new assets
            const allImages = [...existingImages, ...uploadedImages];
            const allFloorPlans = [...existingFloorPlans, ...uploadedFloorPlans];

            const listingData: any = {
                _type: 'propertyListing',
                title: formData.title,
                slug: {
                    _type: 'slug',
                    current: generateSlug(formData.title)
                },
                description: formData.description,
                propertyType: formData.propertyType,
                listingType: formData.listingType,
                status: formData.status,
                price: Number(formData.price),
                priceNegotiable: formData.priceNegotiable,
                // Phase 1: Commission rate
                commissionRate: formData.commissionRate ? Number(formData.commissionRate) : undefined,
                district: formData.district,
                town: formData.town,
                address: formData.address,
                landmark: formData.landmark,
                coordinates: formData.latitude && formData.longitude ? {
                    lat: Number(formData.latitude),
                    lng: Number(formData.longitude)
                } : undefined,
                size: formData.size ? Number(formData.size) : undefined,
                sizeUnit: formData.sizeUnit,
                bedrooms: formData.bedrooms ? Number(formData.bedrooms) : undefined,
                bathrooms: formData.bathrooms ? Number(formData.bathrooms) : undefined,
                // Phase 1: Year built
                yearBuilt: formData.yearBuilt ? Number(formData.yearBuilt) : undefined,
                features: formData.features,
                hasTitle: formData.hasTitle,
                hasSurvey: formData.hasSurvey,
                hasIndenture: formData.hasIndenture,
                videoUrl: formData.videoUrl,
                // Phase 1: Virtual tour
                virtualTourUrl: formData.virtualTourUrl,
                images: allImages,
                floorPlans: allFloorPlans,
                // Phase 1: Agent-only fields
                privateRemarks: formData.privateRemarks,
                showingInstructions: formData.showingInstructions,
                lockboxInfo: formData.lockboxInfo,
                member: {
                    _type: 'reference',
                    _ref: user?.memberId
                },
                updatedAt: new Date().toISOString()
            };

            // Link to project if available
            if (projectId && !isEditing) {
                listingData.project = {
                    _type: 'reference',
                    _ref: projectId
                };
            }

            let listingId = id;
            if (isEditing) {
                await writeClient.patch(id!).set(listingData).commit();
            } else {
                listingData.createdAt = new Date().toISOString();
                listingData.views = 0;
                listingData.originalPrice = Number(formData.price);
                const result = await writeClient.create(listingData);
                listingId = result._id;
            }

            // History Tracking (Phase 1)
            if (isEditing && originalListing && listingId) {
                // Check for Price Change
                const currentPrice = Number(formData.price);
                if (currentPrice !== originalListing.price) {
                    await writeClient.create({
                        _type: 'priceHistory',
                        listing: { _type: 'reference', _ref: listingId },
                        previousPrice: originalListing.price,
                        newPrice: currentPrice,
                        changeAmount: currentPrice - originalListing.price,
                        changePercentage: ((currentPrice - originalListing.price) / originalListing.price) * 100,
                        changeDate: new Date().toISOString(),
                        changedBy: { _type: 'reference', _ref: user?.memberId },
                        reason: 'Price Correction' // Default reason
                    });
                }

                // Check for Status Change
                if (formData.status !== originalListing.status) {
                    await writeClient.create({
                        _type: 'statusHistory',
                        listing: { _type: 'reference', _ref: listingId },
                        previousStatus: originalListing.status,
                        newStatus: formData.status,
                        changeDate: new Date().toISOString(),
                        changedBy: { _type: 'reference', _ref: user?.memberId }
                    });
                }
            }

            // Audit Logging (Phase 1)
            await writeClient.create({
                _type: 'auditLog',
                entityType: 'propertyListing',
                entityId: listingId,
                entityTitle: formData.title,
                action: isEditing ? 'update' : 'create',
                performedBy: { _type: 'reference', _ref: user?.memberId },
                performedByName: user?.memberName || 'Unknown',
                performedAt: new Date().toISOString(),
                metadata: {
                    source: 'MLS Portal',
                    sessionId: user?.memberId
                }
            });

            // ... (success handling)
            setSuccess(true);
            setTimeout(() => {
                navigate('/listings');
            }, 2000);

        } catch (error) {
            console.error('Error saving listing:', error);
            setError('Failed to save listing. Please try again.');
        } finally {
            setIsSaving(false);
        }
    };

    const steps = [
        { id: 1, title: 'Basic Info', icon: Home },
        { id: 2, title: 'Location', icon: MapPin },
        { id: 3, title: 'Details', icon: FileText },
        { id: 4, title: 'Media', icon: ImageIcon },
        { id: 5, title: 'Agent Info', icon: Lock }
    ];

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-gold-500 border-t-transparent"></div>
            </div>
        );
    }

    if (success) {
        return (
            <div className="flex flex-col items-center justify-center h-96">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
                    <CheckCircle className="w-10 h-10 text-green-600" />
                </div>
                <h2 className="text-2xl font-bold text-navy-900 mb-2">
                    {isEditing ? 'Listing Updated!' : 'Listing Created!'}
                </h2>
                <p className="text-gray-600">Redirecting to your listings...</p>
            </div>
        );
    }

    return (
        <div className="p-4 lg:p-8 max-w-4xl mx-auto">
            {/* Header */}
            <div className="flex items-center gap-4 mb-6">
                <button
                    onClick={() => navigate(-1)}
                    className="p-2 text-gray-500 hover:text-navy-900 hover:bg-gray-100 rounded-lg transition-colors"
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                    <h1 className="text-2xl font-serif font-bold text-navy-900">
                        {isEditing ? 'Edit Listing' : 'Add New Listing'}
                    </h1>
                    <p className="text-gray-600">
                        {isEditing ? 'Update your property details' : 'Fill in the details to list your property'}
                    </p>
                </div>
            </div>

            {/* Steps Indicator */}
            <div className="flex items-center justify-between mb-8 overflow-x-auto pb-2">
                {steps.map((step, index) => (
                    <div key={step.id} className="flex items-center">
                        <button
                            onClick={() => setCurrentStep(step.id)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${currentStep === step.id
                                ? 'bg-gold-500 text-navy-950'
                                : currentStep > step.id
                                    ? 'bg-green-100 text-green-700'
                                    : 'bg-gray-100 text-gray-500'
                                }`}
                        >
                            <step.icon className="w-4 h-4" />
                            <span className="hidden sm:inline text-sm font-medium">{step.title}</span>
                        </button>
                        {index < steps.length - 1 && (
                            <div className={`w-8 lg:w-16 h-0.5 mx-2 ${currentStep > step.id ? 'bg-green-400' : 'bg-gray-200'}`} />
                        )}
                    </div>
                ))}
            </div>

            {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-100 shadow-sm">
                {/* Step 1: Basic Info */}
                {currentStep === 1 && (
                    <div className="p-6 space-y-6">
                        <h2 className="text-lg font-semibold text-navy-900 pb-4 border-b border-gray-100">
                            Basic Information
                        </h2>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Property Title <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                placeholder="e.g., 3 Bedroom House in Ho"
                                required
                                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500"
                            />
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Property Type <span className="text-red-500">*</span>
                                </label>
                                <select
                                    name="propertyType"
                                    value={formData.propertyType}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 bg-white"
                                >
                                    {PROPERTY_TYPES.map(type => (
                                        <option key={type} value={type}>{type}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Listing Type <span className="text-red-500">*</span>
                                </label>
                                <select
                                    name="listingType"
                                    value={formData.listingType}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 bg-white"
                                >
                                    {LISTING_TYPES.map(type => (
                                        <option key={type} value={type}>{type}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Price (GHS) <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">₵</span>
                                    <input
                                        type="number"
                                        name="price"
                                        value={formData.price}
                                        onChange={handleChange}
                                        placeholder="0"
                                        required
                                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Status
                                </label>
                                <select
                                    name="status"
                                    value={formData.status}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 bg-white"
                                >
                                    {PROPERTY_STATUS.map(status => (
                                        <option key={status} value={status}>{status}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                id="priceNegotiable"
                                name="priceNegotiable"
                                checked={formData.priceNegotiable}
                                onChange={handleChange}
                                className="w-4 h-4 rounded border-gray-300 text-gold-500 focus:ring-gold-500"
                            />
                            <label htmlFor="priceNegotiable" className="text-sm text-gray-700">
                                Price is negotiable
                            </label>
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <label className="block text-sm font-medium text-gray-700">
                                    Description
                                </label>
                                <button
                                    type="button"
                                    onClick={handleGenerateDescription}
                                    disabled={isGeneratingAI || !formData.title || !formData.price}
                                    className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-lg hover:from-purple-600 hover:to-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                                >
                                    {isGeneratingAI ? (
                                        <>
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                            Generating...
                                        </>
                                    ) : (
                                        <>
                                            <Sparkles className="w-4 h-4" />
                                            Generate with AI
                                        </>
                                    )}
                                </button>
                            </div>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows={5}
                                placeholder="Describe your property in detail, or click 'Generate with AI' to auto-create a professional description..."
                                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500 resize-none"
                            />
                            {!formData.title && !formData.price && (
                                <p className="text-xs text-gray-400 mt-1">
                                    Fill in title and price to enable AI generation
                                </p>
                            )}
                        </div>
                    </div>
                )}

                {/* Step 2: Location */}
                {currentStep === 2 && (
                    <div className="p-6 space-y-6">
                        <h2 className="text-lg font-semibold text-navy-900 pb-4 border-b border-gray-100">
                            Location Details
                        </h2>

                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    District <span className="text-red-500">*</span>
                                </label>
                                <select
                                    name="district"
                                    value={formData.district}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 bg-white"
                                >
                                    {VOLTA_DISTRICTS.map(district => (
                                        <option key={district} value={district}>{district}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Town/Community
                                </label>
                                <input
                                    type="text"
                                    name="town"
                                    value={formData.town}
                                    onChange={handleChange}
                                    placeholder="e.g., Sokode, Kpeve"
                                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Street Address
                            </label>
                            <input
                                type="text"
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                placeholder="e.g., Near UHAS Campus"
                                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Nearby Landmark
                            </label>
                            <input
                                type="text"
                                name="landmark"
                                value={formData.landmark}
                                onChange={handleChange}
                                placeholder="e.g., Opposite Total Filling Station"
                                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500"
                            />
                        </div>

                        {/* GPS Coordinates Section */}
                        <div className="pt-4 border-t border-gray-100">
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">
                                        GPS Coordinates
                                    </label>
                                    <p className="text-xs text-gray-500 mt-1">
                                        Helps buyers find the exact property location
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={async () => {
                                        if (!navigator.geolocation) {
                                            setError('Geolocation is not supported by your browser');
                                            return;
                                        }
                                        setIsGettingLocation(true);
                                        setError('');
                                        navigator.geolocation.getCurrentPosition(
                                            (position) => {
                                                setFormData(prev => ({
                                                    ...prev,
                                                    latitude: position.coords.latitude.toFixed(6),
                                                    longitude: position.coords.longitude.toFixed(6)
                                                }));
                                                setIsGettingLocation(false);
                                            },
                                            (err) => {
                                                setError('Unable to get location. Please enter coordinates manually.');
                                                setIsGettingLocation(false);
                                                console.error('Geolocation error:', err);
                                            },
                                            { enableHighAccuracy: true, timeout: 10000 }
                                        );
                                    }}
                                    disabled={isGettingLocation}
                                    className="flex items-center gap-2 px-4 py-2 bg-navy-900 text-white text-sm font-medium rounded-lg hover:bg-navy-800 transition-colors disabled:opacity-50"
                                >
                                    {isGettingLocation ? (
                                        <>
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                            Getting Location...
                                        </>
                                    ) : (
                                        <>
                                            <Navigation className="w-4 h-4" />
                                            Get My Location
                                        </>
                                    )}
                                </button>
                            </div>

                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Latitude
                                    </label>
                                    <input
                                        type="text"
                                        name="latitude"
                                        value={formData.latitude}
                                        onChange={handleChange}
                                        placeholder="e.g., 6.600000"
                                        className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Longitude
                                    </label>
                                    <input
                                        type="text"
                                        name="longitude"
                                        value={formData.longitude}
                                        onChange={handleChange}
                                        placeholder="e.g., 0.470000"
                                        className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500"
                                    />
                                </div>
                            </div>

                            {formData.latitude && formData.longitude && (
                                <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                                    <p className="text-sm text-green-700 flex items-center gap-2">
                                        <MapPin className="w-4 h-4" />
                                        Coordinates set: {formData.latitude}, {formData.longitude}
                                    </p>
                                    <a
                                        href={`https://www.google.com/maps?q=${formData.latitude},${formData.longitude}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-xs text-green-600 hover:text-green-800 underline mt-1 inline-block"
                                    >
                                        View on Google Maps →
                                    </a>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Step 3: Property Details */}
                {currentStep === 3 && (
                    <div className="p-6 space-y-6">
                        <h2 className="text-lg font-semibold text-navy-900 pb-4 border-b border-gray-100">
                            Property Details
                        </h2>

                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Size
                                </label>
                                <div className="flex gap-2">
                                    <input
                                        type="number"
                                        name="size"
                                        value={formData.size}
                                        onChange={handleChange}
                                        placeholder="0"
                                        className="flex-1 px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500"
                                    />
                                    <select
                                        name="sizeUnit"
                                        value={formData.sizeUnit}
                                        onChange={handleChange}
                                        className="px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 bg-white"
                                    >
                                        <option value="plots">Plots</option>
                                        <option value="acres">Acres</option>
                                        <option value="sqm">Sqm</option>
                                        <option value="sqft">Sqft</option>
                                    </select>
                                </div>
                            </div>

                            {formData.propertyType !== 'Land' && formData.propertyType !== 'Agricultural' && (
                                <>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Bedrooms
                                        </label>
                                        <input
                                            type="number"
                                            name="bedrooms"
                                            value={formData.bedrooms}
                                            onChange={handleChange}
                                            placeholder="0"
                                            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Bathrooms
                                        </label>
                                        <input
                                            type="number"
                                            name="bathrooms"
                                            value={formData.bathrooms}
                                            onChange={handleChange}
                                            placeholder="0"
                                            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500"
                                        />
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Features */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-3">
                                Features & Amenities
                            </label>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                {PROPERTY_FEATURES.map(feature => (
                                    <label
                                        key={feature}
                                        className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-colors ${formData.features.includes(feature)
                                            ? 'border-gold-500 bg-gold-50 text-gold-700'
                                            : 'border-gray-200 hover:border-gray-300'
                                            }`}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={formData.features.includes(feature)}
                                            onChange={() => handleFeatureToggle(feature)}
                                            className="hidden"
                                        />
                                        <span className="text-sm">{feature}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Documentation */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-3">
                                Documentation Available
                            </label>
                            <div className="flex flex-wrap gap-4">
                                {[
                                    { name: 'hasTitle', label: 'Land Title' },
                                    { name: 'hasSurvey', label: 'Survey Plan' },
                                    { name: 'hasIndenture', label: 'Indenture' }
                                ].map(doc => (
                                    <label
                                        key={doc.name}
                                        className={`flex items-center gap-2 px-4 py-2 rounded-lg border cursor-pointer transition-colors ${formData[doc.name as keyof typeof formData]
                                            ? 'border-green-500 bg-green-50 text-green-700'
                                            : 'border-gray-200 hover:border-gray-300'
                                            }`}
                                    >
                                        <input
                                            type="checkbox"
                                            name={doc.name}
                                            checked={formData[doc.name as keyof typeof formData] as boolean}
                                            onChange={handleChange}
                                            className="hidden"
                                        />
                                        <CheckCircle className={`w-4 h-4 ${formData[doc.name as keyof typeof formData] ? 'opacity-100' : 'opacity-30'
                                            }`} />
                                        <span className="text-sm">{doc.label}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Video URL (YouTube or Vimeo)
                            </label>
                            <input
                                type="url"
                                name="videoUrl"
                                value={formData.videoUrl}
                                onChange={handleChange}
                                placeholder="https://youtube.com/watch?v=..."
                                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500"
                            />
                        </div>
                    </div>
                )}

                {/* Step 4: Images */}
                {currentStep === 4 && (
                    <div className="p-6 space-y-6">
                        <h2 className="text-lg font-semibold text-navy-900 pb-4 border-b border-gray-100">
                            Property Images
                        </h2>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Upload Images (Max 10)
                            </label>
                            <div className="border-2 border-dashed border-gray-200 rounded-lg p-8 text-center hover:border-gold-400 transition-colors">
                                <input
                                    type="file"
                                    id="images"
                                    multiple
                                    accept="image/*"
                                    onChange={handleImageUpload}
                                    className="hidden"
                                />
                                <label htmlFor="images" className="cursor-pointer">
                                    <Upload className="w-10 h-10 text-gray-400 mx-auto mb-4" />
                                    <p className="text-gray-600 mb-2">
                                        Click to upload or drag and drop
                                    </p>
                                    <p className="text-sm text-gray-400">
                                        PNG, JPG up to 5MB each
                                    </p>
                                </label>
                            </div>
                        </div>

                        {/* Image Previews */}
                        {(existingImages.length > 0 || imagePreviews.length > 0) && (
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {existingImages.map((img, index) => (
                                    <div key={`existing-${index}`} className="relative group">
                                        <img
                                            src={`https://cdn.sanity.io/images/z8id75xx/production/${img.asset._ref.replace('image-', '').replace('-jpg', '.jpg').replace('-png', '.png').replace('-webp', '.webp')}`}
                                            alt={`Property ${index + 1}`}
                                            className="w-full h-32 object-cover rounded-lg"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => removeImage(index, true)}
                                            className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))}
                                {imagePreviews.map((preview, index) => (
                                    <div key={`new-${index}`} className="relative group">
                                        <img
                                            src={preview}
                                            alt={`New upload ${index + 1}`}
                                            className="w-full h-32 object-cover rounded-lg"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => removeImage(index, false)}
                                            className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                        <span className="absolute bottom-2 left-2 px-2 py-1 bg-gold-500 text-navy-950 text-xs font-medium rounded">
                                            New
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Floor Plans Section */}
                        <div className="pt-6 border-t border-gray-100">
                            <h3 className="text-md font-medium text-navy-900 mb-4">Floor Plans</h3>
                            <div className="border-2 border-dashed border-gray-200 rounded-lg p-6 text-center hover:border-gold-400 transition-colors bg-gray-50">
                                <input
                                    type="file"
                                    id="floorPlans"
                                    multiple
                                    accept="image/*,application/pdf"
                                    onChange={handleFloorPlanUpload}
                                    className="hidden"
                                />
                                <label htmlFor="floorPlans" className="cursor-pointer">
                                    <FileText className="w-8 h-8 text-gray-400 mx-auto mb-3" />
                                    <p className="text-gray-600 mb-1">
                                        Upload Floor Plans
                                    </p>
                                    <p className="text-xs text-gray-400">
                                        Images or PDF (Max 5)
                                    </p>
                                </label>
                            </div>

                            {/* Floor Plan Previews */}
                            {(existingFloorPlans.length > 0 || floorPlanPreviews.length > 0) && (
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                                    {existingFloorPlans.map((fp, index) => (
                                        <div key={`existing-fp-${index}`} className="relative group p-2 border rounded-lg bg-white">
                                            <div className="h-24 flex items-center justify-center bg-gray-100 rounded mb-2">
                                                {fp._type === 'file' ? <FileText className="text-gray-400" /> : (
                                                    <img
                                                        src={`https://cdn.sanity.io/images/z8id75xx/production/${fp.asset._ref.replace('image-', '').replace('-jpg', '.jpg').replace('-png', '.png').replace('-webp', '.webp')}`}
                                                        alt="Floor Plan"
                                                        className="h-full w-full object-contain"
                                                    />
                                                )}
                                            </div>
                                            <p className="text-xs truncate text-center">{fp.label || 'Floor Plan'}</p>
                                            <button
                                                type="button"
                                                onClick={() => removeFloorPlan(index, true)}
                                                className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                            >
                                                <X className="w-3 h-3" />
                                            </button>
                                        </div>
                                    ))}
                                    {floorPlanPreviews.map((preview, index) => (
                                        <div key={`new-fp-${index}`} className="relative group p-2 border rounded-lg bg-white">
                                            <div className="h-24 flex items-center justify-center bg-gray-100 rounded mb-2">
                                                {preview === 'PDF' ? <FileText className="text-gray-400" /> : (
                                                    <img
                                                        src={preview}
                                                        alt="New Floor Plan"
                                                        className="h-full w-full object-contain"
                                                    />
                                                )}
                                            </div>
                                            <p className="text-xs text-center text-gold-600 font-medium">New Upload</p>
                                            <button
                                                type="button"
                                                onClick={() => removeFloorPlan(index, false)}
                                                className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                            >
                                                <X className="w-3 h-3" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Step 5: Agent Info (Phase 1) */}
                {currentStep === 5 && (
                    <div className="p-6 space-y-6">
                        <h2 className="text-lg font-semibold text-navy-900 pb-4 border-b border-gray-100">
                            Agent Information <span className="text-sm font-normal text-gray-500">(MLS Only - Not shown publicly)</span>
                        </h2>

                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
                            <p className="text-sm text-amber-800">
                                <strong>Note:</strong> Information in this section is only visible to other MLS members and will NOT appear on the public website.
                            </p>
                        </div>

                        <div className="grid md:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Buyer Agent Commission (%)
                                </label>
                                <input
                                    type="number"
                                    name="commissionRate"
                                    value={formData.commissionRate}
                                    onChange={handleChange}
                                    placeholder="e.g., 3"
                                    min="0"
                                    max="100"
                                    step="0.5"
                                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500"
                                />
                                <p className="text-xs text-gray-400 mt-1">Commission offered to buyer's agent</p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Year Built
                                </label>
                                <input
                                    type="number"
                                    name="yearBuilt"
                                    value={formData.yearBuilt}
                                    onChange={handleChange}
                                    placeholder="e.g., 2020"
                                    min="1900"
                                    max={new Date().getFullYear()}
                                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500"
                                />
                                <p className="text-xs text-gray-400 mt-1">For buildings only</p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Virtual Tour URL
                                </label>
                                <input
                                    type="url"
                                    name="virtualTourUrl"
                                    value={formData.virtualTourUrl}
                                    onChange={handleChange}
                                    placeholder="https://my.matterport.com/..."
                                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500"
                                />
                                <p className="text-xs text-gray-400 mt-1">Matterport, iGuide, 360° tour</p>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Private Agent Remarks
                            </label>
                            <textarea
                                name="privateRemarks"
                                value={formData.privateRemarks}
                                onChange={handleChange}
                                rows={3}
                                placeholder="Internal notes for other agents (e.g., seller motivation, special circumstances, offer preferences...)"
                                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500 resize-none"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Showing Instructions
                            </label>
                            <textarea
                                name="showingInstructions"
                                value={formData.showingInstructions}
                                onChange={handleChange}
                                rows={3}
                                placeholder="How to schedule/conduct showings (e.g., 24hr notice required, call listing agent first, access code at gate...)"
                                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500 resize-none"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Lockbox / Access Information
                            </label>
                            <input
                                type="text"
                                name="lockboxInfo"
                                value={formData.lockboxInfo}
                                onChange={handleChange}
                                placeholder="e.g., Lockbox on front gate, code: 1234"
                                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500"
                            />
                            <p className="text-xs text-gray-400 mt-1">Visible only to verified MLS members</p>
                        </div>
                    </div>
                )
                }

                {/* Form Navigation */}
                <div className="p-6 border-t border-gray-100 flex items-center justify-between">
                    <button
                        type="button"
                        onClick={() => setCurrentStep(prev => Math.max(1, prev - 1))}
                        disabled={currentStep === 1}
                        className="px-4 py-2 text-gray-600 hover:text-navy-900 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Previous
                    </button>

                    <div className="flex gap-3">
                        {currentStep < 5 ? (
                            <button
                                type="button"
                                onClick={() => setCurrentStep(prev => Math.min(5, prev + 1))}
                                className="px-6 py-2.5 bg-navy-900 text-white font-medium rounded-lg hover:bg-navy-800 transition-colors"
                            >
                                Next
                            </button>
                        ) : (
                            <button
                                type="submit"
                                disabled={isSaving}
                                className="px-6 py-2.5 bg-gold-500 text-navy-950 font-semibold rounded-lg hover:bg-gold-400 transition-colors shadow-lg shadow-gold-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                            >
                                {isSaving ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <Save className="w-5 h-5" />
                                        {isEditing ? 'Update Listing' : 'Publish Listing'}
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                </div>
            </form >
        </div >
    );
}
