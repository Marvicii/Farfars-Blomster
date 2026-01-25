import React from "react";
import { renderHook, act } from "@testing-library/react";
import { CartProvider, useCart } from "../../context/CartContext";

// Mock localStorage
const localStorageMock = (() => {
  let store = {};
  return {
    getItem: jest.fn((key) => store[key] || null),
    setItem: jest.fn((key, value) => {
      store[key] = value.toString();
    }),
    removeItem: jest.fn((key) => {
      delete store[key];
    }),
    clear: jest.fn(() => {
      store = {};
    }),
  };
})();

Object.defineProperty(window, "localStorage", {
  value: localStorageMock,
});

// Helper to render hook with CartProvider wrapper
const wrapper = ({ children }) => <CartProvider>{children}</CartProvider>;

describe("CartContext", () => {
  beforeEach(() => {
    // Clear localStorage and reset mocks before each test
    localStorageMock.clear();
    jest.clearAllMocks();
  });

  describe("Initialization", () => {
    it("should initialize with empty cart", () => {
      const { result } = renderHook(() => useCart(), { wrapper });

      expect(result.current.cart).toEqual([]);
      expect(result.current.totalItems).toBe(0);
      expect(result.current.totalPrice).toBe(0);
    });

    it("should load cart from localStorage on mount", () => {
      const savedCart = [
        {
          id: 1,
          name: "Rose Bouquet",
          price: 299.99,
          quantity: 2,
          image_url: "rose.jpg",
          customerNotes: "",
          selectedAddOns: [],
          multiplePurchase: true,
        },
      ];
      localStorageMock.setItem("cart", JSON.stringify(savedCart));

      const { result } = renderHook(() => useCart(), { wrapper });

      expect(result.current.cart).toEqual(savedCart);
      expect(result.current.totalItems).toBe(2);
      expect(result.current.totalPrice).toBe(599.98);
    });

    it("should handle corrupt localStorage data gracefully", () => {
      localStorageMock.setItem("cart", "invalid-json{[}");
      const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();

      const { result } = renderHook(() => useCart(), { wrapper });

      expect(result.current.cart).toEqual([]);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        "Failed to load cart:",
        expect.any(SyntaxError)
      );

      consoleErrorSpy.mockRestore();
    });
  });

  describe("addToCart", () => {
    it("should add new product to empty cart", () => {
      const { result } = renderHook(() => useCart(), { wrapper });

      const product = {
        id: 1,
        name: "Tulip Arrangement",
        price: 149.5,
        quantity: 1,
        image_url: "tulip.jpg",
        customerNotes: "No card",
        selectedAddOns: ["ribbon"],
        multiplePurchase: true,
      };

      act(() => {
        result.current.addToCart(product);
      });

      expect(result.current.cart).toHaveLength(1);
      expect(result.current.cart[0]).toEqual({
        id: 1,
        name: "Tulip Arrangement",
        price: 149.5,
        quantity: 1,
        image_url: "tulip.jpg",
        customerNotes: "No card",
        selectedAddOns: ["ribbon"],
        multiplePurchase: true,
      });
      expect(result.current.totalItems).toBe(1);
      expect(result.current.totalPrice).toBe(149.5);
    });

    it("should add multiple different products", () => {
      const { result } = renderHook(() => useCart(), { wrapper });

      const product1 = {
        id: 1,
        name: "Roses",
        price: 100,
        quantity: 1,
        image_url: "rose.jpg",
      };

      const product2 = {
        id: 2,
        name: "Lilies",
        price: 150,
        quantity: 2,
        image_url: "lily.jpg",
      };

      act(() => {
        result.current.addToCart(product1);
        result.current.addToCart(product2);
      });

      expect(result.current.cart).toHaveLength(2);
      expect(result.current.totalItems).toBe(3);
      expect(result.current.totalPrice).toBe(400);
    });

    it("should merge quantity when adding existing product", () => {
      const { result } = renderHook(() => useCart(), { wrapper });

      const product = {
        id: 1,
        name: "Sunflowers",
        price: 75.25,
        quantity: 2,
        image_url: "sunflower.jpg",
        multiplePurchase: true,
      };

      act(() => {
        result.current.addToCart(product);
        result.current.addToCart({ ...product, quantity: 3 });
      });

      expect(result.current.cart).toHaveLength(1);
      expect(result.current.cart[0].quantity).toBe(5);
      expect(result.current.totalItems).toBe(5);
      expect(result.current.totalPrice).toBe(376.25);
    });

    it("should handle product without quantity (defaults to 1)", () => {
      const { result } = renderHook(() => useCart(), { wrapper });

      const product = {
        id: 1,
        name: "Orchid",
        price: 200,
        image_url: "orchid.jpg",
      };

      act(() => {
        result.current.addToCart(product);
      });

      expect(result.current.cart[0].quantity).toBe(1);
      expect(result.current.totalItems).toBe(1);
    });

    it("should preserve customerNotes and selectedAddOns when adding new product", () => {
      const { result } = renderHook(() => useCart(), { wrapper });

      const product = {
        id: 1,
        name: "Mixed Bouquet",
        price: 120,
        quantity: 1,
        image_url: "mixed.jpg",
        customerNotes: "Happy Birthday!",
        selectedAddOns: ["card", "vase"],
        multiplePurchase: false,
      };

      act(() => {
        result.current.addToCart(product);
      });

      expect(result.current.cart[0].customerNotes).toBe("Happy Birthday!");
      expect(result.current.cart[0].selectedAddOns).toEqual(["card", "vase"]);
      expect(result.current.cart[0].multiplePurchase).toBe(false);
    });

    it("should update multiplePurchase flag when adding to existing item", () => {
      const { result } = renderHook(() => useCart(), { wrapper });

      const product = {
        id: 1,
        name: "Carnations",
        price: 50,
        quantity: 1,
        image_url: "carnation.jpg",
        multiplePurchase: false,
      };

      act(() => {
        result.current.addToCart(product);
        result.current.addToCart({ ...product, multiplePurchase: true });
      });

      expect(result.current.cart[0].multiplePurchase).toBe(true);
      expect(result.current.cart[0].quantity).toBe(2);
    });
  });

  describe("removeFromCart", () => {
    it("should remove product by id", () => {
      const { result } = renderHook(() => useCart(), { wrapper });

      const product1 = {
        id: 1,
        name: "Product 1",
        price: 100,
        quantity: 1,
        image_url: "p1.jpg",
      };
      const product2 = {
        id: 2,
        name: "Product 2",
        price: 150,
        quantity: 1,
        image_url: "p2.jpg",
      };

      act(() => {
        result.current.addToCart(product1);
        result.current.addToCart(product2);
      });

      expect(result.current.cart).toHaveLength(2);

      act(() => {
        result.current.removeFromCart(1);
      });

      expect(result.current.cart).toHaveLength(1);
      expect(result.current.cart[0].id).toBe(2);
      expect(result.current.totalItems).toBe(1);
      expect(result.current.totalPrice).toBe(150);
    });

    it("should handle removing non-existent product gracefully", () => {
      const { result } = renderHook(() => useCart(), { wrapper });

      const product = {
        id: 1,
        name: "Product 1",
        price: 100,
        quantity: 1,
        image_url: "p1.jpg",
      };

      act(() => {
        result.current.addToCart(product);
        result.current.removeFromCart(999); // Non-existent id
      });

      expect(result.current.cart).toHaveLength(1);
      expect(result.current.cart[0].id).toBe(1);
    });

    it("should recalculate totals after removal", () => {
      const { result } = renderHook(() => useCart(), { wrapper });

      const product1 = {
        id: 1,
        name: "Product 1",
        price: 100,
        quantity: 2,
        image_url: "p1.jpg",
      };
      const product2 = {
        id: 2,
        name: "Product 2",
        price: 50,
        quantity: 3,
        image_url: "p2.jpg",
      };

      act(() => {
        result.current.addToCart(product1);
        result.current.addToCart(product2);
      });

      expect(result.current.totalItems).toBe(5);
      expect(result.current.totalPrice).toBe(350);

      act(() => {
        result.current.removeFromCart(1);
      });

      expect(result.current.totalItems).toBe(3);
      expect(result.current.totalPrice).toBe(150);
    });
  });

  describe("updateQuantity", () => {
    it("should update product quantity", () => {
      const { result } = renderHook(() => useCart(), { wrapper });

      const product = {
        id: 1,
        name: "Daisies",
        price: 60,
        quantity: 1,
        image_url: "daisy.jpg",
      };

      act(() => {
        result.current.addToCart(product);
      });

      expect(result.current.cart[0].quantity).toBe(1);

      act(() => {
        result.current.updateQuantity(1, 5);
      });

      expect(result.current.cart[0].quantity).toBe(5);
      expect(result.current.totalItems).toBe(5);
      expect(result.current.totalPrice).toBe(300);
    });

    it("should remove product when quantity set to 0", () => {
      const { result } = renderHook(() => useCart(), { wrapper });

      const product = {
        id: 1,
        name: "Peonies",
        price: 120,
        quantity: 3,
        image_url: "peony.jpg",
      };

      act(() => {
        result.current.addToCart(product);
      });

      expect(result.current.cart).toHaveLength(1);

      act(() => {
        result.current.updateQuantity(1, 0);
      });

      expect(result.current.cart).toHaveLength(0);
      expect(result.current.totalItems).toBe(0);
      expect(result.current.totalPrice).toBe(0);
    });

    it("should remove product when quantity set to negative", () => {
      const { result } = renderHook(() => useCart(), { wrapper });

      const product = {
        id: 1,
        name: "Hydrangeas",
        price: 85,
        quantity: 2,
        image_url: "hydrangea.jpg",
      };

      act(() => {
        result.current.addToCart(product);
      });

      act(() => {
        result.current.updateQuantity(1, -5);
      });

      expect(result.current.cart).toHaveLength(0);
    });

    it("should not affect other products when updating quantity", () => {
      const { result } = renderHook(() => useCart(), { wrapper });

      const product1 = {
        id: 1,
        name: "Product 1",
        price: 100,
        quantity: 2,
        image_url: "p1.jpg",
      };
      const product2 = {
        id: 2,
        name: "Product 2",
        price: 50,
        quantity: 3,
        image_url: "p2.jpg",
      };

      act(() => {
        result.current.addToCart(product1);
        result.current.addToCart(product2);
      });

      act(() => {
        result.current.updateQuantity(1, 10);
      });

      expect(result.current.cart[0].quantity).toBe(10);
      expect(result.current.cart[1].quantity).toBe(3);
      expect(result.current.totalItems).toBe(13);
    });
  });

  describe("updateNotes", () => {
    it("should update customer notes for a product", () => {
      const { result } = renderHook(() => useCart(), { wrapper });

      const product = {
        id: 1,
        name: "Roses",
        price: 100,
        quantity: 1,
        image_url: "rose.jpg",
        customerNotes: "",
      };

      act(() => {
        result.current.addToCart(product);
      });

      expect(result.current.cart[0].customerNotes).toBe("");

      act(() => {
        result.current.updateNotes(1, "Please deliver before noon");
      });

      expect(result.current.cart[0].customerNotes).toBe(
        "Please deliver before noon"
      );
    });

    it("should not affect other products when updating notes", () => {
      const { result } = renderHook(() => useCart(), { wrapper });

      const product1 = {
        id: 1,
        name: "Product 1",
        price: 100,
        quantity: 1,
        image_url: "p1.jpg",
        customerNotes: "Note 1",
      };
      const product2 = {
        id: 2,
        name: "Product 2",
        price: 50,
        quantity: 1,
        image_url: "p2.jpg",
        customerNotes: "Note 2",
      };

      act(() => {
        result.current.addToCart(product1);
        result.current.addToCart(product2);
      });

      act(() => {
        result.current.updateNotes(1, "Updated note");
      });

      expect(result.current.cart[0].customerNotes).toBe("Updated note");
      expect(result.current.cart[1].customerNotes).toBe("Note 2");
    });

    it("should handle updating notes for non-existent product gracefully", () => {
      const { result } = renderHook(() => useCart(), { wrapper });

      const product = {
        id: 1,
        name: "Product 1",
        price: 100,
        quantity: 1,
        image_url: "p1.jpg",
        customerNotes: "Original",
      };

      act(() => {
        result.current.addToCart(product);
        result.current.updateNotes(999, "Should not apply");
      });

      expect(result.current.cart[0].customerNotes).toBe("Original");
    });
  });

  describe("clearCart", () => {
    it("should remove all products from cart", () => {
      const { result } = renderHook(() => useCart(), { wrapper });

      const product1 = {
        id: 1,
        name: "Product 1",
        price: 100,
        quantity: 2,
        image_url: "p1.jpg",
      };
      const product2 = {
        id: 2,
        name: "Product 2",
        price: 50,
        quantity: 3,
        image_url: "p2.jpg",
      };

      act(() => {
        result.current.addToCart(product1);
        result.current.addToCart(product2);
      });

      expect(result.current.cart).toHaveLength(2);

      act(() => {
        result.current.clearCart();
      });

      expect(result.current.cart).toEqual([]);
      expect(result.current.totalItems).toBe(0);
      expect(result.current.totalPrice).toBe(0);
    });

    it("should persist empty cart to localStorage", () => {
      const { result } = renderHook(() => useCart(), { wrapper });

      const product = {
        id: 1,
        name: "Product 1",
        price: 100,
        quantity: 1,
        image_url: "p1.jpg",
      };

      act(() => {
        result.current.addToCart(product);
      });

      act(() => {
        result.current.clearCart();
      });

      expect(localStorageMock.setItem).toHaveBeenCalledWith("cart", "[]");
    });
  });

  describe("localStorage persistence", () => {
    it("should save cart to localStorage when adding product", () => {
      const { result } = renderHook(() => useCart(), { wrapper });

      const product = {
        id: 1,
        name: "Violets",
        price: 45,
        quantity: 1,
        image_url: "violet.jpg",
      };

      act(() => {
        result.current.addToCart(product);
      });

      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        "cart",
        expect.stringContaining('"name":"Violets"')
      );
    });

    it("should save cart to localStorage when removing product", () => {
      const { result } = renderHook(() => useCart(), { wrapper });

      const product = {
        id: 1,
        name: "Product 1",
        price: 100,
        quantity: 1,
        image_url: "p1.jpg",
      };

      act(() => {
        result.current.addToCart(product);
        jest.clearAllMocks();
        result.current.removeFromCart(1);
      });

      expect(localStorageMock.setItem).toHaveBeenCalledWith("cart", "[]");
    });

    it("should save cart to localStorage when updating quantity", () => {
      const { result } = renderHook(() => useCart(), { wrapper });

      const product = {
        id: 1,
        name: "Product 1",
        price: 100,
        quantity: 1,
        image_url: "p1.jpg",
      };

      act(() => {
        result.current.addToCart(product);
        jest.clearAllMocks();
        result.current.updateQuantity(1, 5);
      });

      expect(localStorageMock.setItem).toHaveBeenCalled();
    });
  });

  describe("Price calculations", () => {
    it("should correctly calculate total with decimal prices", () => {
      const { result } = renderHook(() => useCart(), { wrapper });

      const product1 = {
        id: 1,
        name: "Product 1",
        price: 19.99,
        quantity: 3,
        image_url: "p1.jpg",
      };
      const product2 = {
        id: 2,
        name: "Product 2",
        price: 15.5,
        quantity: 2,
        image_url: "p2.jpg",
      };

      act(() => {
        result.current.addToCart(product1);
        result.current.addToCart(product2);
      });

      // 19.99 * 3 + 15.50 * 2 = 59.97 + 31.00 = 90.97
      expect(result.current.totalPrice).toBe(90.97);
    });

    it("should round total price to 2 decimal places", () => {
      const { result } = renderHook(() => useCart(), { wrapper });

      const product = {
        id: 1,
        name: "Product 1",
        price: 10.333,
        quantity: 3,
        image_url: "p1.jpg",
      };

      act(() => {
        result.current.addToCart(product);
      });

      // 10.333 * 3 = 30.999, should round to 31.00
      expect(result.current.totalPrice).toBe(31.0);
    });

    it("should handle price as string and convert to number", () => {
      const { result } = renderHook(() => useCart(), { wrapper });

      const product = {
        id: 1,
        name: "Product 1",
        price: "125.75",
        quantity: 2,
        image_url: "p1.jpg",
      };

      act(() => {
        result.current.addToCart(product);
      });

      expect(result.current.totalPrice).toBe(251.5);
    });
  });

  describe("useCart hook", () => {
    it("should throw error when used outside CartProvider", () => {
      // Suppress console.error for this test
      const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();

      expect(() => {
        renderHook(() => useCart());
      }).toThrow("useCart must be used within CartProvider");

      consoleErrorSpy.mockRestore();
    });
  });

  describe("Edge cases", () => {
    it("should handle rapid successive additions", () => {
      const { result } = renderHook(() => useCart(), { wrapper });

      const product = {
        id: 1,
        name: "Rapid Product",
        price: 50,
        quantity: 1,
        image_url: "rapid.jpg",
      };

      act(() => {
        result.current.addToCart(product);
        result.current.addToCart(product);
        result.current.addToCart(product);
      });

      expect(result.current.cart[0].quantity).toBe(3);
      expect(result.current.totalItems).toBe(3);
    });

    it("should handle updating quantity then removing product", () => {
      const { result } = renderHook(() => useCart(), { wrapper });

      const product = {
        id: 1,
        name: "Product 1",
        price: 100,
        quantity: 1,
        image_url: "p1.jpg",
      };

      act(() => {
        result.current.addToCart(product);
        result.current.updateQuantity(1, 10);
        result.current.removeFromCart(1);
      });

      expect(result.current.cart).toHaveLength(0);
      expect(result.current.totalPrice).toBe(0);
    });

    it("should preserve all product data through cart operations", () => {
      const { result } = renderHook(() => useCart(), { wrapper });

      const product = {
        id: 1,
        name: "Complex Product",
        price: 199.99,
        quantity: 1,
        image_url: "complex.jpg",
        customerNotes: "Handle with care",
        selectedAddOns: ["gift-wrap", "card", "express-delivery"],
        multiplePurchase: true,
      };

      act(() => {
        result.current.addToCart(product);
        result.current.updateQuantity(1, 3);
        result.current.updateNotes(1, "Updated: Handle with extreme care");
      });

      const cartItem = result.current.cart[0];
      expect(cartItem.id).toBe(1);
      expect(cartItem.name).toBe("Complex Product");
      expect(cartItem.price).toBe(199.99);
      expect(cartItem.quantity).toBe(3);
      expect(cartItem.image_url).toBe("complex.jpg");
      expect(cartItem.customerNotes).toBe("Updated: Handle with extreme care");
      expect(cartItem.selectedAddOns).toEqual([
        "gift-wrap",
        "card",
        "express-delivery",
      ]);
      expect(cartItem.multiplePurchase).toBe(true);
    });
  });
});
