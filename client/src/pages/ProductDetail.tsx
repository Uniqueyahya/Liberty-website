import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Star,
  ShoppingBag,
  Heart,
  Truck,
  ShieldCheck,
  RotateCcw,
  Check,
  ChevronRight,
} from 'lucide-react';
import { api } from '../services/api';
import { ProductDTO, ProductVariantDTO, ReviewDTO } from '@shared/types';
import { formatPrice, formatDate } from '../utils/formatters';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { WhatsAppButton } from '../components/common/WhatsAppButton';
import { ProductCard } from '../components/product/ProductCard';

export const ProductDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { addItem, isAdding } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { success, error } = useToast();

  const [product, setProduct] = useState<ProductDTO | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<ProductDTO[]>([]);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariantDTO | null>(null);
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'description' | 'specifications' | 'reviews'>('description');

  // New review form
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewTitle, setReviewTitle] = useState<string>('');
  const [reviewComment, setReviewComment] = useState<string>('');
  const [submittingReview, setSubmittingReview] = useState<boolean>(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/products/${slug}`);
        if (res.data.data?.product) {
          const prod: ProductDTO = res.data.data.product;
          setProduct(prod);
          setSelectedImage(prod.images?.[0]?.url || '');
          if (prod.variants && prod.variants.length > 0) {
            setSelectedVariant(prod.variants[0]);
          }

          // Fetch related items from same category
          if (prod.categoryId) {
            const relRes = await api.get(`/products?category=${prod.category?.slug || ''}&limit=4`);
            if (relRes.data.data?.products) {
              setRelatedProducts(relRes.data.data.products.filter((p: ProductDTO) => p.id !== prod.id));
            }
          }
        }
      } catch (err: any) {
        error(err.message || 'Failed to load product details');
      } finally {
        setLoading(false);
      }
    };
    if (slug) {
      fetchProduct();
      window.scrollTo(0, 0);
    }
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#1E40AF] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-gray-900">Product Not Found</h2>
        <p className="text-xs text-gray-500">The product you are looking for might have been moved or removed.</p>
        <Link to="/shop" className="inline-block px-5 py-2.5 bg-[#1E40AF] text-white text-xs font-bold uppercase rounded-md">
          Back to Shop
        </Link>
      </div>
    );
  }

  const isFavorited = isInWishlist(product.id);
  const currentPrice = selectedVariant ? selectedVariant.price : product.basePrice;
  const isOutOfStock = product.stockQuantity <= 0;

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addItem(product.id, quantity, selectedVariant?.id);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmittingReview(true);
      await api.post(`/products/${product.id}/reviews`, {
        rating: reviewRating,
        title: reviewTitle,
        comment: reviewComment,
      });
      success('Thank you! Your verified review has been submitted.');
      setReviewTitle('');
      setReviewComment('');
    } catch (err: any) {
      error(err.message || 'Failed to submit review. Please sign in first.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const primaryImg =
    selectedImage ||
    product.images?.[0]?.url ||
    'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=700';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-12">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-xs text-gray-500">
        <Link to="/" className="hover:text-gray-900">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/shop" className="hover:text-gray-900">Shop</Link>
        {product.category && (
          <>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link to={`/shop?category=${product.category.slug}`} className="hover:text-gray-900">
              {product.category.name}
            </Link>
          </>
        )}
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-gray-900 font-semibold truncate max-w-[200px]">{product.name}</span>
      </nav>

      {/* Main Product Showcase Card */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 sm:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Left Column: Gallery (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="aspect-square bg-[#F8F9FA] rounded-md p-6 flex items-center justify-center border border-gray-100">
              <img
                src={primaryImg}
                alt={product.name}
                className="max-h-full max-w-full object-contain"
              />
            </div>

            {/* Thumbnail Carousel */}
            {product.images && product.images.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {product.images.map((img) => (
                  <button
                    key={img.id}
                    onClick={() => setSelectedImage(img.url)}
                    className={`w-16 h-16 rounded-md border p-1 bg-white shrink-0 ${
                      selectedImage === img.url
                        ? 'border-[#1E40AF]'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <img src={img.url} alt="" className="w-full h-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Details & Actions (7 cols) */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="space-y-1">
                <span className="text-xs font-bold text-[#1E40AF] uppercase tracking-wider">
                  {product.brand} - {product.category?.name}
                </span>
                <h1 className="font-extrabold text-2xl sm:text-3xl text-gray-900 leading-tight">
                  {product.name}
                </h1>
              </div>

              {/* Rating & Stock */}
              <div className="flex items-center gap-3 text-xs text-gray-500 pb-2 border-b border-gray-100">
                <div className="flex text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.round(product.rating || 4.8)
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <span>({product.reviewCount || 14} customer reviews)</span>
                <span className="text-gray-300">|</span>
                <span className="font-mono text-gray-400">SKU: {product.sku}</span>
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-3">
                <span className="font-extrabold text-2xl sm:text-3xl text-gray-900">
                  {formatPrice(currentPrice)}
                </span>
                {product.compareAtPrice && product.compareAtPrice > currentPrice && (
                  <span className="text-sm text-gray-400 line-through">
                    {formatPrice(product.compareAtPrice)}
                  </span>
                )}
                {isOutOfStock && (
                  <span className="px-2 py-0.5 bg-gray-800 text-white text-xs font-bold rounded">
                    OUT OF STOCK
                  </span>
                )}
              </div>

              <p className="text-xs text-gray-600 leading-relaxed">
                {product.shortDescription || product.description}
              </p>

              {/* Variant Selector */}
              {product.variants && product.variants.length > 0 && (
                <div className="space-y-2 pt-2">
                  <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider">
                    Select Option / Model:
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedVariant(v)}
                        className={`px-4 py-2 rounded-md text-xs font-bold border transition-colors ${
                          selectedVariant?.id === v.id
                            ? 'border-[#1E40AF] bg-blue-50 text-[#1E40AF]'
                            : 'border-gray-200 text-gray-700 hover:border-gray-300'
                        }`}
                      >
                        {v.title}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity & Add to Cart */}
              <div className="space-y-3 pt-4 border-t border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="flex items-center border border-gray-200 rounded-md">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-3 py-2.5 text-gray-600 hover:bg-gray-100 text-xs font-bold"
                    >
                      -
                    </button>
                    <span className="px-4 text-xs font-bold text-gray-900">{quantity}</span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="px-3 py-2.5 text-gray-600 hover:bg-gray-100 text-xs font-bold"
                    >
                      +
                    </button>
                  </div>

                  <button
                    onClick={handleAddToCart}
                    disabled={isOutOfStock || isAdding}
                    className="flex-1 py-3 px-6 rounded-md bg-[#1E40AF] hover:bg-[#1E3A8A] text-white font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2 disabled:bg-gray-200 disabled:text-gray-400"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>{isOutOfStock ? 'Sold Out' : 'Add to Shopping Bag'}</span>
                  </button>

                  <button
                    onClick={() => toggleWishlist(product)}
                    className={`p-3 rounded-md border transition-colors ${
                      isFavorited
                        ? 'border-red-200 text-red-500 bg-red-50'
                        : 'border-gray-200 text-gray-400 hover:text-red-500'
                    }`}
                    aria-label="Save to wishlist"
                  >
                    <Heart className={`w-4 h-4 ${isFavorited ? 'fill-red-500' : ''}`} />
                  </button>
                </div>

                {/* Direct WhatsApp Action */}
                <WhatsAppButton
                  isFloating={false}
                  phone="2348031234567"
                  message={`Hello Liberty Electronics, I would like to inquire/order: ${product.name} (SKU: ${product.sku})`}
                  className="w-full"
                />
              </div>
            </div>

            {/* Guarantees List */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-gray-100 text-xs text-gray-600">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#1E40AF] shrink-0" />
                <span>Nationwide Nigerian Delivery</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#1E40AF] shrink-0" />
                <span>100% Authentic Products</span>
              </div>
              <div className="flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-[#1E40AF] shrink-0" />
                <span>7-Day Return Policy</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Product Information Tabs */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 sm:p-8 space-y-6">
        <div className="flex border-b border-gray-200 gap-6">
          <button
            onClick={() => setActiveTab('description')}
            className={`pb-3 text-xs font-bold uppercase tracking-wider transition-colors border-b-2 ${
              activeTab === 'description'
                ? 'border-[#1E40AF] text-[#1E40AF]'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            Product Description
          </button>
          <button
            onClick={() => setActiveTab('specifications')}
            className={`pb-3 text-xs font-bold uppercase tracking-wider transition-colors border-b-2 ${
              activeTab === 'specifications'
                ? 'border-[#1E40AF] text-[#1E40AF]'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            Technical Specifications
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`pb-3 text-xs font-bold uppercase tracking-wider transition-colors border-b-2 ${
              activeTab === 'reviews'
                ? 'border-[#1E40AF] text-[#1E40AF]'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            Verified Reviews ({product.reviews?.length || 0})
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'description' && (
          <div className="text-xs text-gray-700 leading-relaxed space-y-3 max-w-3xl">
            <p>{product.description}</p>
          </div>
        )}

        {activeTab === 'specifications' && (
          <div className="max-w-2xl">
            <table className="w-full text-xs text-left">
              <tbody className="divide-y divide-gray-100 border border-gray-200 rounded">
                {product.specifications && Object.entries(product.specifications).length > 0 ? (
                  Object.entries(product.specifications).map(([key, val]) => (
                    <tr key={key} className="hover:bg-gray-50">
                      <td className="p-3 font-semibold text-gray-600 w-1/3 bg-gray-50">{key}</td>
                      <td className="p-3 text-gray-900">{val}</td>
                    </tr>
                  ))
                ) : (
                  <>
                    <tr className="hover:bg-gray-50">
                      <td className="p-3 font-semibold text-gray-600 w-1/3 bg-gray-50">Brand</td>
                      <td className="p-3 text-gray-900">{product.brand}</td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="p-3 font-semibold text-gray-600 w-1/3 bg-gray-50">Category</td>
                      <td className="p-3 text-gray-900">{product.category?.name}</td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="p-3 font-semibold text-gray-600 w-1/3 bg-gray-50">Warranty</td>
                      <td className="p-3 text-gray-900">12 Months Official Liberty Warranty</td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="space-y-8 max-w-3xl">
            {/* Reviews List */}
            <div className="space-y-4">
              {product.reviews && product.reviews.length > 0 ? (
                product.reviews.map((rev: ReviewDTO) => (
                  <div key={rev.id} className="p-4 rounded-md border border-gray-100 bg-[#F9FAFB] space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-900">{rev.user?.firstName || 'Verified Customer'}</span>
                        <span className="text-gray-400">- {formatDate(rev.createdAt)}</span>
                      </div>
                      <div className="flex text-amber-400">
                        {[...Array(rev.rating)].map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-amber-400" />
                        ))}
                      </div>
                    </div>
                    {rev.title && <p className="font-bold text-xs text-gray-800">{rev.title}</p>}
                    <p className="text-xs text-gray-600">{rev.comment}</p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-gray-500">No reviews yet for this product. Be the first to leave a review!</p>
              )}
            </div>

            {/* Leave a Review Form */}
            <form onSubmit={handleReviewSubmit} className="space-y-4 pt-4 border-t border-gray-200">
              <h3 className="font-bold text-sm text-gray-900">Write a Review</h3>

              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-gray-700">Your Rating:</span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-1 text-amber-400"
                    >
                      <Star className={`w-4 h-4 ${star <= reviewRating ? 'fill-amber-400' : 'text-gray-300'}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Headline</label>
                <input
                  type="text"
                  required
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="e.g. Excellent build quality and fast charging"
                  className="w-full text-xs p-2.5 rounded-md border border-gray-200 focus:outline-none focus:border-[#1E40AF]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Your Review</label>
                <textarea
                  rows={3}
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Write your experience with this product..."
                  className="w-full text-xs p-2.5 rounded-md border border-gray-200 focus:outline-none focus:border-[#1E40AF]"
                />
              </div>

              <button
                type="submit"
                disabled={submittingReview}
                className="px-5 py-2 rounded-md bg-[#1E40AF] text-white font-bold text-xs uppercase"
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="space-y-6">
          <div className="pb-3 border-b border-gray-200">
            <h2 className="font-extrabold text-lg text-gray-900">
              Related Accessories
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
