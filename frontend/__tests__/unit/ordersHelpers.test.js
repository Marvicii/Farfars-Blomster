/**
 * Orders Utilities Tests
 *
 * Tests for helper functions used in the Orders page:
 * - parseCustomerInfo: handles both JSON strings and objects
 * - groupOrdersByDate: groups orders by deliveryDate
 */

describe("Orders Helper Functions", () => {
  // Helper function: parseCustomerInfo
  const parseCustomerInfo = (customerInfo) => {
    if (typeof customerInfo === "string") {
      try {
        return JSON.parse(customerInfo);
      } catch {
        return {};
      }
    }
    return customerInfo || {};
  };

  // Helper function: groupOrdersByDate
  const groupOrdersByDate = (data) => {
    const grouped = {};
    for (const order of data) {
      const customerInfo = parseCustomerInfo(order.customer_info);
      const deliveryDate = customerInfo?.deliveryDate;

      if (!deliveryDate) continue;

      if (!grouped[deliveryDate]) {
        grouped[deliveryDate] = [];
      }
      grouped[deliveryDate].push({
        ...order,
        customer_info: customerInfo,
      });
    }
    return grouped;
  };

  describe("parseCustomerInfo", () => {
    it("should parse JSON string correctly", () => {
      const customerInfo = JSON.stringify({
        fornavn: "John",
        efternavn: "Doe",
        email: "john@example.com",
        deliveryDate: "2026-02-15",
      });

      const result = parseCustomerInfo(customerInfo);

      expect(result.fornavn).toBe("John");
      expect(result.efternavn).toBe("Doe");
      expect(result.email).toBe("john@example.com");
      expect(result.deliveryDate).toBe("2026-02-15");
    });

    it("should return object as-is when already an object", () => {
      const customerInfo = {
        fornavn: "Jane",
        efternavn: "Smith",
        email: "jane@example.com",
        deliveryDate: "2026-02-20",
      };

      const result = parseCustomerInfo(customerInfo);

      expect(result).toEqual(customerInfo);
      expect(result.fornavn).toBe("Jane");
    });

    it("should return empty object for invalid JSON string", () => {
      const customerInfo = "invalid-json{[}";

      const result = parseCustomerInfo(customerInfo);

      expect(result).toEqual({});
    });

    it("should return empty object for null", () => {
      const result = parseCustomerInfo(null);

      expect(result).toEqual({});
    });

    it("should return empty object for undefined", () => {
      const result = parseCustomerInfo(undefined);

      expect(result).toEqual({});
    });

    it("should handle empty JSON object", () => {
      const customerInfo = JSON.stringify({});

      const result = parseCustomerInfo(customerInfo);

      expect(result).toEqual({});
    });

    it("should extract specific fields needed for orders", () => {
      const customerInfo = JSON.stringify({
        fornavn: "Test",
        efternavn: "User",
        email: "test@example.com",
        phoneNumber: "12345678",
        deliveryDate: "2026-03-01",
        address: "Test Street 123",
        townName: "Copenhagen",
        postalCode: "1000",
      });

      const result = parseCustomerInfo(customerInfo);

      // All fields should be extracted
      expect(result.fornavn).toBe("Test");
      expect(result.deliveryDate).toBe("2026-03-01");
      expect(result.address).toBe("Test Street 123");
    });
  });

  describe("groupOrdersByDate", () => {
    const mockOrders = [
      {
        id: 101,
        customer_info: JSON.stringify({
          fornavn: "John",
          efternavn: "Doe",
          deliveryDate: "2026-02-15",
        }),
        totalPrice: 299.99,
      },
      {
        id: 102,
        customer_info: JSON.stringify({
          fornavn: "Jane",
          efternavn: "Smith",
          deliveryDate: "2026-02-15",
        }),
        totalPrice: 299.0,
      },
      {
        id: 103,
        customer_info: JSON.stringify({
          fornavn: "Bob",
          efternavn: "Wilson",
          deliveryDate: "2026-02-20",
        }),
        totalPrice: 225.75,
      },
    ];

    it("should group orders by deliveryDate", () => {
      const grouped = groupOrdersByDate(mockOrders);

      expect(Object.keys(grouped)).toContain("2026-02-15");
      expect(Object.keys(grouped)).toContain("2026-02-20");
    });

    it("should place orders with same deliveryDate in same group", () => {
      const grouped = groupOrdersByDate(mockOrders);

      expect(grouped["2026-02-15"]).toHaveLength(2);
      expect(grouped["2026-02-15"][0].id).toBe(101);
      expect(grouped["2026-02-15"][1].id).toBe(102);
    });

    it("should group different deliveryDates separately", () => {
      const grouped = groupOrdersByDate(mockOrders);

      expect(grouped["2026-02-20"]).toHaveLength(1);
      expect(grouped["2026-02-20"][0].id).toBe(103);
    });

    it("should skip orders without deliveryDate", () => {
      const ordersWithMissing = [
        {
          id: 201,
          customer_info: JSON.stringify({
            fornavn: "No",
            efternavn: "Date",
          }),
          totalPrice: 100,
        },
        ...mockOrders,
      ];

      const grouped = groupOrdersByDate(ordersWithMissing);

      // Should only have orders with deliveryDate
      expect(grouped[undefined]).toBeUndefined();
      expect(grouped[""]).toBeUndefined();
      expect(Object.keys(grouped).length).toBe(2);
    });

    it("should skip orders with null customer_info", () => {
      const ordersWithNull = [
        {
          id: 301,
          customer_info: null,
          totalPrice: 100,
        },
        ...mockOrders,
      ];

      const grouped = groupOrdersByDate(ordersWithNull);

      expect(Object.keys(grouped).length).toBe(2);
    });

    it("should skip orders with invalid JSON customer_info", () => {
      const ordersWithInvalidJson = [
        {
          id: 401,
          customer_info: "invalid-json{[}",
          totalPrice: 100,
        },
        ...mockOrders,
      ];

      const grouped = groupOrdersByDate(ordersWithInvalidJson);

      expect(Object.keys(grouped).length).toBe(2);
    });

    it("should parse customer_info JSON in grouped results", () => {
      const grouped = groupOrdersByDate(mockOrders);

      // customer_info should be parsed to object in results
      expect(typeof grouped["2026-02-15"][0].customer_info).toBe("object");
      expect(grouped["2026-02-15"][0].customer_info.fornavn).toBe("John");
    });

    it("should handle empty orders array", () => {
      const grouped = groupOrdersByDate([]);

      expect(grouped).toEqual({});
    });

    it("should handle orders with only some having deliveryDate", () => {
      const mixedOrders = [
        {
          id: 501,
          customer_info: JSON.stringify({
            fornavn: "With",
            efternavn: "Date",
            deliveryDate: "2026-02-25",
          }),
          totalPrice: 100,
        },
        {
          id: 502,
          customer_info: JSON.stringify({
            fornavn: "Without",
            efternavn: "Date",
          }),
          totalPrice: 100,
        },
        {
          id: 503,
          customer_info: JSON.stringify({
            fornavn: "Also",
            efternavn: "With",
            deliveryDate: "2026-02-25",
          }),
          totalPrice: 100,
        },
      ];

      const grouped = groupOrdersByDate(mixedOrders);

      expect(Object.keys(grouped).length).toBe(1);
      expect(grouped["2026-02-25"]).toHaveLength(2);
    });

    it("should preserve all order properties when grouping", () => {
      const ordersWithExtra = [
        {
          id: 601,
          customer_info: JSON.stringify({
            fornavn: "Test",
            efternavn: "User",
            deliveryDate: "2026-03-01",
          }),
          totalPrice: 199.99,
          delivered_at: null,
          created_at: "2026-02-01T10:00:00Z",
          orderItems: [{ id: 1, name: "Product", price: 199.99 }],
        },
      ];

      const grouped = groupOrdersByDate(ordersWithExtra);
      const order = grouped["2026-03-01"][0];

      expect(order.id).toBe(601);
      expect(order.totalPrice).toBe(199.99);
      expect(order.delivered_at).toBeNull();
      expect(order.created_at).toBe("2026-02-01T10:00:00Z");
      expect(order.orderItems).toEqual([
        { id: 1, name: "Product", price: 199.99 },
      ]);
    });
  });

  describe("Integration: parseCustomerInfo and groupOrdersByDate", () => {
    it("should handle orders with mixed customer_info formats", () => {
      const mixedOrders = [
        {
          id: 701,
          customer_info: JSON.stringify({
            fornavn: "String",
            efternavn: "Format",
            deliveryDate: "2026-02-15",
          }),
          totalPrice: 100,
        },
        {
          id: 702,
          customer_info: {
            fornavn: "Object",
            efternavn: "Format",
            deliveryDate: "2026-02-15",
          },
          totalPrice: 200,
        },
      ];

      const grouped = groupOrdersByDate(mixedOrders);

      expect(grouped["2026-02-15"]).toHaveLength(2);
      expect(grouped["2026-02-15"][0].customer_info.fornavn).toBe("String");
      expect(grouped["2026-02-15"][1].customer_info.fornavn).toBe("Object");
    });

    it("should handle real-world scenario with many orders", () => {
      const realWorldOrders = [
        {
          id: 801,
          customer_info: JSON.stringify({
            fornavn: "Customer1",
            efternavn: "One",
            deliveryDate: "2026-02-15",
          }),
          totalPrice: 150,
        },
        {
          id: 802,
          customer_info: JSON.stringify({
            fornavn: "Customer2",
            efternavn: "Two",
            deliveryDate: "2026-02-15",
          }),
          totalPrice: 250,
        },
        {
          id: 803,
          customer_info: JSON.stringify({
            fornavn: "Customer3",
            efternavn: "Three",
            deliveryDate: "2026-02-16",
          }),
          totalPrice: 175,
        },
        {
          id: 804,
          customer_info: "invalid",
          totalPrice: 100,
        },
        {
          id: 805,
          customer_info: JSON.stringify({
            fornavn: "Customer5",
            efternavn: "Five",
            deliveryDate: "2026-02-16",
          }),
          totalPrice: 300,
        },
        {
          id: 806,
          customer_info: null,
          totalPrice: 200,
        },
      ];

      const grouped = groupOrdersByDate(realWorldOrders);

      // Should have 2 dates
      expect(Object.keys(grouped).length).toBe(2);

      // Each date should have correct count
      expect(grouped["2026-02-15"]).toHaveLength(2);
      expect(grouped["2026-02-16"]).toHaveLength(2);

      // Invalid entries should be skipped
      expect(grouped["2026-02-15"][0].id).toBeDefined();
      expect(grouped["2026-02-15"][1].id).toBeDefined();
      expect(grouped["2026-02-16"][0].id).toBeDefined();
      expect(grouped["2026-02-16"][1].id).toBeDefined();
    });
  });

  describe("Date Sorting for Pagination", () => {
    it("should enable correct date sorting (ascending order)", () => {
      const orders = [
        {
          id: 1,
          customer_info: JSON.stringify({
            fornavn: "User1",
            deliveryDate: "2026-02-20",
          }),
          totalPrice: 100,
        },
        {
          id: 2,
          customer_info: JSON.stringify({
            fornavn: "User2",
            deliveryDate: "2026-02-10",
          }),
          totalPrice: 100,
        },
        {
          id: 3,
          customer_info: JSON.stringify({
            fornavn: "User3",
            deliveryDate: "2026-02-15",
          }),
          totalPrice: 100,
        },
      ];

      const grouped = groupOrdersByDate(orders);
      const dates = Object.keys(grouped).sort((a, b) => a.localeCompare(b));

      expect(dates[0]).toBe("2026-02-10");
      expect(dates[1]).toBe("2026-02-15");
      expect(dates[2]).toBe("2026-02-20");
    });

    it("should handle date navigation correctly (today detection)", () => {
      const today = new Date();
      const y = today.getFullYear();
      const m = String(today.getMonth() + 1).padStart(2, "0");
      const d = String(today.getDate()).padStart(2, "0");
      const todayStr = `${y}-${m}-${d}`;

      const orders = [
        {
          id: 1,
          customer_info: JSON.stringify({
            fornavn: "Past",
            deliveryDate: "2026-01-01",
          }),
          totalPrice: 100,
        },
        {
          id: 2,
          customer_info: JSON.stringify({
            fornavn: "Today",
            deliveryDate: todayStr,
          }),
          totalPrice: 100,
        },
        {
          id: 3,
          customer_info: JSON.stringify({
            fornavn: "Future",
            deliveryDate: "2099-12-31",
          }),
          totalPrice: 100,
        },
      ];

      const grouped = groupOrdersByDate(orders);
      const dates = Object.keys(grouped).sort((a, b) => a.localeCompare(b));

      // Should be able to find today in the list
      const todayIndex = dates.indexOf(todayStr);
      expect(todayIndex).toBeGreaterThanOrEqual(0);
    });
  });
});
