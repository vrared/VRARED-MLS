import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { client, urlFor } from '../lib/sanity';
import type { Project } from '../types/index.js';
import { PROJECT_STATUS, VOLTA_DISTRICTS } from '../types/index.js';
import { Building2, MapPin, ExternalLink, Lock, Unlock, Phone, MessageCircle } from 'lucide-react';

export default function AvailableProjectsPage() {
    const { user } = useAuth();
    const [projects, setProjects] = useState<Project[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState<string>('Ready for Sale');
    const [filterDistrict, setFilterDistrict] = useState<string>('All');
    const [filterType, setFilterType] = useState<string>('All');

    useEffect(() => {
        fetchProjects();
    }, [user?.memberId]);

    const fetchProjects = async () => {
        try {
            // Fetch all projects that are:
            // 1. Open assignment type (any agent can list)
            // 2. OR Exclusive but current user is in assigned agents
            const query = `*[_type == "project" && status != "Sold Out"] | order(createdAt desc) {
                _id,
                title,
                slug,
                description,
                projectType,
                status,
                district,
                town,
                address,
                totalUnits,
                availableUnits,
                priceRange,
                images,
                features,
                assignmentType,
                assignedAgents[]->{_id, name},
                commissionRate,
                createdAt,
                developer->{
                    _id,
                    name,
                    logo,
                    contact,
                    whatsapp,
                    email
                }
            }`;

            const result = await client.fetch(query);

            // Filter projects based on assignment type
            const accessibleProjects = result.filter((project: any) => {
                if (project.assignmentType === 'open') return true;
                if (project.assignmentType === 'exclusive') {
                    // Check if current user is in assigned agents
                    return project.assignedAgents?.some((agent: any) => agent._id === user?.memberId);
                }
                return true;
            });

            setProjects(accessibleProjects);
        } catch (error) {
            console.error('Error fetching projects:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const filteredProjects = projects.filter(p => {
        if (filterStatus !== 'All' && p.status !== filterStatus) return false;
        if (filterDistrict !== 'All' && p.district !== filterDistrict) return false;
        if (filterType !== 'All' && p.projectType !== filterType) return false;
        return true;
    });

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('en-GH', {
            style: 'currency',
            currency: 'GHS',
            minimumFractionDigits: 0
        }).format(price);
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Ready for Sale': return 'bg-green-100 text-green-700';
            case 'Under Construction': return 'bg-yellow-100 text-yellow-700';
            case 'Planning': return 'bg-blue-100 text-blue-700';
            case 'Sold Out': return 'bg-gray-100 text-gray-700';
            default: return 'bg-gray-100 text-gray-600';
        }
    };

    const contactDeveloper = (project: any, method: 'call' | 'whatsapp') => {
        const developer = project.developer;
        if (!developer) return;

        if (method === 'call' && developer.contact) {
            window.open(`tel:${developer.contact}`, '_self');
        } else if (method === 'whatsapp' && (developer.whatsapp || developer.contact)) {
            const phone = developer.whatsapp || developer.contact;
            const cleanPhone = phone.replace(/\D/g, '');
            const message = `Hi, I'm a VRARED agent interested in marketing your project "${project.title}". My name is ${user?.memberName}.`;
            window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`, '_blank');
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-serif font-bold text-navy-900">Available Projects</h1>
                    <p className="text-gray-500">Browse development projects to list and sell</p>
                </div>
            </div>

            {/* Info Banner */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                    <p className="font-medium text-blue-900">How it works</p>
                    <p className="text-sm text-blue-700">
                        Browse projects from VRARED developers. Contact the developer to get marketing materials and mandate.
                        Then create property listings from their inventory to earn commission on sales.
                    </p>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                <div className="flex flex-wrap items-center gap-4">
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 bg-white text-sm"
                    >
                        <option value="All">All Status</option>
                        {PROJECT_STATUS.map(status => (
                            <option key={status} value={status}>{status}</option>
                        ))}
                    </select>

                    <select
                        value={filterDistrict}
                        onChange={(e) => setFilterDistrict(e.target.value)}
                        className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 bg-white text-sm"
                    >
                        <option value="All">All Districts</option>
                        {VOLTA_DISTRICTS.map(district => (
                            <option key={district} value={district}>{district}</option>
                        ))}
                    </select>

                    <select
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                        className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 bg-white text-sm"
                    >
                        <option value="All">All Types</option>
                        <option value="Residential Estate">Residential Estate</option>
                        <option value="Commercial Complex">Commercial Complex</option>
                        <option value="Land Subdivision">Land Subdivision</option>
                        <option value="Mixed-Use Development">Mixed-Use Development</option>
                        <option value="Apartment Building">Apartment Building</option>
                    </select>

                    <span className="text-sm text-gray-500 ml-auto">
                        {filteredProjects.length} projects available
                    </span>
                </div>
            </div>

            {/* Projects Grid */}
            {isLoading ? (
                <div className="flex items-center justify-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-gold-500 border-t-transparent"></div>
                </div>
            ) : filteredProjects.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
                    <div className="w-20 h-20 mx-auto mb-6 bg-navy-50 rounded-full flex items-center justify-center">
                        <Building2 className="w-10 h-10 text-navy-300" />
                    </div>
                    <h3 className="text-xl font-semibold text-navy-900 mb-2">No Projects Available</h3>
                    <p className="text-gray-500">Check back later for new development projects</p>
                </div>
            ) : (
                <div className="grid lg:grid-cols-2 gap-6">
                    {filteredProjects.map((project) => (
                        <div
                            key={project._id}
                            className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100"
                        >
                            {/* Header with Image */}
                            <div className="flex">
                                {/* Image */}
                                <div className="w-48 shrink-0">
                                    {project.images && project.images[0] ? (
                                        <img
                                            src={(urlFor(project.images[0]) as any).width(200).height(200).url()}
                                            alt={project.title}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full bg-navy-50 flex items-center justify-center min-h-[150px]">
                                            <Building2 className="w-12 h-12 text-navy-200" />
                                        </div>
                                    )}
                                </div>

                                {/* Content */}
                                <div className="flex-1 p-4">
                                    {/* Badges */}
                                    <div className="flex flex-wrap gap-2 mb-2">
                                        <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${getStatusColor(project.status)}`}>
                                            {project.status}
                                        </span>
                                        <span className={`px-2 py-0.5 text-xs font-bold rounded-full flex items-center gap-1 ${project.assignmentType === 'exclusive'
                                            ? 'bg-purple-100 text-purple-700'
                                            : 'bg-green-100 text-green-700'
                                            }`}>
                                            {project.assignmentType === 'exclusive' ? (
                                                <><Lock className="w-3 h-3" /> Exclusive</>
                                            ) : (
                                                <><Unlock className="w-3 h-3" /> Open</>
                                            )}
                                        </span>
                                    </div>

                                    <h3 className="text-lg font-bold text-navy-900 mb-1">{project.title}</h3>

                                    <div className="flex items-center gap-1 text-gray-500 text-sm mb-2">
                                        <MapPin className="w-4 h-4" />
                                        {project.town ? `${project.town}, ` : ''}{project.district}
                                    </div>

                                    <p className="text-sm text-gray-600 bg-gray-50 px-2 py-1 rounded inline-block">
                                        {project.projectType}
                                    </p>
                                </div>
                            </div>

                            {/* Details */}
                            <div className="px-4 py-3 border-t border-gray-100">
                                <div className="grid grid-cols-3 gap-4 text-center">
                                    <div>
                                        <p className="text-lg font-bold text-navy-900">
                                            {project.availableUnits || '-'} / {project.totalUnits || '-'}
                                        </p>
                                        <p className="text-xs text-gray-500">Units Available</p>
                                    </div>
                                    <div>
                                        <p className="text-lg font-bold text-gold-600">
                                            {project.commissionRate ? `${project.commissionRate}%` : '-'}
                                        </p>
                                        <p className="text-xs text-gray-500">Commission</p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-navy-900">
                                            {project.priceRange ? (
                                                <>
                                                    {formatPrice(project.priceRange.min)}
                                                    <br />
                                                    <span className="text-gray-500 font-normal">to</span> {formatPrice(project.priceRange.max)}
                                                </>
                                            ) : '-'}
                                        </p>
                                        <p className="text-xs text-gray-500">Price Range</p>
                                    </div>
                                </div>
                            </div>

                            {/* Description */}
                            {project.description && (
                                <div className="px-4 py-3 border-t border-gray-100">
                                    <p className="text-sm text-gray-600 line-clamp-2">{project.description}</p>
                                </div>
                            )}

                            {/* Features */}
                            {project.features && project.features.length > 0 && (
                                <div className="px-4 py-3 border-t border-gray-100">
                                    <div className="flex flex-wrap gap-2">
                                        {project.features.slice(0, 5).map((feature, i) => (
                                            <span key={i} className="text-xs bg-navy-50 text-navy-700 px-2 py-1 rounded">
                                                {feature}
                                            </span>
                                        ))}
                                        {project.features.length > 5 && (
                                            <span className="text-xs text-gray-500">+{project.features.length - 5} more</span>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Developer & Actions */}
                            <div className="px-4 py-3 border-t border-gray-100 bg-slate-50">
                                <div className="flex items-center justify-between">
                                    {/* Developer Info */}
                                    <div className="flex items-center gap-2">
                                        {(project.developer as any)?.logo ? (
                                            <img
                                                src={(urlFor((project.developer as any).logo) as any).width(32).height(32).url()}
                                                alt=""
                                                className="w-8 h-8 rounded-full object-cover"
                                            />
                                        ) : (
                                            <div className="w-8 h-8 rounded-full bg-navy-200 flex items-center justify-center">
                                                <span className="text-navy-700 text-xs font-bold">
                                                    {(project.developer as any)?.name?.charAt(0) || 'D'}
                                                </span>
                                            </div>
                                        )}
                                        <div>
                                            <p className="text-sm font-medium text-navy-900">{(project.developer as any)?.name}</p>
                                            <p className="text-xs text-gray-500">Developer</p>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex items-center gap-2">
                                        {((project.developer as any)?.contact || (project.developer as any)?.whatsapp) && (
                                            <>
                                                <button
                                                    onClick={() => contactDeveloper(project, 'call')}
                                                    className="p-2 text-navy-600 hover:bg-navy-100 rounded-lg transition-colors"
                                                    title="Call Developer"
                                                >
                                                    <Phone className="w-5 h-5" />
                                                </button>
                                                <button
                                                    onClick={() => contactDeveloper(project, 'whatsapp')}
                                                    className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                                    title="WhatsApp Developer"
                                                >
                                                    <MessageCircle className="w-5 h-5" />
                                                </button>
                                            </>
                                        )}
                                        <Link
                                            to={`/listings/new?project=${project._id}`}
                                            className="flex items-center gap-1 px-3 py-2 bg-gold-500 text-navy-950 text-sm font-bold rounded-lg hover:bg-gold-400 transition-colors"
                                        >
                                            <ExternalLink className="w-4 h-4" />
                                            List Unit
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
