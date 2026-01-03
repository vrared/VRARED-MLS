import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { client, urlFor } from '../lib/sanity';
import type { Project } from '../types/index.js';
import { PROJECT_STATUS } from '../types/index.js';
import { Plus, Building2, MapPin, Users, Eye, Edit, Trash2, Lock, Unlock } from 'lucide-react';

export default function ProjectsPage() {
    const { user } = useAuth();
    const [projects, setProjects] = useState<Project[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState<string>('All');

    useEffect(() => {
        if (user?.memberId) {
            fetchProjects();
        }
    }, [user?.memberId]);



    const fetchProjects = async () => {
        try {
            const query = `*[_type == "project" && developer._ref == $memberId] | order(createdAt desc) {
                _id,
                title,
                slug,
                description,
                projectType,
                status,
                district,
                town,
                totalUnits,
                availableUnits,
                priceRange,
                images,
                assignmentType,
                assignedAgents[]->{_id, name},
                commissionRate,
                createdAt
            }`;

            const result = await client.fetch(query, { memberId: user?.memberId });
            setProjects(result || []);
        } catch (error) {
            console.error('Error fetching projects:', error);
            setProjects([]);
        } finally {
            setIsLoading(false);
        }
    };

    const deleteProject = async (projectId: string) => {
        if (!confirm('Are you sure you want to delete this project? This cannot be undone.')) return;

        try {
            await client.delete(projectId);
            setProjects(projects.filter(p => p._id !== projectId));
        } catch (error) {
            console.error('Error deleting project:', error);
            alert('Failed to delete project');
        }
    };

    const filteredProjects = filterStatus === 'All'
        ? projects
        : projects.filter(p => p.status === filterStatus);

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

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-serif font-bold text-navy-900">My Projects</h1>
                    <p className="text-gray-500">Manage your development projects</p>
                </div>
                <Link
                    to="/projects/new"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-gold-500 text-navy-950 font-semibold rounded-lg hover:bg-gold-400 transition-colors"
                >
                    <Plus className="w-5 h-5" />
                    Add New Project
                </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                    <p className="text-2xl font-bold text-navy-900">{projects.length}</p>
                    <p className="text-sm text-gray-500">Total Projects</p>
                </div>
                <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                    <p className="text-2xl font-bold text-green-600">
                        {projects.filter(p => p.status === 'Ready for Sale').length}
                    </p>
                    <p className="text-sm text-gray-500">Ready for Sale</p>
                </div>
                <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                    <p className="text-2xl font-bold text-gold-600">
                        {projects.reduce((sum, p) => sum + (p.totalUnits || 0), 0)}
                    </p>
                    <p className="text-sm text-gray-500">Total Units</p>
                </div>
                <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                    <p className="text-2xl font-bold text-blue-600">
                        {projects.reduce((sum, p) => sum + (p.availableUnits || 0), 0)}
                    </p>
                    <p className="text-sm text-gray-500">Available Units</p>
                </div>
            </div>

            {/* Filters */}
            <div className="flex items-center gap-4">
                <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 bg-white"
                >
                    <option value="All">All Status</option>
                    {PROJECT_STATUS.map(status => (
                        <option key={status} value={status}>{status}</option>
                    ))}
                </select>
                <span className="text-sm text-gray-500">
                    Showing {filteredProjects.length} of {projects.length} projects
                </span>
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
                    <h3 className="text-xl font-semibold text-navy-900 mb-2">No Projects Yet</h3>
                    <p className="text-gray-500 mb-6">Create your first development project to get started</p>
                    <Link
                        to="/projects/new"
                        className="inline-flex items-center gap-2 px-6 py-3 bg-gold-500 text-navy-950 font-semibold rounded-lg hover:bg-gold-400 transition-colors"
                    >
                        <Plus className="w-5 h-5" />
                        Create Your First Project
                    </Link>
                </div>
            ) : (
                <div className="grid md:grid-cols-2 gap-6">
                    {filteredProjects.map((project) => (
                        <div
                            key={project._id}
                            className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100 hover:shadow-lg transition-shadow"
                        >
                            {/* Image */}
                            <div className="aspect-video relative">
                                {project.images && project.images[0] ? (
                                    <img
                                        src={(urlFor(project.images[0]) as any).width(600).height(340).url()}
                                        alt={project.title}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full bg-navy-50 flex items-center justify-center">
                                        <Building2 className="w-16 h-16 text-navy-200" />
                                    </div>
                                )}
                                {/* Status Badge */}
                                <div className="absolute top-3 left-3">
                                    <span className={`px-3 py-1 text-xs font-bold rounded-full ${getStatusColor(project.status)}`}>
                                        {project.status}
                                    </span>
                                </div>
                                {/* Assignment Type Badge */}
                                <div className="absolute top-3 right-3">
                                    <span className={`px-3 py-1 text-xs font-bold rounded-full flex items-center gap-1 ${project.assignmentType === 'exclusive'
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
                            </div>

                            {/* Content */}
                            <div className="p-5">
                                <h3 className="text-lg font-bold text-navy-900 mb-2">{project.title}</h3>

                                <div className="flex items-center gap-1 text-gray-500 text-sm mb-3">
                                    <MapPin className="w-4 h-4" />
                                    {project.town ? `${project.town}, ` : ''}{project.district}
                                </div>

                                <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
                                    <span className="bg-gray-100 px-2 py-1 rounded">{project.projectType}</span>
                                    {project.commissionRate && (
                                        <span className="text-gold-600 font-semibold">{project.commissionRate}% Commission</span>
                                    )}
                                </div>

                                {/* Units & Price */}
                                <div className="grid grid-cols-2 gap-4 mb-4 p-3 bg-slate-50 rounded-lg">
                                    <div>
                                        <p className="text-xs text-gray-500">Units</p>
                                        <p className="font-bold text-navy-900">
                                            {project.availableUnits || 0} / {project.totalUnits || 0}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Price Range</p>
                                        <p className="font-bold text-gold-600 text-sm">
                                            {project.priceRange ? (
                                                <>
                                                    {formatPrice(project.priceRange.min)} - {formatPrice(project.priceRange.max)}
                                                </>
                                            ) : 'Not set'}
                                        </p>
                                    </div>
                                </div>

                                {/* Assigned Agents */}
                                {project.assignmentType === 'exclusive' && project.assignedAgents && project.assignedAgents.length > 0 && (
                                    <div className="mb-4">
                                        <p className="text-xs text-gray-500 mb-1 flex items-center gap-1">
                                            <Users className="w-3 h-3" /> Assigned Agents
                                        </p>
                                        <div className="flex flex-wrap gap-1">
                                            {(project.assignedAgents as any[]).map((agent: any) => (
                                                <span key={agent._id} className="text-xs bg-purple-50 text-purple-700 px-2 py-0.5 rounded">
                                                    {agent.name}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Actions */}
                                <div className="flex items-center gap-2 pt-3 border-t border-gray-100">
                                    <Link
                                        to={`/projects/${project._id}`}
                                        className="flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium text-navy-900 hover:bg-navy-50 rounded-lg transition-colors"
                                    >
                                        <Eye className="w-4 h-4" /> View
                                    </Link>
                                    <Link
                                        to={`/projects/${project._id}/edit`}
                                        className="flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium text-gold-600 hover:bg-gold-50 rounded-lg transition-colors"
                                    >
                                        <Edit className="w-4 h-4" /> Edit
                                    </Link>
                                    <button
                                        onClick={() => deleteProject(project._id)}
                                        className="flex items-center justify-center gap-2 py-2 px-3 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
