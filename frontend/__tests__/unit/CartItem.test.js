import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import CartItem from "../../compontents/cartitem";
import * as api from "../../services/api";

// Mock API service
jest.mock("../../services/api", () => ({
  API_BASE_URL: "http://localhost:3000",
}));

describe("CartItem Component", () => {
  const mockItem = {
    id: 1,
    name: "Rose Bouquet",
    price: 299.99,
    quantity: 2,
    image_url: "/uploads/products/original/rose.jpg",
    customerNotes: "Please wrap carefully",
    selectedAddOns: [
      { name: "Gift Box", price: 25 },
      { name: "Card", price: 15 },
    ],
    multiplePurchase: true,
  };

  const mockCallbacks = {
    onUpdateQuantity: jest.fn(),
    onUpdateNotes: jest.fn(),
    onRemove: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Display Mode", () => {
    it("should render cart item with all product information", () => {
      render(<CartItem item={mockItem} {...mockCallbacks} />);

      expect(screen.getByText(/Rose Bouquet/i)).toBeInTheDocument();
      expect(screen.getByText(/299.99/i)).toBeInTheDocument();
      expect(screen.getByText(/Please wrap carefully/i)).toBeInTheDocument();
    });

    it("should render product image when image_url exists", () => {
      render(<CartItem item={mockItem} {...mockCallbacks} />);

      const img = screen.getByAltText("Rose Bouquet");
      expect(img).toBeInTheDocument();
      expect(img).toHaveAttribute(
        "src",
        "http://localhost:3000/uploads/products/original/rose.jpg"
      );
    });

    it("should render without image when image_url is missing", () => {
      const itemWithoutImage = { ...mockItem, image_url: null };

      render(<CartItem item={itemWithoutImage} {...mockCallbacks} />);

      expect(screen.queryByAltText("Rose Bouquet")).not.toBeInTheDocument();
      expect(screen.getByText(/Rose Bouquet/i)).toBeInTheDocument();
    });

    it("should display quantity prefix when quantity > 1", () => {
      render(<CartItem item={mockItem} {...mockCallbacks} />);

      expect(screen.getByText(/2 x Rose Bouquet/i)).toBeInTheDocument();
    });

    it("should not display quantity prefix when quantity = 1", () => {
      const singleItem = { ...mockItem, quantity: 1 };

      render(<CartItem item={singleItem} {...mockCallbacks} />);

      expect(screen.getByText(/Rose Bouquet/)).toBeInTheDocument();
      const heading = screen.getByRole("heading", { name: /Rose Bouquet/i });
      expect(heading).toHaveTextContent("Rose Bouquet");
      expect(heading).not.toHaveTextContent("1 x");
    });

    it("should display price per unit indicator when quantity > 1", () => {
      render(<CartItem item={mockItem} {...mockCallbacks} />);

      expect(screen.getByText(/299.99 kr pr\. stk/i)).toBeInTheDocument();
    });

    it("should display customer notes when present", () => {
      render(<CartItem item={mockItem} {...mockCallbacks} />);

      expect(screen.getByText(/Please wrap carefully/i)).toBeInTheDocument();
    });

    it("should not display customer notes section when notes are empty", () => {
      const itemWithoutNotes = { ...mockItem, customerNotes: "" };

      render(<CartItem item={itemWithoutNotes} {...mockCallbacks} />);

      expect(
        screen.queryByText(/Please wrap carefully/i)
      ).not.toBeInTheDocument();
    });

    it("should display add-ons list with names and prices", () => {
      render(<CartItem item={mockItem} {...mockCallbacks} />);

      expect(screen.getByText(/Tilkøb:/i)).toBeInTheDocument();
      expect(screen.getByText(/Gift Box: 25 kr/i)).toBeInTheDocument();
      expect(screen.getByText(/Card: 15 kr/i)).toBeInTheDocument();
    });

    it("should not display add-ons section when no add-ons selected", () => {
      const itemWithoutAddOns = { ...mockItem, selectedAddOns: [] };

      render(<CartItem item={itemWithoutAddOns} {...mockCallbacks} />);

      expect(screen.queryByText(/Tilkøb:/i)).not.toBeInTheDocument();
    });

    it("should handle missing add-ons field gracefully", () => {
      const itemWithoutAddOnsField = { ...mockItem, selectedAddOns: undefined };

      render(<CartItem item={itemWithoutAddOnsField} {...mockCallbacks} />);

      expect(screen.queryByText(/Tilkøb:/i)).not.toBeInTheDocument();
      expect(screen.getByText(/Rose Bouquet/i)).toBeInTheDocument();
    });

    it("should calculate and display line total (price × quantity)", () => {
      render(<CartItem item={mockItem} {...mockCallbacks} />);

      const expectedTotal = 299.99 * 2;
      expect(
        screen.getByText(new RegExp(expectedTotal.toString()))
      ).toBeInTheDocument();
    });

    it("should display edit and remove buttons in display mode", () => {
      render(<CartItem item={mockItem} {...mockCallbacks} />);

      const buttons = screen.getAllByRole("button");
      // Should have edit and remove buttons (possibly more depending on quantity controls)
      expect(buttons.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe("Edit Mode", () => {
    it("should open edit mode when edit button is clicked", () => {
      render(<CartItem item={mockItem} {...mockCallbacks} />);

      const editButtons = screen
        .getAllByRole("button")
        .filter((btn) => btn.className.includes("edit-btn"));
      expect(editButtons.length).toBeGreaterThan(0);

      fireEvent.click(editButtons[0]);

      expect(
        screen.getByDisplayValue("Please wrap carefully")
      ).toBeInTheDocument();
    });

    it("should display quantity controls only when multiplePurchase is true", () => {
      render(<CartItem item={mockItem} {...mockCallbacks} />);

      const editButtons = screen
        .getAllByRole("button")
        .filter((btn) => btn.className.includes("edit-btn"));
      fireEvent.click(editButtons[0]);

      expect(screen.getByDisplayValue(mockItem.quantity)).toBeInTheDocument();
    });

    it("should not display quantity controls when multiplePurchase is false", () => {
      const noMultiplePurchaseItem = { ...mockItem, multiplePurchase: false };

      render(<CartItem item={noMultiplePurchaseItem} {...mockCallbacks} />);

      const editButtons = screen
        .getAllByRole("button")
        .filter((btn) => btn.className.includes("edit-btn"));
      fireEvent.click(editButtons[0]);

      // Should not have number input in edit mode for quantity
      const numberInputs = screen.queryAllByRole("spinbutton");
      expect(numberInputs.length).toBe(0);
    });

    it("should display notes textarea in edit mode", () => {
      render(<CartItem item={mockItem} {...mockCallbacks} />);

      const editButtons = screen
        .getAllByRole("button")
        .filter((btn) => btn.className.includes("edit-btn"));
      fireEvent.click(editButtons[0]);

      const textarea = screen.getByDisplayValue("Please wrap carefully");
      expect(textarea).toBeInTheDocument();
      expect(textarea.tagName).toBe("TEXTAREA");
    });

    it("should allow editing notes text", () => {
      render(<CartItem item={mockItem} {...mockCallbacks} />);

      const editButtons = screen
        .getAllByRole("button")
        .filter((btn) => btn.className.includes("edit-btn"));
      fireEvent.click(editButtons[0]);

      const textarea = screen.getByDisplayValue("Please wrap carefully");
      fireEvent.change(textarea, {
        target: { value: "Handle with extreme care" },
      });

      expect(textarea).toHaveValue("Handle with extreme care");
    });

    it("should increase quantity when + button is clicked", () => {
      render(<CartItem item={mockItem} {...mockCallbacks} />);

      const editButtons = screen
        .getAllByRole("button")
        .filter((btn) => btn.className.includes("edit-btn"));
      fireEvent.click(editButtons[0]);

      const quantityInput = screen.getByDisplayValue(mockItem.quantity);
      const buttons = screen.getAllByRole("button");
      const addButton = buttons.find((btn) => btn.textContent.includes("add"));

      fireEvent.click(addButton);

      expect(quantityInput).toHaveValue(mockItem.quantity + 1);
    });

    it("should decrease quantity when - button is clicked", () => {
      render(<CartItem item={mockItem} {...mockCallbacks} />);

      const editButtons = screen
        .getAllByRole("button")
        .filter((btn) => btn.className.includes("edit-btn"));
      fireEvent.click(editButtons[0]);

      const quantityInput = screen.getByDisplayValue(mockItem.quantity);
      const buttons = screen.getAllByRole("button");
      const removeButton = buttons.find((btn) =>
        btn.textContent.includes("remove")
      );

      fireEvent.click(removeButton);

      expect(quantityInput).toHaveValue(mockItem.quantity - 1);
    });

    it("should not decrease quantity below 1", () => {
      const singleItem = { ...mockItem, quantity: 1 };

      render(<CartItem item={singleItem} {...mockCallbacks} />);

      const editButtons = screen
        .getAllByRole("button")
        .filter((btn) => btn.className.includes("edit-btn"));
      fireEvent.click(editButtons[0]);

      const quantityInput = screen.getByDisplayValue(1);
      const buttons = screen.getAllByRole("button");
      const removeButton = buttons.find((btn) =>
        btn.textContent.includes("remove")
      );

      fireEvent.click(removeButton);

      expect(quantityInput).toHaveValue(1);
    });

    it("should handle direct quantity input changes", () => {
      render(<CartItem item={mockItem} {...mockCallbacks} />);

      const editButtons = screen
        .getAllByRole("button")
        .filter((btn) => btn.className.includes("edit-btn"));
      fireEvent.click(editButtons[0]);

      const quantityInput = screen.getByDisplayValue(mockItem.quantity);
      fireEvent.change(quantityInput, { target: { value: "5" } });

      expect(quantityInput).toHaveValue(5);
    });

    it("should display save and cancel buttons in edit mode", () => {
      render(<CartItem item={mockItem} {...mockCallbacks} />);

      const editButtons = screen
        .getAllByRole("button")
        .filter((btn) => btn.className.includes("edit-btn"));
      fireEvent.click(editButtons[0]);

      const buttons = screen.getAllByRole("button");
      const saveButton = buttons.find((btn) => btn.textContent.includes("Gem"));
      const cancelButton = buttons.find((btn) =>
        btn.textContent.includes("Annuller")
      );

      expect(saveButton).toBeInTheDocument();
      expect(cancelButton).toBeInTheDocument();
    });
  });

  describe("Save Operations", () => {
    it("should call onUpdateQuantity when quantity changes and multiplePurchase is true", () => {
      render(<CartItem item={mockItem} {...mockCallbacks} />);

      const editButtons = screen
        .getAllByRole("button")
        .filter((btn) => btn.className.includes("edit-btn"));
      fireEvent.click(editButtons[0]);

      const quantityInput = screen.getByDisplayValue(mockItem.quantity);
      fireEvent.change(quantityInput, { target: { value: "5" } });

      const buttons = screen.getAllByRole("button");
      const saveButton = buttons.find((btn) => btn.textContent.includes("Gem"));
      fireEvent.click(saveButton);

      expect(mockCallbacks.onUpdateQuantity).toHaveBeenCalledWith(1, 5);
    });

    it("should call onUpdateNotes when notes change", () => {
      render(<CartItem item={mockItem} {...mockCallbacks} />);

      const editButtons = screen
        .getAllByRole("button")
        .filter((btn) => btn.className.includes("edit-btn"));
      fireEvent.click(editButtons[0]);

      const textarea = screen.getByDisplayValue("Please wrap carefully");
      fireEvent.change(textarea, {
        target: { value: "New notes text" },
      });

      const buttons = screen.getAllByRole("button");
      const saveButton = buttons.find((btn) => btn.textContent.includes("Gem"));
      fireEvent.click(saveButton);

      expect(mockCallbacks.onUpdateNotes).toHaveBeenCalledWith(
        1,
        "New notes text"
      );
    });

    it("should call both callbacks when both quantity and notes change", () => {
      render(<CartItem item={mockItem} {...mockCallbacks} />);

      const editButtons = screen
        .getAllByRole("button")
        .filter((btn) => btn.className.includes("edit-btn"));
      fireEvent.click(editButtons[0]);

      const quantityInput = screen.getByDisplayValue(mockItem.quantity);
      const textarea = screen.getByDisplayValue("Please wrap carefully");

      fireEvent.change(quantityInput, { target: { value: "3" } });
      fireEvent.change(textarea, {
        target: { value: "Updated notes" },
      });

      const buttons = screen.getAllByRole("button");
      const saveButton = buttons.find((btn) => btn.textContent.includes("Gem"));
      fireEvent.click(saveButton);

      expect(mockCallbacks.onUpdateQuantity).toHaveBeenCalledWith(1, 3);
      expect(mockCallbacks.onUpdateNotes).toHaveBeenCalledWith(
        1,
        "Updated notes"
      );
    });

    it("should not call callbacks when no changes made", () => {
      render(<CartItem item={mockItem} {...mockCallbacks} />);

      const editButtons = screen
        .getAllByRole("button")
        .filter((btn) => btn.className.includes("edit-btn"));
      fireEvent.click(editButtons[0]);

      const buttons = screen.getAllByRole("button");
      const saveButton = buttons.find((btn) => btn.textContent.includes("Gem"));
      fireEvent.click(saveButton);

      expect(mockCallbacks.onUpdateQuantity).not.toHaveBeenCalled();
      expect(mockCallbacks.onUpdateNotes).not.toHaveBeenCalled();
    });

    it("should close edit mode after saving", () => {
      render(<CartItem item={mockItem} {...mockCallbacks} />);

      const editButtons = screen
        .getAllByRole("button")
        .filter((btn) => btn.className.includes("edit-btn"));
      fireEvent.click(editButtons[0]);

      const textarea = screen.getByDisplayValue("Please wrap carefully");
      expect(textarea).toBeInTheDocument();

      const buttons = screen.getAllByRole("button");
      const saveButton = buttons.find((btn) => btn.textContent.includes("Gem"));
      fireEvent.click(saveButton);

      // After save, textarea should no longer be displayed
      expect(
        screen.queryByDisplayValue("Please wrap carefully")
      ).not.toBeInTheDocument();
    });

    it("should not update quantity when multiplePurchase is false", () => {
      const noMultiplePurchaseItem = { ...mockItem, multiplePurchase: false };

      render(<CartItem item={noMultiplePurchaseItem} {...mockCallbacks} />);

      const editButtons = screen
        .getAllByRole("button")
        .filter((btn) => btn.className.includes("edit-btn"));
      fireEvent.click(editButtons[0]);

      const textarea = screen.getByDisplayValue("Please wrap carefully");
      fireEvent.change(textarea, {
        target: { value: "New notes" },
      });

      const buttons = screen.getAllByRole("button");
      const saveButton = buttons.find((btn) => btn.textContent.includes("Gem"));
      fireEvent.click(saveButton);

      expect(mockCallbacks.onUpdateQuantity).not.toHaveBeenCalled();
      expect(mockCallbacks.onUpdateNotes).toHaveBeenCalledWith(1, "New notes");
    });
  });

  describe("Cancel Operations", () => {
    it("should close edit mode when cancel is clicked without changes", () => {
      render(<CartItem item={mockItem} {...mockCallbacks} />);

      const editButtons = screen
        .getAllByRole("button")
        .filter((btn) => btn.className.includes("edit-btn"));
      fireEvent.click(editButtons[0]);

      const buttons = screen.getAllByRole("button");
      const cancelButton = buttons.find((btn) =>
        btn.textContent.includes("Annuller")
      );
      fireEvent.click(cancelButton);

      // Edit mode should close, textarea should not be visible
      expect(
        screen.queryByDisplayValue("Please wrap carefully")
      ).not.toBeInTheDocument();
    });

    it("should show confirmation modal when canceling with changes", async () => {
      render(<CartItem item={mockItem} {...mockCallbacks} />);

      const editButtons = screen
        .getAllByRole("button")
        .filter((btn) => btn.className.includes("edit-btn"));
      fireEvent.click(editButtons[0]);

      const textarea = screen.getByDisplayValue("Please wrap carefully");
      fireEvent.change(textarea, {
        target: { value: "New notes" },
      });

      const buttons = screen.getAllByRole("button");
      const cancelButton = buttons.find((btn) =>
        btn.textContent.includes("Annuller")
      );
      fireEvent.click(cancelButton);

      await waitFor(() => {
        expect(
          screen.getByText(/Er du sikker på, at du vil annullere?/i)
        ).toBeInTheDocument();
      });
    });

    it("should confirm cancel and close edit mode from modal", async () => {
      render(<CartItem item={mockItem} {...mockCallbacks} />);

      const editButtons = screen
        .getAllByRole("button")
        .filter((btn) => btn.className.includes("edit-btn"));
      fireEvent.click(editButtons[0]);

      const textarea = screen.getByDisplayValue("Please wrap carefully");
      fireEvent.change(textarea, {
        target: { value: "New notes" },
      });

      const buttons = screen.getAllByRole("button");
      const cancelButton = buttons.find((btn) =>
        btn.textContent.includes("Annuller")
      );
      fireEvent.click(cancelButton);

      await waitFor(() => {
        expect(
          screen.getByText(/Er du sikker på, at du vil annullere?/i)
        ).toBeInTheDocument();
      });

      const confirmButtons = screen.getAllByRole("button");
      const confirmYesButton = confirmButtons.find((btn) =>
        btn.textContent.includes("Ja, annuller")
      );
      fireEvent.click(confirmYesButton);

      // Confirmation modal and edit mode should close
      expect(
        screen.queryByText(/Er du sikker på, at du vil annullere?/i)
      ).not.toBeInTheDocument();
      expect(screen.queryByDisplayValue("New notes")).not.toBeInTheDocument();
    });

    it("should revert changes to original values when confirming cancel", async () => {
      render(<CartItem item={mockItem} {...mockCallbacks} />);

      const editButtons = screen
        .getAllByRole("button")
        .filter((btn) => btn.className.includes("edit-btn"));
      fireEvent.click(editButtons[0]);

      const textarea = screen.getByDisplayValue("Please wrap carefully");
      fireEvent.change(textarea, {
        target: { value: "Completely different notes" },
      });

      const buttons = screen.getAllByRole("button");
      const cancelButton = buttons.find((btn) =>
        btn.textContent.includes("Annuller")
      );
      fireEvent.click(cancelButton);

      await waitFor(() => {
        expect(
          screen.getByText(/Er du sikker på, at du vil annullere?/i)
        ).toBeInTheDocument();
      });

      const confirmButtons = screen.getAllByRole("button");
      const confirmYesButton = confirmButtons.find((btn) =>
        btn.textContent.includes("Ja, annuller")
      );
      fireEvent.click(confirmYesButton);

      // Modal should close and original notes should be displayed
      expect(
        screen.queryByText(/Er du sikker på, at du vil annullere?/i)
      ).not.toBeInTheDocument();
      expect(screen.getByText(/Please wrap carefully/i)).toBeInTheDocument();
    });

    it("should close modal and stay in edit mode when canceling confirmation", async () => {
      render(<CartItem item={mockItem} {...mockCallbacks} />);

      const editButtons = screen
        .getAllByRole("button")
        .filter((btn) => btn.className.includes("edit-btn"));
      fireEvent.click(editButtons[0]);

      const textarea = screen.getByDisplayValue("Please wrap carefully");
      fireEvent.change(textarea, {
        target: { value: "New notes" },
      });

      const buttons = screen.getAllByRole("button");
      const cancelButton = buttons.find((btn) =>
        btn.textContent.includes("Annuller")
      );
      fireEvent.click(cancelButton);

      await waitFor(() => {
        expect(
          screen.getByText(/Er du sikker på, at du vil annullere?/i)
        ).toBeInTheDocument();
      });

      const confirmButtons = screen.getAllByRole("button");
      const cancelConfirmButton = confirmButtons.find((btn) =>
        btn.textContent.includes("Nej, fortsæt")
      );
      fireEvent.click(cancelConfirmButton);

      // Modal should close but edit mode should remain
      expect(
        screen.queryByText(/Er du sikker på, at du vil annullere?/i)
      ).not.toBeInTheDocument();
      expect(screen.getByDisplayValue("New notes")).toBeInTheDocument();
    });
  });

  describe("Remove Operations", () => {
    it("should call onRemove when remove button is clicked", () => {
      render(<CartItem item={mockItem} {...mockCallbacks} />);

      const buttons = screen.getAllByRole("button");
      const removeButton = buttons.find((btn) =>
        btn.className.includes("remove-btn")
      );

      fireEvent.click(removeButton);

      expect(mockCallbacks.onRemove).toHaveBeenCalledWith(mockItem.id);
    });

    it("should pass correct product id to onRemove", () => {
      const customIdItem = { ...mockItem, id: 42 };

      render(<CartItem item={customIdItem} {...mockCallbacks} />);

      const buttons = screen.getAllByRole("button");
      const removeButton = buttons.find((btn) =>
        btn.className.includes("remove-btn")
      );

      fireEvent.click(removeButton);

      expect(mockCallbacks.onRemove).toHaveBeenCalledWith(42);
    });
  });

  describe("Change Detection", () => {
    it("should detect notes change", () => {
      const { rerender } = render(
        <CartItem item={mockItem} {...mockCallbacks} />
      );

      const editButtons = screen
        .getAllByRole("button")
        .filter((btn) => btn.className.includes("edit-btn"));
      fireEvent.click(editButtons[0]);

      const textarea = screen.getByDisplayValue("Please wrap carefully");
      fireEvent.change(textarea, { target: { value: "Modified notes" } });

      // Save should be possible
      const buttons = screen.getAllByRole("button");
      const saveButton = buttons.find((btn) => btn.textContent.includes("Gem"));

      expect(saveButton).toBeEnabled();
    });

    it("should detect quantity change", () => {
      render(<CartItem item={mockItem} {...mockCallbacks} />);

      const editButtons = screen
        .getAllByRole("button")
        .filter((btn) => btn.className.includes("edit-btn"));
      fireEvent.click(editButtons[0]);

      const quantityInput = screen.getByDisplayValue(mockItem.quantity);
      fireEvent.change(quantityInput, { target: { value: "5" } });

      const buttons = screen.getAllByRole("button");
      const saveButton = buttons.find((btn) => btn.textContent.includes("Gem"));

      expect(saveButton).toBeEnabled();
    });
  });

  describe("Edge Cases", () => {
    it("should handle item with null notes gracefully", () => {
      const itemWithNullNotes = { ...mockItem, customerNotes: null };

      render(<CartItem item={itemWithNullNotes} {...mockCallbacks} />);

      expect(screen.getByText(/Rose Bouquet/i)).toBeInTheDocument();
      expect(screen.queryByText(/null/i)).not.toBeInTheDocument();
    });

    it("should handle item with undefined notes gracefully", () => {
      const itemWithUndefinedNotes = {
        ...mockItem,
        customerNotes: undefined,
      };

      render(<CartItem item={itemWithUndefinedNotes} {...mockCallbacks} />);

      expect(screen.getByText(/Rose Bouquet/i)).toBeInTheDocument();
      expect(screen.queryByText(/undefined/i)).not.toBeInTheDocument();
    });

    it("should handle add-ons with missing prices", () => {
      const itemWithIncompeteAddOns = {
        ...mockItem,
        selectedAddOns: [{ name: "Gift Box" }, { title: "Card" }],
      };

      render(<CartItem item={itemWithIncompeteAddOns} {...mockCallbacks} />);

      expect(screen.getByText(/Gift Box: 0 kr/i)).toBeInTheDocument();
      expect(screen.getByText(/Card: 0 kr/i)).toBeInTheDocument();
    });

    it("should handle very long product names", () => {
      const longNameItem = {
        ...mockItem,
        name: "A Very Long Product Name That Should Still Display Correctly Without Breaking The Layout Or Causing Issues",
      };

      render(<CartItem item={longNameItem} {...mockCallbacks} />);

      expect(
        screen.getByText(
          /A Very Long Product Name That Should Still Display Correctly/i
        )
      ).toBeInTheDocument();
    });

    it("should handle very long customer notes", () => {
      const longNotesItem = {
        ...mockItem,
        customerNotes:
          "This is a very long customer note that contains detailed instructions about the product handling and delivery preferences. It should display properly without breaking the layout.",
      };

      render(<CartItem item={longNotesItem} {...mockCallbacks} />);

      expect(
        screen.getByText(
          /This is a very long customer note that contains detailed instructions/i
        )
      ).toBeInTheDocument();
    });

    it("should handle large quantities correctly", () => {
      const largeQtyItem = { ...mockItem, quantity: 100 };

      render(<CartItem item={largeQtyItem} {...mockCallbacks} />);

      expect(screen.getByText(/100 x Rose Bouquet/i)).toBeInTheDocument();
      const expectedTotal = 299.99 * 100;
      expect(
        screen.getByText(new RegExp(expectedTotal.toString()))
      ).toBeInTheDocument();
    });

    it("should handle decimal prices correctly", () => {
      const decimalPriceItem = { ...mockItem, price: 99.99 };

      render(<CartItem item={decimalPriceItem} {...mockCallbacks} />);

      expect(screen.getByText(/99.99 kr pr\. stk/i)).toBeInTheDocument();
      const expectedTotal = 99.99 * 2;
      expect(
        screen.getByText(new RegExp(expectedTotal.toString()))
      ).toBeInTheDocument();
    });
  });
});
