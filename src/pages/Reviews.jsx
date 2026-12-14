import { useState, useEffect } from 'react';
import apiClient from '../api/client';

export default function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [loadError, setLoadError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [filterRating, setFilterRating] = useState('all');

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/api/reviews');
      setReviews(response.data.reviews || []);
    } catch (error) {
      setLoadError(true);
      console.error('Error fetching reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (reviewId, productName) => {
    if (window.confirm(`Delete review for ${productName}?`)) {
      try {
        await apiClient.delete(`/api/reviews/${reviewId}`);
        fetchReviews();
      } catch (error) {
        console.error('Error deleting review:', error);
        alert('Failed to delete review');
      }
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const renderStars = (rating) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <span key={star} className={star <= rating ? 'text-white' : 'text-gray-600'}>
            ★
          </span>
        ))}
      </div>
    );
  };

  const filteredReviews = filterRating === 'all' 
    ? reviews 
    : reviews.filter(review => review.rating === parseInt(filterRating));

  if (loadError) return (
    <div className="min-h-screen bg-black text-white">
      <main className="p-8" role="alert">Couldn’t load reviews. <button className="underline" onClick={() => window.location.reload()}>Try again</button></main>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white">
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="p-4 md:p-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <h1 className="text-3xl font-bold">Product Reviews</h1>
          <select
            value={filterRating}
            onChange={(e) => setFilterRating(e.target.value)}
            className="px-4 py-2 bg-[#1a1a1a] border border-gray-700 rounded text-white focus:outline-none focus:border-white"
          >
            <option value="all">All Ratings</option>
            <option value="5">5 Stars</option>
            <option value="4">4 Stars</option>
            <option value="3">3 Stars</option>
            <option value="2">2 Stars</option>
            <option value="1">1 Star</option>
          </select>
        </div>

        <div className="bg-[#1a1a1a] rounded-lg overflow-hidden">
          {filteredReviews.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              No reviews found
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-900">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Product</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Customer</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Rating</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Comment</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {filteredReviews.map((review) => (
                    <tr key={review.id} className="hover:bg-gray-900">
                      <td className="px-6 py-4 font-medium">{review.productName}</td>
                      <td className="px-6 py-4 text-sm text-gray-400">{review.customerName}</td>
                      <td className="px-6 py-4">{renderStars(review.rating)}</td>
                      <td className="px-6 py-4">
                        <div className="max-w-xs text-sm text-gray-300">
                          {review.comment}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-400 whitespace-nowrap">{formatDate(review.createdAt)}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => handleDelete(review.id, review.productName)}
                          className="px-3 py-1 bg-white hover:bg-gray-200 text-black text-sm rounded font-medium"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
