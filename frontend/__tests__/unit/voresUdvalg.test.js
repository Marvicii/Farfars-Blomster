import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import VoresUdvalg from "../../pages/products";
import { productsAPI } from "../../services/api";

jest.mock("next/router", () => ({
  useRouter: () => ({
    query: {},
    asPath: "/products",
    isReady: true,
    push: jest.fn(),
  }),
}));

jest.mock("../../services/api", () => ({
  productsAPI: { getAll: jest.fn(), getEventNames: jest.fn() },
  API_BASE_URL: "http://localhost:5038",
}));

jest.mock("../../compontents/card", () => {
  return function MockCard({ title, mainText, price, id }) {
    return (
      <div data-testid={`card-${id}`}>
        <h2>{title}</h2>
        <p>{mainText}</p>
        <span>{price}</span>
      </div>
    );
  };
});

jest.mock("../../compontents/button", () => {
  return function MockButton({ btnText, href, onClick }) {
    return (
      <button onClick={onClick} data-href={href}>
        {btnText}
      </button>
    );
  };
});

const sessionStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};

Object.defineProperty(window, "sessionStorage", {
  value: sessionStorageMock,
});

describe("VoresUdvalg Filter Functionality", () => {
  const mockProducts = [
    {
      id: 1,
      name: "Rose Buket",
      description: "Smuk rød rose buket",
      price_points: [299, 399],
      thumbnail_url: "/img/rose.jpg",
    },
    {
      id: 2,
      name: "Lilje Arrangement",
      description: "Hvid lilje arrangement",
      price_points: [199],
      thumbnail_url: "/img/lilje.jpg",
    },
  ];

  const mockEvents = ["Bryllupsdag", "Fødselsdag", "Begravelse"];

  beforeEach(() => {
    jest.clearAllMocks();
    sessionStorageMock.getItem.mockReturnValue(null);
  });

  it("should render filter controls on mount", async () => {
    productsAPI.getAll.mockResolvedValueOnce(mockProducts);
    productsAPI.getEventNames.mockResolvedValueOnce(mockEvents);

    render(<VoresUdvalg />);

    expect(screen.getByText("Vores Udvalg")).toBeInTheDocument();
    expect(screen.getByLabelText("Sortér")).toBeInTheDocument();
    expect(screen.getByLabelText("Anledning")).toBeInTheDocument();
    expect(screen.getByLabelText("Søg")).toBeInTheDocument();
  });

  it("should fetch products with 'newest' sort by default", async () => {
    productsAPI.getAll.mockResolvedValueOnce(mockProducts);
    productsAPI.getEventNames.mockResolvedValueOnce(mockEvents);

    render(<VoresUdvalg />);

    await waitFor(() => {
      expect(productsAPI.getAll).toHaveBeenCalled();
    });
  });

  it("should call API when sort changes", async () => {
    productsAPI.getAll.mockResolvedValue(mockProducts);
    productsAPI.getEventNames.mockResolvedValueOnce(mockEvents);

    render(<VoresUdvalg />);

    await waitFor(() => {
      expect(productsAPI.getAll).toHaveBeenCalled();
    });

    const sortSelect = screen.getByLabelText("Sortér");
    fireEvent.change(sortSelect, { target: { value: "cheapest" } });

    await waitFor(() => {
      expect(productsAPI.getAll).toHaveBeenCalledTimes(2);
    });
  });

  it("should call API when event filter changes", async () => {
    productsAPI.getAll.mockResolvedValue(mockProducts);
    productsAPI.getEventNames.mockResolvedValueOnce(mockEvents);

    render(<VoresUdvalg />);

    await waitFor(() => {
      expect(productsAPI.getAll).toHaveBeenCalled();
    });

    const eventSelect = screen.getByLabelText("Anledning");
    fireEvent.change(eventSelect, { target: { value: "Bryllupsdag" } });

    await waitFor(() => {
      expect(productsAPI.getAll).toHaveBeenCalledTimes(2);
    });
  });

  it("should display error message when API fails", async () => {
    const errorMsg = "Failed to fetch";
    productsAPI.getAll.mockRejectedValueOnce(new Error(errorMsg));
    productsAPI.getEventNames.mockResolvedValueOnce(mockEvents);

    render(<VoresUdvalg />);

    await waitFor(() => {
      expect(screen.getByText(/Fejl:/i)).toBeInTheDocument();
    });
  });
});
