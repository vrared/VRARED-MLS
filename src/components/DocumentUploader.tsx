import { useState, useEffect } from 'react';
import { client } from '../lib/sanity';
import { Upload, FileText, Download, Trash2, Eye, X } from 'lucide-react';

interface Document {
    _key: string;
    title: string;
    category: string;
    asset: {
        _ref: string;
        _type: string;
    };
    uploadedAt: string;
}

interface DocumentUploaderProps {
    transactionId: string;
    onDocumentsUpdate?: () => void;
}

export default function DocumentUploader({ transactionId, onDocumentsUpdate }: DocumentUploaderProps) {
    const [documents, setDocuments] = useState<Document[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isUploading, setIsUploading] = useState(false);
    const [showUploadForm, setShowUploadForm] = useState(false);

    useEffect(() => {
        fetchDocuments();
    }, [transactionId]);

    const fetchDocuments = async () => {
        setIsLoading(true);
        try {
            const query = `*[_type == "transaction" && _id == $id][0].documents`;
            const result = await client.fetch(query, { id: transactionId });
            setDocuments(result || []);
        } catch (error) {
            console.error('Error fetching documents:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (!files || files.length === 0) return;

        setIsUploading(true);
        try {
            const file = files[0];

            // For demo purposes, we'll simulate upload without actually uploading
            // In production, you'd upload to Sanity using client.assets.upload()
            alert(`File upload functionality requires Sanity asset upload implementation.\n\nFile: ${file.name}\nSize: ${(file.size / 1024).toFixed(2)} KB`);

            // Example code for actual upload (commented out):
            /*
            const asset = await client.assets.upload('file', file, {
                filename: file.name
            });

            const document = {
                _key: `doc-${Date.now()}`,
                title: file.name,
                category: 'other',
                asset: {
                    _ref: asset._id,
                    _type: 'reference'
                },
                uploadedAt: new Date().toISOString()
            };

            await writeClient
                .patch(transactionId)
                .setIfMissing({ documents: [] })
                .append('documents', [document])
                .commit();

            await fetchDocuments();
            onDocumentsUpdate?.();
            */
        } catch (error) {
            console.error('Error uploading file:', error);
            alert('Failed to upload file');
        } finally {
            setIsUploading(false);
        }
    };

    const getCategoryColor = (category: string) => {
        switch (category) {
            case 'contract': return 'bg-blue-100 text-blue-700';
            case 'disclosure': return 'bg-purple-100 text-purple-700';
            case 'inspection': return 'bg-orange-100 text-orange-700';
            case 'addendum': return 'bg-green-100 text-green-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    return (
        <div className="bg-white rounded-xl border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-navy-900">Transaction Documents</h2>
                <label className="flex items-center gap-2 px-4 py-2 bg-navy-900 text-white rounded-lg hover:bg-navy-800 cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>Upload</span>
                    <input
                        type="file"
                        onChange={handleFileUpload}
                        className="hidden"
                        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                        disabled={isUploading}
                    />
                </label>
            </div>

            {isUploading && (
                <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center gap-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                        <span className="text-blue-700">Uploading...</span>
                    </div>
                </div>
            )}

            {isLoading ? (
                <div className="text-center py-8">Loading documents...</div>
            ) : documents.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded-lg">
                    <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p className="text-gray-500 mb-2">No documents uploaded yet</p>
                    <p className="text-sm text-gray-400">Upload contracts, disclosures, inspection reports, and more</p>
                </div>
            ) : (
                <div className="space-y-2">
                    {documents.map((doc) => (
                        <div
                            key={doc._key}
                            className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                        >
                            <div className="flex items-center gap-3 flex-1">
                                <FileText className="w-5 h-5 text-gray-400" />
                                <div className="flex-1">
                                    <p className="font-medium text-navy-900">{doc.title}</p>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className={`px-2 py-0.5 rounded text-xs font-semibold ${getCategoryColor(doc.category)}`}>
                                            {doc.category}
                                        </span>
                                        <span className="text-xs text-gray-500">
                                            {new Date(doc.uploadedAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    title="View"
                                    className="p-2 text-gray-600 hover:text-navy-900 hover:bg-gray-100 rounded"
                                >
                                    <Eye className="w-4 h-4" />
                                </button>
                                <button
                                    title="Download"
                                    className="p-2 text-gray-600 hover:text-navy-900 hover:bg-gray-100 rounded"
                                >
                                    <Download className="w-4 h-4" />
                                </button>
                                <button
                                    title="Delete"
                                    className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Upload Instructions */}
            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-900 font-medium mb-1">Supported Documents:</p>
                <ul className="text-xs text-blue-700 space-y-0.5">
                    <li>• Purchase Agreement & Addendums</li>
                    <li>• Seller Disclosures</li>
                    <li>• Home Inspection Reports</li>
                    <li>• Appraisal Documents</li>
                    <li>• Title & Escrow Papers</li>
                </ul>
            </div>
        </div>
    );
}
