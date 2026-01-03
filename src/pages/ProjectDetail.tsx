import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { client, urlFor } from '../lib/sanity';
import type { Project } from '../types/index.js';
import ProjectAnalytics from '../components/ProjectAnalytics';
import {
    MapPin, Building2, CheckCircle,
    ArrowLeft, ExternalLink,
    Phone, Mail, MessageCircle, Lock, Unlock
} from 'lucide-react';

export default function ProjectDetail() {
    const { id } = useParams();
    const { user } = useAuth();
    const [project, setProject] = useState<Project | null>(null);
    const [listings, setListings] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const isDeveloper = user?.memberCategory === 'Developer' || user?.memberCategory === 'Developer-Broker';
    const isOwner = project && (project.developer as any)?._ref === user?.memberId;

    useEffect(() => {
        if (id) fetchProjectDetails();
    }, [id]);

    const fetchProjectDetails = async () => {
        try {
            // Fetch Project
            const projectQuery = `*[_type == "project" && _id == $id][0] {
                ...,
                assignedAgents[]->{_id, name, category, district, photo},
                developer->{_id, name, email, contact, whatsapp, logo}
            }`;

            const projectData = await client.fetch(projectQuery, { id });
            setProject(projectData);

            if (projectData) {
                // Fetch Related Listings
                // Developers see ALL listings for their project
                // Agents see THEIR listings for this project
                let listingsQuery = '';
                const params: any = { projectId: id };

                if (user?.memberCategory === 'Developer' && projectData.developer._id === user.memberId) {
                    listingsQuery = `*[_type == "propertyListing" && project._ref == $projectId] | order(createdAt desc) {
                        _id, title, price, status, member->{name}, createdAt, images
                    }`;
                } else {
                    listingsQuery = `*[_type == "propertyListing" && project._ref == $projectId && member._ref == $memberId] | order(createdAt desc) {
                        _id, title, price, status, createdAt, images
                    }`;
                    params.memberId = user?.memberId;
                }

                if (listingsQuery) {
                    const listingsData = await client.fetch(listingsQuery, params);
                    setListings(listingsData);
                }
            }

        } catch (error) {
            console.error('Error fetching project details:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const formatPrice = (amount: number) => {
        return new Intl.NumberFormat('en-GH', {
            style: 'currency',
            currency: 'GHS',
            minimumFractionDigits: 0
        }).format(amount);
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-gold-500 border-t-transparent"></div>
            </div>
        );
    }

    if (!project) {
        return (
            <div className="text-center py-20">
                <h2 className="text-2xl font-bold text-navy-900">Project Not Found</h2>
                <Link to="/projects" className="text-gold-600 hover:text-gold-700 font-medium">
                    Return to Projects
                </Link>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto space-y-8">
            {/* Header / Navigation */}
            <div className="flex items-center justify-between">
                <Link
                    to={isOwner ? "/projects" : "/available-projects"}
                    className="flex items-center gap-2 text-gray-600 hover:text-navy-900 transition-colors"
                >
                    <ArrowLeft className="w-5 h-5" />
                    Back to {isOwner ? "My Projects" : "Available Projects"}
                </Link>

                {!isOwner && (
                    <Link
                        to={`/listings/new?project=${project._id}`}
                        className="flex items-center gap-2 px-6 py-3 bg-gold-500 text-navy-950 font-bold rounded-xl hover:bg-gold-400 transition-colors shadow-lg shadow-gold-500/20"
                    >
                        <ExternalLink className="w-5 h-5" />
                        List Unit from This Project
                    </Link>
                )}
            </div>

            {/* Hero Section */}
            <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100">
                <div className="aspect-video w-full relative h-[400px]">
                    {project.images && project.images[0] ? (
                        <img
                            src={(urlFor(project.images[0]) as any).url()}
                            alt={project.title}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <div className="w-full h-full bg-navy-50 flex items-center justify-center">
                            <Building2 className="w-20 h-20 text-navy-200" />
                        </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 to-transparent flex items-end p-8">
                        <div className="text-white">
                            <div className="flex items-center gap-3 mb-3">
                                <span className="bg-gold-500 text-navy-950 px-3 py-1 rounded-full text-sm font-bold">
                                    {project.status}
                                </span>
                                <span className={`bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-sm font-bold flex items-center gap-1`}>
                                    {project.assignmentType === 'exclusive' ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                                    {project.assignmentType === 'exclusive' ? 'Exclusive Assignment' : 'Open Assignment'}
                                </span>
                            </div>
                            <h1 className="text-4xl font-serif font-bold mb-2">{project.title}</h1>
                            <p className="flex items-center gap-2 text-gray-300">
                                <MapPin className="w-5 h-5" />
                                {project.town}, {project.district}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="grid md:grid-cols-3 divide-y md:divide-y-0 md:divide-x border-gray-100">
                    <div className="p-6 text-center">
                        <p className="text-sm text-gray-500 mb-1">Total Units</p>
                        <p className="text-2xl font-bold text-navy-900">{project.totalUnits}</p>
                    </div>
                    <div className="p-6 text-center">
                        <p className="text-sm text-gray-500 mb-1">Available Units</p>
                        <p className="text-2xl font-bold text-green-600">{project.availableUnits}</p>
                    </div>
                    <div className="p-6 text-center">
                        <p className="text-sm text-gray-500 mb-1">Price Range</p>
                        <div className="text-xl font-bold text-navy-900">
                            {project.priceRange ? (
                                <div className="flex flex-col">
                                    <span>{formatPrice(project.priceRange.min)}</span>
                                    <span className="text-xs text-gray-400 font-normal">to</span>
                                    <span>{formatPrice(project.priceRange.max)}</span>
                                </div>
                            ) : 'Contact for Price'}
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Left Column - Details */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Analytics (Developers Only) */}
                    {isOwner && (
                        <ProjectAnalytics projectId={project._id} isDeveloper={isDeveloper} />
                    )}

                    {/* Description */}
                    <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                        <h2 className="text-2xl font-bold text-navy-900 mb-4">About Project</h2>
                        <div className="prose text-gray-600 max-w-none">
                            <p>{project.description}</p>
                        </div>
                    </div>

                    {/* Features */}
                    {project.features && project.features.length > 0 && (
                        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                            <h2 className="text-xl font-bold text-navy-900 mb-6">Features & Amenities</h2>
                            <div className="grid sm:grid-cols-2 gap-4">
                                {project.features.map((feature, i) => (
                                    <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                                        <CheckCircle className="w-5 h-5 text-gold-500" />
                                        <span className="text-navy-900">{feature}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Gallery */}
                    {project.images && project.images.length > 1 && (
                        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                            <h2 className="text-xl font-bold text-navy-900 mb-6">Project Gallery</h2>
                            <div className="grid grid-cols-2 gap-4">
                                {project.images.slice(1).map((img: any, i: number) => (
                                    <div key={i} className="aspect-video rounded-xl overflow-hidden cursor-pointer hover:opacity-90 transition-opacity">
                                        <img
                                            src={(urlFor(img) as any).width(600).height(400).url()}
                                            alt={`Gallery ${i}`}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Column - Sidebar */}
                <div className="space-y-6">
                    {/* Developer Info */}
                    {(project.developer as any) && (
                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                            <h3 className="text-lg font-bold text-navy-900 mb-6">Developer</h3>
                            <div className="flex items-center gap-4 mb-6">
                                {(project.developer as any).logo ? (
                                    <img
                                        src={(urlFor((project.developer as any).logo) as any).width(64).height(64).url()}
                                        alt=""
                                        className="w-16 h-16 rounded-full object-cover"
                                    />
                                ) : (
                                    <div className="w-16 h-16 bg-navy-100 rounded-full flex items-center justify-center text-navy-700 font-bold text-xl">
                                        {(project.developer as any).name?.charAt(0) || 'D'}
                                    </div>
                                )}
                                <div>
                                    <p className="font-bold text-navy-900">{(project.developer as any).name}</p>
                                    <p className="text-sm text-gray-500">Verified Developer</p>
                                </div>
                            </div>

                            <div className="space-y-3">
                                {(project.developer as any).contact && (
                                    <button className="w-full flex items-center justify-center gap-2 py-3 bg-navy-50 text-navy-900 rounded-xl hover:bg-navy-100 transition-colors font-medium">
                                        <Phone className="w-4 h-4" />
                                        Call Developer
                                    </button>
                                )}
                                {(project.developer as any).whatsapp && (
                                    <button className="w-full flex items-center justify-center gap-2 py-3 bg-green-50 text-green-700 rounded-xl hover:bg-green-100 transition-colors font-medium">
                                        <MessageCircle className="w-4 h-4" />
                                        WhatsApp
                                    </button>
                                )}
                                <button className="w-full flex items-center justify-center gap-2 py-3 bg-gray-50 text-gray-700 rounded-xl hover:bg-gray-100 transition-colors font-medium">
                                    <Mail className="w-4 h-4" />
                                    Send Email
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Commission Info */}
                    <div className="bg-navy-900 rounded-2xl p-6 shadow-lg text-white relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-32 bg-gold-500/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
                        <h3 className="text-lg font-bold mb-2 relative z-10">Sales Commission</h3>
                        <div className="flex items-end gap-2 mb-4 relative z-10">
                            <span className="text-4xl font-bold text-gold-500">{project.commissionRate || 0}%</span>
                            <span className="text-gray-400 mb-1">per sale</span>
                        </div>
                        <p className="text-sm text-gray-300 relative z-10">
                            Earn significant returns by marketing this project to your clients.
                        </p>
                    </div>

                    {/* Listings Tracking */}
                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                        <h3 className="text-lg font-bold text-navy-900 mb-4">
                            {isOwner ? 'Agent Listings' : 'My Listings'} <span className="text-gray-400 font-normal">({listings.length})</span>
                        </h3>

                        {listings.length === 0 ? (
                            <div className="text-center py-6 text-gray-500 text-sm">
                                {isOwner
                                    ? "No agents have listed units from this project yet."
                                    : "You haven't listed any units from this project yet."
                                }
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {listings.map(listing => (
                                    <Link
                                        key={listing._id}
                                        to={`/listings/${listing._id}`}
                                        className="flex gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors border border-transparent hover:border-gray-200"
                                    >
                                        <div className="w-16 h-16 rounded-lg bg-gray-200 overflow-hidden shrink-0">
                                            {listing.images && listing.images[0] && (
                                                <img
                                                    src={(urlFor(listing.images[0]) as any).width(100).height(100).url()}
                                                    alt=""
                                                    className="w-full h-full object-cover"
                                                />
                                            )}
                                        </div>
                                        <div>
                                            <p className="font-medium text-navy-900 line-clamp-1">{listing.title}</p>
                                            <p className="text-sm text-gold-600 font-bold">{formatPrice(listing.price)}</p>
                                            <div className="flex items-center justify-between mt-1">
                                                <span className={`text-xs px-2 py-0.5 rounded-full ${listing.status === 'Available' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                                                    }`}>
                                                    {listing.status}
                                                </span>
                                                {isOwner && listing.member && (
                                                    <span className="text-xs text-gray-500">
                                                        by {listing.member.name}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}

                        {!isOwner && (
                            <Link
                                to={`/listings/new?project=${project._id}`}
                                className="block w-full py-3 mt-4 text-center border-2 border-dashed border-gray-300 rounded-xl text-gray-600 hover:border-gold-500 hover:text-gold-600 font-medium transition-colors"
                            >
                                + Create New Listing
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
