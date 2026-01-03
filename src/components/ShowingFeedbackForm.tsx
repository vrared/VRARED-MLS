import { useState } from 'react';
import { writeClient } from '../lib/sanity';
import {
    Star,
    Send,
    X
} from 'lucide-react';

interface ShowingFeedbackFormProps {
    showingId: string;
    listingTitle: string;
    onClose: () => void;
    onSuccess: () => void;
}

export default function ShowingFeedbackForm({
    showingId,
    listingTitle,
    onClose,
    onSuccess
}: ShowingFeedbackFormProps) {
    const [overallRating, setOverallRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [priceOpinion, setPriceOpinion] = useState('');
    const [conditionRating, setConditionRating] = useState('');
    const [interestLevel, setInterestLevel] = useState('');
    const [comments, setComments] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async () => {
        if (!overallRating) {
            alert('Please provide an overall rating');
            return;
        }

        setIsSubmitting(true);
        try {
            await writeClient.create({
                _type: 'showingFeedback',
                showing: {
                    _type: 'reference',
                    _ref: showingId
                },
                overallRating,
                priceOpinion: priceOpinion || undefined,
                conditionRating: conditionRating || undefined,
                interestLevel: interestLevel || undefined,
                comments: comments || undefined,
                submittedAt: new Date().toISOString()
            });

            // Update showing status to Completed
            await writeClient.patch(showingId)
                .set({ status: 'Completed' })
                .commit();

            onSuccess();
        } catch (error) {
            console.error('Error submitting feedback:', error);
            alert('Failed to submit feedback. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const priceOptions = ['Too High', 'Fair', 'Good Value', 'Great Deal'];
    const conditionOptions = ['Poor', 'Fair', 'Good', 'Excellent'];
    const interestOptions = ['Not Interested', 'Somewhat Interested', 'Very Interested', 'Making Offer'];

    return (
        <div className="fixed inset-0 bg-black/50 z-[2000] flex items-center justify-center p-4">
            <div className="bg-white rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
                <div className="sticky top-0 bg-white border-b border-gray-100 p-4 flex items-center justify-between">
                    <h3 className="text-lg font-serif font-bold text-navy-900">Showing Feedback</h3>
                    <button
                        onClick={onClose}
                        className="p-1 text-gray-400 hover:text-gray-600 rounded"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    <div className="text-center">
                        <p className="text-sm text-gray-500 mb-1">Providing feedback for</p>
                        <p className="font-medium text-navy-900">{listingTitle}</p>
                    </div>

                    {/* Overall Rating */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Overall Rating *
                        </label>
                        <div className="flex justify-center gap-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    onMouseEnter={() => setHoverRating(star)}
                                    onMouseLeave={() => setHoverRating(0)}
                                    onClick={() => setOverallRating(star)}
                                    className="p-1 transition-transform hover:scale-110"
                                >
                                    <Star
                                        className={`w-8 h-8 ${star <= (hoverRating || overallRating)
                                            ? 'fill-gold-400 text-gold-400'
                                            : 'text-gray-300'
                                            }`}
                                    />
                                </button>
                            ))}
                        </div>
                        <p className="text-center text-sm text-gray-500 mt-1">
                            {overallRating === 1 && 'Poor'}
                            {overallRating === 2 && 'Below Average'}
                            {overallRating === 3 && 'Average'}
                            {overallRating === 4 && 'Good'}
                            {overallRating === 5 && 'Excellent'}
                        </p>
                    </div>

                    {/* Price Opinion */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Price Opinion
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                            {priceOptions.map((option) => (
                                <button
                                    key={option}
                                    onClick={() => setPriceOpinion(option)}
                                    className={`px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${priceOpinion === option
                                        ? 'border-gold-500 bg-gold-50 text-gold-700'
                                        : 'border-gray-200 text-gray-600 hover:border-gray-300'
                                        }`}
                                >
                                    {option}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Property Condition */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Property Condition
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                            {conditionOptions.map((option) => (
                                <button
                                    key={option}
                                    onClick={() => setConditionRating(option)}
                                    className={`px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${conditionRating === option
                                        ? 'border-gold-500 bg-gold-50 text-gold-700'
                                        : 'border-gray-200 text-gray-600 hover:border-gray-300'
                                        }`}
                                >
                                    {option}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Interest Level */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Client Interest Level
                        </label>
                        <div className="space-y-2">
                            {interestOptions.map((option) => (
                                <button
                                    key={option}
                                    onClick={() => setInterestLevel(option)}
                                    className={`w-full px-3 py-2 rounded-lg border text-sm font-medium text-left transition-colors ${interestLevel === option
                                        ? option === 'Making Offer'
                                            ? 'border-green-500 bg-green-50 text-green-700'
                                            : 'border-gold-500 bg-gold-50 text-gold-700'
                                        : 'border-gray-200 text-gray-600 hover:border-gray-300'
                                        }`}
                                >
                                    {option}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Comments */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Additional Comments
                        </label>
                        <textarea
                            value={comments}
                            onChange={(e) => setComments(e.target.value)}
                            placeholder="Share any additional observations or client feedback..."
                            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 h-24 resize-none"
                        />
                    </div>
                </div>

                <div className="sticky bottom-0 bg-white border-t border-gray-100 p-4">
                    <button
                        onClick={handleSubmit}
                        disabled={isSubmitting || !overallRating}
                        className="w-full flex items-center justify-center gap-2 py-3 bg-gold-500 text-navy-950 font-semibold rounded-lg hover:bg-gold-400 transition-colors disabled:opacity-50"
                    >
                        <Send className="w-4 h-4" />
                        {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
                    </button>
                </div>
            </div>
        </div>
    );
}
