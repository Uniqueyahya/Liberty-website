import React, { useState, useEffect } from 'react';
import { Star } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/formatters';

export const AdminReviewsPage: React.FC = () => {
  const { success, error } = useToast();
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/reviews');
      if (res.data.data?.reviews) {
        setReviews(res.data.data.reviews);
      }
    } catch (err: any) {
      error(err.message || 'Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleToggleApproval = async (id: string) => {
    try {
      await api.put(`/admin/reviews/${id}/approval`, {});
      success('Review status updated');
      fetchReviews();
    } catch (err: any) {
      error(err.message || 'Failed to update review');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-extrabold text-2xl text-gray-900">
          Reviews Moderation ({reviews.length})
        </h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Moderate verified buyer ratings and feedback
        </p>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-gray-50 text-gray-500 uppercase font-bold border-b border-gray-200">
                <th className="p-3.5">Product</th>
                <th className="p-3.5">Reviewer</th>
                <th className="p-3.5">Rating</th>
                <th className="p-3.5">Comment</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-400">
                    Loading reviews...
                  </td>
                </tr>
              ) : reviews.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-500">
                    No customer reviews found.
                  </td>
                </tr>
              ) : (
                reviews.map((rev) => (
                  <tr key={rev.id} className="hover:bg-gray-50">
                    <td className="p-3.5 font-bold text-gray-900 max-w-[140px] truncate">
                      {rev.product?.name}
                    </td>
                    <td className="p-3.5">
                      <p className="font-bold text-gray-800">{rev.user?.firstName} {rev.user?.lastName}</p>
                      <p className="text-gray-400 text-[10px]">{rev.user?.email}</p>
                    </td>
                    <td className="p-3.5">
                      <div className="flex text-amber-400">
                        {[...Array(rev.rating || 5)].map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-amber-400" />
                        ))}
                      </div>
                    </td>
                    <td className="p-3.5 max-w-sm">
                      <p className="font-bold text-gray-900">{rev.title}</p>
                      <p className="text-gray-500 text-[11px] line-clamp-2">{rev.comment}</p>
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`px-2 py-0.5 rounded font-bold text-[10px] uppercase ${
                          rev.isApproved
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-500'
                        }`}
                      >
                        {rev.isApproved ? 'Approved' : 'Hidden'}
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      <button
                        onClick={() => handleToggleApproval(rev.id)}
                        className="px-3 py-1 rounded border border-gray-300 hover:bg-gray-50 text-xs font-bold text-gray-700"
                      >
                        {rev.isApproved ? 'Hide' : 'Approve'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
