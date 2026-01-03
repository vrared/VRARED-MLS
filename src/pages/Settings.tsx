import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { client, writeClient } from '../lib/sanity';
import {
    User,
    Lock,
    Bell,
    Save,
    Loader2,
    CheckCircle,
    AlertCircle,
    Key,
    Code,
    Copy,
    RefreshCw
} from 'lucide-react';

export default function SettingsPage() {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('profile');
    const [isLoading, setIsLoading] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    const [profileData, setProfileData] = useState({
        name: '',
        description: '',
        contact: '',
        email: '',
        website: '',
        whatsapp: ''
    });

    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const [apiKey, setApiKey] = useState('');
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        document.title = 'Settings | VRARED MLS';
        fetchMemberData();
    }, [user]);

    const fetchMemberData = async () => {
        if (!user) return;

        try {
            const query = `*[_type == "member" && _id == $memberId][0]`;
            const member = await client.fetch(query, { memberId: user.memberId });

            if (member) {
                setProfileData({
                    name: member.name || '',
                    description: member.description || '',
                    contact: member.contact || '',
                    email: member.email || '',
                    website: member.website || '',
                    whatsapp: member.whatsapp || ''
                });
                setApiKey(member.apiKey || '');
            }
        } catch (error) {
            console.error('Error fetching member data:', error);
        }
    };

    const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setProfileData(prev => ({ ...prev, [name]: value }));
    };

    const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setPasswordData(prev => ({ ...prev, [name]: value }));
    };

    const handleProfileSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        setSuccess('');

        try {
            await writeClient.patch(user!.memberId).set(profileData).commit();
            setSuccess('Profile updated successfully!');
            setTimeout(() => setSuccess(''), 3000);
        } catch (error) {
            console.error('Error updating profile:', error);
            setError('Failed to update profile. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handlePasswordSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        setSuccess('');

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setError('New passwords do not match');
            setIsLoading(false);
            return;
        }

        if (passwordData.newPassword.length < 8) {
            setError('Password must be at least 8 characters');
            setIsLoading(false);
            return;
        }

        try {
            // In production, this would update the MLS credentials
            // For demo, we'll just show success
            setSuccess('Password updated successfully!');
            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
            setTimeout(() => setSuccess(''), 3000);
        } catch (error) {
            console.error('Error updating password:', error);
            setError('Failed to update password. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const generateApiKey = async () => {
        setIsLoading(true);
        setError('');
        setSuccess('');

        try {
            // Generate a secure random API key
            const newKey = 'vra_' + Array.from(crypto.getRandomValues(new Uint8Array(24)))
                .map(b => b.toString(16).padStart(2, '0'))
                .join('');

            await writeClient.patch(user!.memberId).set({ apiKey: newKey }).commit();
            setApiKey(newKey);
            setSuccess('API key generated successfully!');
            setTimeout(() => setSuccess(''), 3000);
        } catch (error) {
            console.error('Error generating API key:', error);
            setError('Failed to generate API key. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const copyApiKey = () => {
        navigator.clipboard.writeText(apiKey);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const tabs = [
        { id: 'profile', label: 'Profile', icon: User },
        { id: 'security', label: 'Security', icon: Lock },
        { id: 'api', label: 'API Access', icon: Code },
        { id: 'notifications', label: 'Notifications', icon: Bell }
    ];

    return (
        <div className="p-4 lg:p-8 max-w-4xl mx-auto">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-2xl lg:text-3xl font-serif font-bold text-navy-900">Settings</h1>
                <p className="text-gray-600 mt-1">Manage your account and preferences</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium whitespace-nowrap transition-colors ${activeTab === tab.id
                            ? 'bg-navy-900 text-white'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                    >
                        <tab.icon className="w-4 h-4" />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Success/Error Messages */}
            {success && (
                <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    {success}
                </div>
            )}
            {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5" />
                    {error}
                </div>
            )}

            {/* Profile Tab */}
            {activeTab === 'profile' && (
                <form onSubmit={handleProfileSave} className="bg-white rounded-xl border border-gray-100 shadow-sm">
                    <div className="p-6 border-b border-gray-100">
                        <h2 className="text-lg font-semibold text-navy-900">Company Profile</h2>
                        <p className="text-sm text-gray-500 mt-1">
                            This information will be displayed on your listings
                        </p>
                    </div>

                    <div className="p-6 space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Company Name
                            </label>
                            <input
                                type="text"
                                name="name"
                                value={profileData.name}
                                onChange={handleProfileChange}
                                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Description
                            </label>
                            <textarea
                                name="description"
                                value={profileData.description}
                                onChange={handleProfileChange}
                                rows={4}
                                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500 resize-none"
                            />
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Phone Number
                                </label>
                                <input
                                    type="tel"
                                    name="contact"
                                    value={profileData.contact}
                                    onChange={handleProfileChange}
                                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    WhatsApp Number
                                </label>
                                <input
                                    type="tel"
                                    name="whatsapp"
                                    value={profileData.whatsapp}
                                    onChange={handleProfileChange}
                                    placeholder="233500000000"
                                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500"
                                />
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Email Address
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    value={profileData.email}
                                    onChange={handleProfileChange}
                                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Website
                                </label>
                                <input
                                    type="url"
                                    name="website"
                                    value={profileData.website}
                                    onChange={handleProfileChange}
                                    placeholder="https://"
                                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="p-6 border-t border-gray-100 flex justify-end">
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="px-6 py-2.5 bg-gold-500 text-navy-950 font-semibold rounded-lg hover:bg-gold-400 transition-colors shadow-lg shadow-gold-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Save className="w-5 h-5" />
                                    Save Changes
                                </>
                            )}
                        </button>
                    </div>
                </form>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
                <form onSubmit={handlePasswordSave} className="bg-white rounded-xl border border-gray-100 shadow-sm">
                    <div className="p-6 border-b border-gray-100">
                        <h2 className="text-lg font-semibold text-navy-900">Change Password</h2>
                        <p className="text-sm text-gray-500 mt-1">
                            Update your MLS portal password
                        </p>
                    </div>

                    <div className="p-6 space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Current Password
                            </label>
                            <input
                                type="password"
                                name="currentPassword"
                                value={passwordData.currentPassword}
                                onChange={handlePasswordChange}
                                required
                                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                New Password
                            </label>
                            <input
                                type="password"
                                name="newPassword"
                                value={passwordData.newPassword}
                                onChange={handlePasswordChange}
                                required
                                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Confirm New Password
                            </label>
                            <input
                                type="password"
                                name="confirmPassword"
                                value={passwordData.confirmPassword}
                                onChange={handlePasswordChange}
                                required
                                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500"
                            />
                        </div>
                    </div>

                    <div className="p-6 border-t border-gray-100 flex justify-end">
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="px-6 py-2.5 bg-gold-500 text-navy-950 font-semibold rounded-lg hover:bg-gold-400 transition-colors shadow-lg shadow-gold-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Updating...
                                </>
                            ) : (
                                <>
                                    <Lock className="w-5 h-5" />
                                    Update Password
                                </>
                            )}
                        </button>
                    </div>
                </form>
            )}

            {/* API Access Tab */}
            {activeTab === 'api' && (
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
                    <div className="p-6 border-b border-gray-100">
                        <h2 className="text-lg font-semibold text-navy-900 flex items-center gap-2">
                            <Key className="w-5 h-5 text-gold-500" />
                            API Access
                        </h2>
                        <p className="text-sm text-gray-500 mt-1">
                            Use your API key to access VRARED MLS programmatically
                        </p>
                    </div>

                    <div className="p-6 space-y-6">
                        {!apiKey ? (
                            <div className="text-center py-8">
                                <Key className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                                <h3 className="text-lg font-semibold text-gray-700 mb-2">No API Key Generated</h3>
                                <p className="text-gray-500 mb-6">
                                    Generate an API key to access the VRARED MLS API
                                </p>
                                <button
                                    onClick={generateApiKey}
                                    disabled={isLoading}
                                    className="px-6 py-3 bg-gold-500 text-navy-950 font-semibold rounded-lg hover:bg-gold-400 transition-colors shadow-lg shadow-gold-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 mx-auto"
                                >
                                    {isLoading ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            Generating...
                                        </>
                                    ) : (
                                        <>
                                            <Key className="w-5 h-5" />
                                            Generate API Key
                                        </>
                                    )}
                                </button>
                            </div>
                        ) : (
                            <>
                                {/* API Key Display */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Your API Key
                                    </label>
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={apiKey}
                                            readOnly
                                            className="flex-1 px-4 py-3 border border-gray-200 rounded-lg bg-gray-50 font-mono text-sm"
                                        />
                                        <button
                                            onClick={copyApiKey}
                                            className="px-4 py-3 bg-gray-100 border border-gray-200 rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-2"
                                        >
                                            {copied ? (
                                                <>
                                                    <CheckCircle className="w-4 h-4 text-green-600" />
                                                    Copied!
                                                </>
                                            ) : (
                                                <>
                                                    <Copy className="w-4 h-4" />
                                                    Copy
                                                </>
                                            )}
                                        </button>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-2">
                                        Keep this key secure. Do not share it publicly.
                                    </p>
                                </div>

                                {/* Regenerate Key */}
                                <div className="flex items-center justify-between p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                                    <div>
                                        <h4 className="font-medium text-yellow-800">Regenerate API Key</h4>
                                        <p className="text-sm text-yellow-700 mt-1">
                                            This will invalidate your current key. Update your integrations after regenerating.
                                        </p>
                                    </div>
                                    <button
                                        onClick={generateApiKey}
                                        disabled={isLoading}
                                        className="px-4 py-2 bg-yellow-600 text-white font-medium rounded-lg hover:bg-yellow-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 whitespace-nowrap"
                                    >
                                        {isLoading ? (
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                        ) : (
                                            <RefreshCw className="w-4 h-4" />
                                        )}
                                        Regenerate
                                    </button>
                                </div>

                                {/* Usage Example */}
                                <div>
                                    <h4 className="font-semibold text-navy-900 mb-3">Usage Example</h4>
                                    <div className="bg-navy-950 text-green-400 p-4 rounded-lg overflow-x-auto">
                                        <pre className="text-sm">
                                            {`// Fetch listings
fetch('https://mls.vrared.com/api/listings', {
  headers: {
    'X-API-Key': '${apiKey}'
  }
})
  .then(res => res.json())
  .then(data => console.log(data));`}
                                        </pre>
                                    </div>
                                </div>

                                {/* API Documentation Link */}
                                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                    <p className="text-sm text-blue-900">
                                        <strong>Need help?</strong> Visit the{' '}
                                        <a href="/api-documentation" className="underline font-medium">
                                            API Documentation
                                        </a>{' '}
                                        for endpoints, parameters, and examples.
                                    </p>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
                    <div className="p-6 border-b border-gray-100">
                        <h2 className="text-lg font-semibold text-navy-900">Notification Preferences</h2>
                        <p className="text-sm text-gray-500 mt-1">
                            Choose how you want to be notified
                        </p>
                    </div>

                    <div className="p-6 space-y-4">
                        {[
                            { id: 'email_inquiries', label: 'Email me when I receive a new inquiry', default: true },
                            { id: 'email_weekly', label: 'Weekly summary of listing performance', default: true },
                            { id: 'email_tips', label: 'Tips and best practices for listings', default: false },
                            { id: 'email_news', label: 'VRARED news and announcements', default: true }
                        ].map(item => (
                            <label
                                key={item.id}
                                className="flex items-center justify-between p-4 rounded-lg border border-gray-200 hover:border-gray-300 cursor-pointer transition-colors"
                            >
                                <span className="text-gray-700">{item.label}</span>
                                <input
                                    type="checkbox"
                                    defaultChecked={item.default}
                                    className="w-5 h-5 rounded border-gray-300 text-gold-500 focus:ring-gold-500"
                                />
                            </label>
                        ))}
                    </div>

                    <div className="p-6 border-t border-gray-100 flex justify-end">
                        <button
                            type="button"
                            className="px-6 py-2.5 bg-gold-500 text-navy-950 font-semibold rounded-lg hover:bg-gold-400 transition-colors shadow-lg shadow-gold-500/20 flex items-center gap-2"
                        >
                            <Save className="w-5 h-5" />
                            Save Preferences
                        </button>
                    </div>
                </div>
            )}

            {/* Danger Zone */}
            <div className="mt-8 bg-red-50 rounded-xl border border-red-200 p-6">
                <h3 className="text-lg font-semibold text-red-700 mb-2">Danger Zone</h3>
                <p className="text-sm text-red-600 mb-4">
                    Once you deactivate your account, all your listings will be hidden from the public.
                </p>
                <button
                    onClick={() => {
                        if (window.confirm('Are you sure you want to deactivate your account? This action cannot be undone immediately and you will need to contact support to reactivate.')) {
                            // In a real app, this would call an API
                            alert('Deactivation request sent. Please contact support to complete the process.');
                        }
                    }}
                    className="px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition-colors"
                >
                    Deactivate Account
                </button>
            </div>
        </div>
    );
}
