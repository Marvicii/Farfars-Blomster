import React, { createContext, useContext, useState, useEffect } from "react";

// Create React Context for global cart state management
const CartContext = createContext();

/**
 * CartProvider - Manages global shopping cart state
 * Persists cart to localStorage and provides methods to manipulate cart
 */
export const CartProvider = ({ children }) => {
  // State: cart items array, total number of items, total price
  const [cart, setCart] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPrice, setTotalPrice] = useState(0);

  // Effect 1: Load cart from localStorage on component mount
  // Prevents cart data loss on page refresh
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedCart = localStorage.getItem("cart");
      if (savedCart) {
        try {
          setCart(JSON.parse(savedCart));
        } catch (err) {
          console.error("Failed to load cart:", err);
        }
      }
    }
  }, []);

  // Effect 2: Sync cart to localStorage and recalculate totals whenever cart changes
  // This runs after every cart modification
  useEffect(() => {
    // Persist cart to localStorage for persistence across sessions
    if (typeof window !== "undefined") {
      localStorage.setItem("cart", JSON.stringify(cart));
    }

    // Calculate total items - sum of all quantities
    const items = cart.reduce((sum, item) => sum + item.quantity, 0);

    // Calculate total price - sum of (price × quantity) for all items
    const price = cart.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    // Update state with calculated totals
    setTotalItems(items);
    setTotalPrice(parseFloat(price.toFixed(2)));
  }, [cart]);

  /**
   * addToCart - Add or merge product into cart
   * If product already exists, increases quantity instead of duplicating
   */
  const addToCart = (product) => {
    setCart((prevCart) => {
      // Check if product already in cart
      const existingItem = prevCart.find((item) => item.id === product.id);

      if (existingItem) {
        // Product exists: increase its quantity and ensure multiplePurchase is set
        return prevCart.map((item) =>
          item.id === product.id
            ? {
                ...item,
                quantity: item.quantity + (product.quantity || 1),
                multiplePurchase:
                  product.multiplePurchase !== undefined
                    ? product.multiplePurchase
                    : item.multiplePurchase || false,
              }
            : item
        );
      } else {
        // Product new: add it as new cart item with all provided fields
        return [
          ...prevCart,
          {
            id: product.id,
            name: product.name,
            price: parseFloat(product.price),
            quantity: product.quantity || 1,
            image_url: product.image_url,
            customerNotes: product.customerNotes || "", // Save customer notes
            selectedAddOns: product.selectedAddOns || [], // Save selected add-ons
            multiplePurchase: product.multiplePurchase || false, // Save if multiple purchases allowed
          },
        ];
      }
    });
  };

  /**
   * removeFromCart - Remove product from cart by ID
   */
  const removeFromCart = (productId) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== productId));
  };

  /**
   * updateQuantity - Change quantity of item
   * If quantity ≤ 0, removes the item from cart
   */
  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      // Remove item if quantity becomes invalid
      removeFromCart(productId);
    } else {
      // Update quantity for the item
      setCart((prevCart) =>
        prevCart.map((item) =>
          item.id === productId ? { ...item, quantity } : item
        )
      );
    }
  };

  /**
   * updateNotes - Update customer notes for a cart item
   */
  const updateNotes = (productId, notes) => {
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.id === productId ? { ...item, customerNotes: notes } : item
      )
    );
  };

  /**
   * clearCart - Empty entire cart (useful for post-checkout)
   */
  const clearCart = () => {
    setCart([]);
  };

  // Package all cart functions and state into context value object
  const value = {
    cart,
    totalItems,
    totalPrice,
    addToCart,
    removeFromCart,
    updateQuantity,
    updateNotes,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

/**
 * useCart - Custom hook to access cart context
 * Must be used within CartProvider component
 */
export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }
  return context;
};
