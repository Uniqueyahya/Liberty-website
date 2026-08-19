import React, { createContext, useContext, useState, useEffect } from 'react';
import { ProductDTO } from '@shared/types';
import { useToast } from './ToastContext';

interface WishlistContextType {
  wishlist: { items: { id: string; product: ProductDTO }[] };
  wishlistIds: string[];
  wishlistProducts: ProductDTO[];
  itemCount: number;
  toggleWishlist: (product: ProductDTO) => void;
  removeFromWishlist: (productId: string) => void;
  clearWishlist: () => void;
  isInWishlist: (productId: string) => boolean;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [wishlistProducts, setWishlistProducts] = useState<ProductDTO[]>(() => {
    try {
      const saved = localStorage.getItem('liberty_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const { success, info } = useToast();

  useEffect(() => {
    try {
      localStorage.setItem('liberty_wishlist', JSON.stringify(wishlistProducts));
    } catch {
      // ignore
    }
  }, [wishlistProducts]);

  const toggleWishlist = (product: ProductDTO) => {
    setWishlistProducts((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) {
        info(`Removed ${product.name} from wishlist`);
        return prev.filter((p) => p.id !== product.id);
      } else {
        success(`Added ${product.name} to wishlist`);
        return [...prev, product];
      }
    });
  };

  const removeFromWishlist = (productId: string) => {
    setWishlistProducts((prev) => prev.filter((p) => p.id !== productId));
  };

  const clearWishlist = () => {
    setWishlistProducts([]);
  };

  const isInWishlist = (productId: string) => {
    return wishlistProducts.some((p) => p.id === productId);
  };

  const wishlist = {
    items: wishlistProducts.map((p) => ({ id: p.id, product: p })),
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        wishlistIds: wishlistProducts.map((p) => p.id),
        wishlistProducts,
        itemCount: wishlistProducts.length,
        toggleWishlist,
        removeFromWishlist,
        clearWishlist,
        isInWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};
