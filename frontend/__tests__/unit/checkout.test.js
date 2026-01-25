import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { useRouter } from "next/router";
import Checkout from "../../pages/checkout";
import { useCart } from "../../context/CartContext";

// Mock Next.js router
jest.mock("next/router", () => ({
  useRouter: jest.fn(),
}));

// Mock CartContext
jest.mock("../../context/CartContext", () => ({
  useCart: jest.fn(),
}));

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

// Mock fetch
global.fetch = jest.fn();

describe("Checkout Page", () => {
  let mockRouter;
  let mockCart;
  let mockClearCart;

  beforeEach(() => {
    // Clear all mocks
    jest.clearAllMocks();
    localStorageMock.clear();
    global.fetch.mockClear();

    // Setup router mock
    mockRouter = {
      push: jest.fn(),
      pathname: "/checkout",
    };
    useRouter.mockReturnValue(mockRouter);

    // Setup cart mock
    mockClearCart = jest.fn();
    mockCart = {
      cart: [
        {
          id: 1,
          name: "Rose Bouquet",
          price: 299.99,
          quantity: 2,
          image_url: "rose.jpg",
          customerNotes: "Handle with care",
          selectedAddOns: [],
          multiplePurchase: true,
        },
      ],
      totalPrice: 599.98,
      clearCart: mockClearCart,
    };
    useCart.mockReturnValue(mockCart);

    // Mock window.scrollTo
    window.scrollTo = jest.fn();
  });

  describe("Form Initialization", () => {
    it("should load saved form data from localStorage on mount", () => {
      const savedData = {
        email: "test@example.com",
        phoneNumber: "12345678",
        fornavn: "Anders",
        efternavn: "Jensen",
        deliveryDate: "2026-02-01",
        isDelivery: true,
        address: "Test Street 123",
        townName: "Copenhagen",
        postalCode: "1000",
      };

      localStorageMock.setItem("checkoutFormData", JSON.stringify(savedData));

      render(<Checkout />);

      // Check customer info is loaded
      expect(screen.getByText("Anders Jensen")).toBeInTheDocument();
      expect(screen.getByText("test@example.com")).toBeInTheDocument();
      expect(screen.getByText("12345678")).toBeInTheDocument();
    });

    it("should handle missing localStorage data gracefully", () => {
      // Don't set anything in localStorage
      localStorageMock.getItem.mockReturnValueOnce(null);

      render(<Checkout />);

      // Should render without crashing
      expect(screen.getByText("Betalingsoplysninger")).toBeInTheDocument();
    });

    it("should handle corrupt localStorage data gracefully", () => {
      localStorageMock.setItem("checkoutFormData", "invalid-json{[}");
      const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();

      render(<Checkout />);

      // Should render without crashing
      expect(screen.getByText("Betalingsoplysninger")).toBeInTheDocument();
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        "Failed to load form data:",
        expect.any(SyntaxError)
      );

      consoleErrorSpy.mockRestore();
    });

    it("should auto-fill cardholder name from customer name", () => {
      const savedData = {
        fornavn: "Marie",
        efternavn: "Nielsen",
        email: "marie@example.com",
        phoneNumber: "87654321",
        deliveryDate: "2026-02-15",
        isDelivery: false,
      };

      localStorageMock.setItem("checkoutFormData", JSON.stringify(savedData));

      render(<Checkout />);

      // Cardholder name should be auto-filled
      const cardholderInput = screen.getByLabelText(/Kortholders navn/i);
      expect(cardholderInput.value).toBe("Marie Nielsen");
    });
  });

  describe("Payment Form Validation", () => {
    it("should require all payment fields", () => {
      render(<Checkout />);

      const cardholderInput = screen.getByLabelText(/Kortholders navn/i);
      const cardNumberInput = screen.getByLabelText(/Kortnummer/i);
      const expiryInput = screen.getByLabelText(/Udløbsdato/i);
      const cvvInput = screen.getByLabelText(/CVV/i);

      expect(cardholderInput).toBeRequired();
      expect(cardNumberInput).toBeRequired();
      expect(expiryInput).toBeRequired();
      expect(cvvInput).toBeRequired();
    });

    it("should disable submit button when payment fields are empty", () => {
      render(<Checkout />);

      const submitButton = screen.getByRole("button", {
        name: /Gennemfør køb/i,
      });
      expect(submitButton).toBeDisabled();
    });

    it("should format card number with spaces every 4 digits", () => {
      render(<Checkout />);

      const cardNumberInput = screen.getByLabelText(/Kortnummer/i);

      fireEvent.change(cardNumberInput, {
        target: { value: "1234567890123456" },
      });

      expect(cardNumberInput.value).toBe("1234 5678 9012 3456");
    });

    it("should limit card number to 16 digits", () => {
      render(<Checkout />);

      const cardNumberInput = screen.getByLabelText(/Kortnummer/i);

      fireEvent.change(cardNumberInput, {
        target: { value: "12345678901234567890" },
      });

      // Should only keep first 16 digits (plus spaces = 19 chars)
      expect(
        cardNumberInput.value.replace(/\s/g, "").length
      ).toBeLessThanOrEqual(16);
    });

    it("should format expiry date as MM/YY", () => {
      render(<Checkout />);

      const expiryInput = screen.getByLabelText(/Udløbsdato/i);

      fireEvent.change(expiryInput, { target: { value: "1225" } });

      expect(expiryInput.value).toBe("12/25");
    });

    it("should limit expiry date to 5 characters (MM/YY)", () => {
      render(<Checkout />);

      const expiryInput = screen.getByLabelText(/Udløbsdato/i);

      fireEvent.change(expiryInput, { target: { value: "1225999" } });

      expect(expiryInput.value).toHaveLength(5);
    });

    it("should only allow digits in CVV", () => {
      render(<Checkout />);

      const cvvInput = screen.getByLabelText(/CVV/i);

      fireEvent.change(cvvInput, { target: { value: "abc123" } });

      expect(cvvInput.value).toBe("123");
    });

    it("should limit CVV to 4 digits", () => {
      render(<Checkout />);

      const cvvInput = screen.getByLabelText(/CVV/i);

      fireEvent.change(cvvInput, { target: { value: "1234" } });
      expect(cvvInput.value).toBe("1234");

      // Try to add 5th digit
      fireEvent.change(cvvInput, { target: { value: "12345" } });
      // Should still be 4 digits
      expect(cvvInput.value.length).toBeLessThanOrEqual(4);
    });

    it("should enable submit button when all payment fields are filled", () => {
      render(<Checkout />);

      const cardholderInput = screen.getByLabelText(/Kortholders navn/i);
      const cardNumberInput = screen.getByLabelText(/Kortnummer/i);
      const expiryInput = screen.getByLabelText(/Udløbsdato/i);
      const cvvInput = screen.getByLabelText(/CVV/i);
      const submitButton = screen.getByRole("button", {
        name: /Gennemfør køb/i,
      });

      fireEvent.change(cardholderInput, { target: { value: "Test Person" } });
      fireEvent.change(cardNumberInput, {
        target: { value: "1234567890123456" },
      });
      fireEvent.change(expiryInput, { target: { value: "1225" } });
      fireEvent.change(cvvInput, { target: { value: "123" } });

      expect(submitButton).not.toBeDisabled();
    });
  });

  describe("Order Submission", () => {
    it("should submit order successfully", async () => {
      const mockOrderResponse = {
        success: true,
        orderId: 12345678,
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockOrderResponse,
      });

      const savedData = {
        email: "customer@test.com",
        phoneNumber: "20304050",
        fornavn: "Test",
        efternavn: "Customer",
        deliveryDate: "2026-02-20",
        isDelivery: false,
      };

      localStorageMock.setItem("checkoutFormData", JSON.stringify(savedData));

      render(<Checkout />);

      // Fill payment form
      const cardholderInput = screen.getByLabelText(/Kortholders navn/i);
      const cardNumberInput = screen.getByLabelText(/Kortnummer/i);
      const expiryInput = screen.getByLabelText(/Udløbsdato/i);
      const cvvInput = screen.getByLabelText(/CVV/i);

      fireEvent.change(cardholderInput, { target: { value: "Test Customer" } });
      fireEvent.change(cardNumberInput, {
        target: { value: "4111111111111111" },
      });
      fireEvent.change(expiryInput, { target: { value: "1228" } });
      fireEvent.change(cvvInput, { target: { value: "456" } });

      // Submit form
      const submitButton = screen.getByRole("button", {
        name: /Gennemfør køb/i,
      });
      fireEvent.click(submitButton);

      // Wait for API call
      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
          "/api/orders/create",
          expect.objectContaining({
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: expect.stringContaining("Test Customer"),
          })
        );
      });

      // Check success message is shown
      await waitFor(() => {
        expect(screen.getByText(/Tak for din bestilling/i)).toBeInTheDocument();
      });
    });

    it("should send correct order data structure", async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, orderId: 12345678 }),
      });

      const savedData = {
        email: "test@example.com",
        phoneNumber: "12345678",
        fornavn: "John",
        efternavn: "Doe",
        deliveryDate: "2026-03-01",
        isDelivery: true,
        address: "Main Street 100",
        townName: "Aarhus",
        postalCode: "8000",
      };

      localStorageMock.setItem("checkoutFormData", JSON.stringify(savedData));

      render(<Checkout />);

      // Fill payment form
      fireEvent.change(screen.getByLabelText(/Kortholders navn/i), {
        target: { value: "John Doe" },
      });
      fireEvent.change(screen.getByLabelText(/Kortnummer/i), {
        target: { value: "5555555555554444" },
      });
      fireEvent.change(screen.getByLabelText(/Udløbsdato/i), {
        target: { value: "0627" },
      });
      fireEvent.change(screen.getByLabelText(/CVV/i), {
        target: { value: "789" },
      });

      fireEvent.click(screen.getByRole("button", { name: /Gennemfør køb/i }));

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalled();
      });

      const fetchCall = global.fetch.mock.calls[0];
      const requestBody = JSON.parse(fetchCall[1].body);

      expect(requestBody).toMatchObject({
        cartItems: mockCart.cart,
        totalPrice: 599.98,
        customer: {
          email: "test@example.com",
          phoneNumber: "12345678",
          fornavn: "John",
          efternavn: "Doe",
        },
        delivery: {
          deliveryDate: "2026-03-01",
          isDelivery: true,
          address: "Main Street 100",
          townName: "Aarhus",
          postalCode: "8000",
        },
        paymentInfo: {
          cardholderName: "John Doe",
          cardNumberLast4: "4444",
          expiryDate: "06/27",
        },
      });
    });

    it("should only send last 4 digits of card number", async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true }),
      });

      const savedData = {
        email: "test@example.com",
        phoneNumber: "12345678",
        fornavn: "Test",
        efternavn: "User",
        deliveryDate: "2026-02-15",
        isDelivery: false,
      };

      localStorageMock.setItem("checkoutFormData", JSON.stringify(savedData));

      render(<Checkout />);

      fireEvent.change(screen.getByLabelText(/Kortholders navn/i), {
        target: { value: "Test User" },
      });
      fireEvent.change(screen.getByLabelText(/Kortnummer/i), {
        target: { value: "1234567890123456" },
      });
      fireEvent.change(screen.getByLabelText(/Udløbsdato/i), {
        target: { value: "1225" },
      });
      fireEvent.change(screen.getByLabelText(/CVV/i), {
        target: { value: "123" },
      });

      fireEvent.click(screen.getByRole("button", { name: /Gennemfør køb/i }));

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalled();
      });

      const fetchCall = global.fetch.mock.calls[0];
      const requestBody = JSON.parse(fetchCall[1].body);

      expect(requestBody.paymentInfo.cardNumberLast4).toBe("3456");
      expect(requestBody.paymentInfo).not.toHaveProperty("cardNumber");
    });

    it("should handle API error with JSON response", async () => {
      global.fetch.mockResolvedValueOnce({
        ok: false,
        status: 400,
        statusText: "Bad Request",
        json: async () => ({ error: "Invalid order data" }),
      });

      const savedData = {
        email: "error@test.com",
        phoneNumber: "99999999",
        fornavn: "Error",
        efternavn: "Test",
        deliveryDate: "2026-02-01",
        isDelivery: false,
      };

      localStorageMock.setItem("checkoutFormData", JSON.stringify(savedData));

      render(<Checkout />);

      // Fill payment form
      fireEvent.change(screen.getByLabelText(/Kortholders navn/i), {
        target: { value: "Error Test" },
      });
      fireEvent.change(screen.getByLabelText(/Kortnummer/i), {
        target: { value: "1111222233334444" },
      });
      fireEvent.change(screen.getByLabelText(/Udløbsdato/i), {
        target: { value: "0125" },
      });
      fireEvent.change(screen.getByLabelText(/CVV/i), {
        target: { value: "999" },
      });

      fireEvent.click(screen.getByRole("button", { name: /Gennemfør køb/i }));

      // Wait for error to appear
      await waitFor(() => {
        expect(screen.getByText(/Invalid order data/i)).toBeInTheDocument();
      });

      // Should scroll to top to show error
      expect(window.scrollTo).toHaveBeenCalledWith({
        top: 0,
        behavior: "smooth",
      });
    });

    it("should handle API error with non-JSON response", async () => {
      global.fetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: "Internal Server Error",
        json: async () => {
          throw new Error("Not JSON");
        },
      });

      const savedData = {
        email: "test@example.com",
        phoneNumber: "12345678",
        fornavn: "Test",
        efternavn: "User",
        deliveryDate: "2026-02-15",
        isDelivery: false,
      };

      localStorageMock.setItem("checkoutFormData", JSON.stringify(savedData));

      render(<Checkout />);

      // Fill payment form
      fireEvent.change(screen.getByLabelText(/Kortholders navn/i), {
        target: { value: "Test User" },
      });
      fireEvent.change(screen.getByLabelText(/Kortnummer/i), {
        target: { value: "1234567890123456" },
      });
      fireEvent.change(screen.getByLabelText(/Udløbsdato/i), {
        target: { value: "1225" },
      });
      fireEvent.change(screen.getByLabelText(/CVV/i), {
        target: { value: "123" },
      });

      fireEvent.click(screen.getByRole("button", { name: /Gennemfør køb/i }));

      await waitFor(() => {
        expect(
          screen.getByText(/Server error: 500 Internal Server Error/i)
        ).toBeInTheDocument();
      });
    });

    it("should handle network error", async () => {
      const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();
      global.fetch.mockRejectedValueOnce(new Error("Network error"));

      const savedData = {
        email: "test@example.com",
        phoneNumber: "12345678",
        fornavn: "Test",
        efternavn: "User",
        deliveryDate: "2026-02-15",
        isDelivery: false,
      };

      localStorageMock.setItem("checkoutFormData", JSON.stringify(savedData));

      render(<Checkout />);

      // Fill payment form
      fireEvent.change(screen.getByLabelText(/Kortholders navn/i), {
        target: { value: "Test User" },
      });
      fireEvent.change(screen.getByLabelText(/Kortnummer/i), {
        target: { value: "1234567890123456" },
      });
      fireEvent.change(screen.getByLabelText(/Udløbsdato/i), {
        target: { value: "1225" },
      });
      fireEvent.change(screen.getByLabelText(/CVV/i), {
        target: { value: "123" },
      });

      fireEvent.click(screen.getByRole("button", { name: /Gennemfør køb/i }));

      await waitFor(() => {
        expect(
          screen.getByText(/Network error|Kunne ikke gennemføre bestilling/i)
        ).toBeInTheDocument();
      });

      consoleErrorSpy.mockRestore();
    });

    it("should show loading state during submission", async () => {
      global.fetch.mockImplementation(
        () =>
          new Promise((resolve) =>
            setTimeout(
              () =>
                resolve({
                  ok: true,
                  json: async () => ({ success: true }),
                }),
              100
            )
          )
      );

      const savedData = {
        email: "test@example.com",
        phoneNumber: "12345678",
        fornavn: "Test",
        efternavn: "User",
        deliveryDate: "2026-02-15",
        isDelivery: false,
      };

      localStorageMock.setItem("checkoutFormData", JSON.stringify(savedData));

      render(<Checkout />);

      // Fill payment form
      fireEvent.change(screen.getByLabelText(/Kortholders navn/i), {
        target: { value: "Test User" },
      });
      fireEvent.change(screen.getByLabelText(/Kortnummer/i), {
        target: { value: "1234567890123456" },
      });
      fireEvent.change(screen.getByLabelText(/Udløbsdato/i), {
        target: { value: "1225" },
      });
      fireEvent.change(screen.getByLabelText(/CVV/i), {
        target: { value: "123" },
      });

      const submitButton = screen.getByRole("button", {
        name: /Gennemfør køb/i,
      });
      fireEvent.click(submitButton);

      // Check loading state
      await waitFor(() => {
        expect(screen.getByText(/Behandler\.\.\./i)).toBeInTheDocument();
      });

      // Wait for completion
      await waitFor(() => {
        expect(screen.getByText(/Tak for din bestilling/i)).toBeInTheDocument();
      });
    });
  });

  describe("Success State", () => {
    it("should clear cart after successful order", async () => {
      jest.useFakeTimers();

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true }),
      });

      const savedData = {
        email: "test@example.com",
        phoneNumber: "12345678",
        fornavn: "Test",
        efternavn: "User",
        deliveryDate: "2026-02-15",
        isDelivery: false,
      };

      localStorageMock.setItem("checkoutFormData", JSON.stringify(savedData));

      render(<Checkout />);

      // Fill and submit
      fireEvent.change(screen.getByLabelText(/Kortholders navn/i), {
        target: { value: "Test User" },
      });
      fireEvent.change(screen.getByLabelText(/Kortnummer/i), {
        target: { value: "1234567890123456" },
      });
      fireEvent.change(screen.getByLabelText(/Udløbsdato/i), {
        target: { value: "1225" },
      });
      fireEvent.change(screen.getByLabelText(/CVV/i), {
        target: { value: "123" },
      });

      fireEvent.click(screen.getByRole("button", { name: /Gennemfør køb/i }));

      await waitFor(() => {
        expect(screen.getByText(/Tak for din bestilling/i)).toBeInTheDocument();
      });

      // Fast-forward timer to trigger clearCart
      jest.advanceTimersByTime(150);

      expect(mockClearCart).toHaveBeenCalled();
      expect(localStorageMock.removeItem).toHaveBeenCalledWith(
        "checkoutFormData"
      );

      jest.useRealTimers();
    });

    it("should display order summary on success page", async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true }),
      });

      const savedData = {
        email: "success@test.com",
        phoneNumber: "11223344",
        fornavn: "Success",
        efternavn: "Test",
        deliveryDate: "2026-03-10",
        isDelivery: false,
      };

      localStorageMock.setItem("checkoutFormData", JSON.stringify(savedData));

      render(<Checkout />);

      // Fill and submit
      fireEvent.change(screen.getByLabelText(/Kortholders navn/i), {
        target: { value: "Success Test" },
      });
      fireEvent.change(screen.getByLabelText(/Kortnummer/i), {
        target: { value: "1234567890123456" },
      });
      fireEvent.change(screen.getByLabelText(/Udløbsdato/i), {
        target: { value: "1225" },
      });
      fireEvent.change(screen.getByLabelText(/CVV/i), {
        target: { value: "123" },
      });

      fireEvent.click(screen.getByRole("button", { name: /Gennemfør køb/i }));

      await waitFor(() => {
        expect(screen.getByText(/Tak for din bestilling/i)).toBeInTheDocument();
      });

      // Check order details are displayed
      expect(screen.getByText(/Rose Bouquet/i)).toBeInTheDocument();
      expect(screen.getByText("success@test.com")).toBeInTheDocument();
      expect(screen.getByText("11223344")).toBeInTheDocument();
      // Price appears twice (item + total), so use getAllByText
      expect(screen.getAllByText(/599\.98/).length).toBeGreaterThan(0);
    });

    it("should show delivery details on success page when delivery is selected", async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true }),
      });

      const savedData = {
        email: "delivery@test.com",
        phoneNumber: "55667788",
        fornavn: "Delivery",
        efternavn: "Customer",
        deliveryDate: "2026-04-05",
        isDelivery: true,
        address: "Delivery Street 456",
        townName: "Odense",
        postalCode: "5000",
      };

      localStorageMock.setItem("checkoutFormData", JSON.stringify(savedData));

      render(<Checkout />);

      // Fill and submit
      fireEvent.change(screen.getByLabelText(/Kortholders navn/i), {
        target: { value: "Delivery Customer" },
      });
      fireEvent.change(screen.getByLabelText(/Kortnummer/i), {
        target: { value: "9876543210987654" },
      });
      fireEvent.change(screen.getByLabelText(/Udløbsdato/i), {
        target: { value: "0926" },
      });
      fireEvent.change(screen.getByLabelText(/CVV/i), {
        target: { value: "321" },
      });

      fireEvent.click(screen.getByRole("button", { name: /Gennemfør køb/i }));

      await waitFor(() => {
        expect(screen.getByText(/Tak for din bestilling/i)).toBeInTheDocument();
      });

      // Check delivery details are displayed
      expect(screen.getByText(/Leveringsdetaljer/i)).toBeInTheDocument();
      expect(screen.getByText("2026-04-05")).toBeInTheDocument();
      expect(screen.getByText("Delivery Street 456")).toBeInTheDocument();
      expect(screen.getByText("Odense")).toBeInTheDocument();
      expect(screen.getByText("5000")).toBeInTheDocument();
    });
  });

  describe("localStorage Persistence", () => {
    it("should save form data to localStorage when clicking edit button", () => {
      const savedData = {
        email: "edit@test.com",
        phoneNumber: "99887766",
        fornavn: "Edit",
        efternavn: "User",
        deliveryDate: "2026-05-20",
        isDelivery: true,
        address: "Edit Street 789",
        townName: "Aalborg",
        postalCode: "9000",
      };

      localStorageMock.setItem("checkoutFormData", JSON.stringify(savedData));

      render(<Checkout />);

      const editButton = screen.getByRole("button", {
        name: /Rediger oplysninger/i,
      });
      fireEvent.click(editButton);

      // Check that setItem was called with checkoutFormData
      const setItemCalls = localStorageMock.setItem.mock.calls.filter(
        (call) => call[0] === "checkoutFormData"
      );
      expect(setItemCalls.length).toBeGreaterThan(0);
      const lastCall = setItemCalls[setItemCalls.length - 1];
      expect(lastCall[1]).toContain("Edit");
      expect(lastCall[1]).toContain("User");
      expect(mockRouter.push).toHaveBeenCalledWith("/cart");
    });
  });
});
