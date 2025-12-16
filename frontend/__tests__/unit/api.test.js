import { productsAPI, API_BASE_URL } from '../../services/api';

// Mock the global fetch function
global.fetch = jest.fn();

describe('API Service Tests', () => {
    beforeEach(() => {
        // Clear all mocks before each test
        jest.clearAllMocks();
    });

    describe('productsAPI', () => {
        describe('getAll', () => {
            it('should fetch all products successfully', async () => {
                const mockProducts = [
                    { id: 1, name: 'Product 1', price: 10 },
                    { id: 2, name: 'Product 2', price: 20 },
                ];

                global.fetch.mockResolvedValueOnce({
                    ok: true,
                    json: async () => mockProducts,
                });

                const result = await productsAPI.getAll();

                expect(global.fetch).toHaveBeenCalledWith(
                    `${API_BASE_URL}/api/products`,
                    expect.objectContaining({
                        headers: expect.objectContaining({
                            'Content-Type': 'application/json',
                        }),
                        credentials: 'include',
                    })
                );
                expect(result).toEqual(mockProducts);
            });

            it('should throw error when fetch fails', async () => {
                global.fetch.mockResolvedValueOnce({
                    ok: false,
                    status: 500,
                    statusText: 'Internal Server Error',
                });

                await expect(productsAPI.getAll()).rejects.toThrow(
                    'API Error: 500 Internal Server Error'
                );
            });
        });

        describe('getById', () => {
            it('should fetch a single product by ID', async () => {
                const mockProduct = { id: 1, name: 'Product 1', price: 10 };
                const productId = 1;

                global.fetch.mockResolvedValueOnce({
                    ok: true,
                    json: async () => mockProduct,
                });

                const result = await productsAPI.getById(productId);

                expect(global.fetch).toHaveBeenCalledWith(
                    `${API_BASE_URL}/api/products/${productId}`,
                    expect.objectContaining({
                        headers: expect.objectContaining({
                            'Content-Type': 'application/json',
                        }),
                        credentials: 'include',
                    })
                );
                expect(result).toEqual(mockProduct);
            });

            it('should throw error when product not found', async () => {
                global.fetch.mockResolvedValueOnce({
                    ok: false,
                    status: 404,
                    statusText: 'Not Found',
                });

                await expect(productsAPI.getById(999)).rejects.toThrow(
                    'API Error: 404 Not Found'
                );
            });
        });

        describe('create', () => {
            it('should create a new product', async () => {
                const newProduct = { name: 'New Product', price: 30 };
                const createdProduct = { id: 3, ...newProduct };

                global.fetch.mockResolvedValueOnce({
                    ok: true,
                    json: async () => createdProduct,
                });

                const result = await productsAPI.create(newProduct);

                expect(global.fetch).toHaveBeenCalledWith(
                    `${API_BASE_URL}/api/products`,
                    expect.objectContaining({
                        method: 'POST',
                        headers: expect.objectContaining({
                            'Content-Type': 'application/json',
                        }),
                        body: JSON.stringify(newProduct),
                        credentials: 'include',
                    })
                );
                expect(result).toEqual(createdProduct);
            });

            it('should throw error when creation fails', async () => {
                const newProduct = { name: 'New Product', price: 30 };

                global.fetch.mockResolvedValueOnce({
                    ok: false,
                    status: 400,
                    statusText: 'Bad Request',
                });

                await expect(productsAPI.create(newProduct)).rejects.toThrow(
                    'API Error: 400 Bad Request'
                );
            });
        });

        describe('update', () => {
            it('should update an existing product', async () => {
                const productId = 1;
                const updatedData = { name: 'Updated Product', price: 50 };
                const updatedProduct = { id: productId, ...updatedData };

                global.fetch.mockResolvedValueOnce({
                    ok: true,
                    json: async () => updatedProduct,
                });

                const result = await productsAPI.update(productId, updatedData);

                expect(global.fetch).toHaveBeenCalledWith(
                    `${API_BASE_URL}/api/products/${productId}`,
                    expect.objectContaining({
                        method: 'PUT',
                        headers: expect.objectContaining({
                            'Content-Type': 'application/json',
                        }),
                        body: JSON.stringify(updatedData),
                        credentials: 'include',
                    })
                );
                expect(result).toEqual(updatedProduct);
            });

            it('should throw error when update fails', async () => {
                global.fetch.mockResolvedValueOnce({
                    ok: false,
                    status: 404,
                    statusText: 'Not Found',
                });

                await expect(productsAPI.update(999, {})).rejects.toThrow(
                    'API Error: 404 Not Found'
                );
            });
        });

        describe('delete', () => {
            it('should delete a product', async () => {
                const productId = 1;
                const deleteResponse = { message: 'Product deleted' };

                global.fetch.mockResolvedValueOnce({
                    ok: true,
                    json: async () => deleteResponse,
                });

                const result = await productsAPI.delete(productId);

                expect(global.fetch).toHaveBeenCalledWith(
                    `${API_BASE_URL}/api/products/${productId}`,
                    expect.objectContaining({
                        method: 'DELETE',
                        headers: expect.objectContaining({
                            'Content-Type': 'application/json',
                        }),
                        credentials: 'include',
                    })
                );
                expect(result).toEqual(deleteResponse);
            });

            it('should throw error when deletion fails', async () => {
                global.fetch.mockResolvedValueOnce({
                    ok: false,
                    status: 404,
                    statusText: 'Not Found',
                });

                await expect(productsAPI.delete(999)).rejects.toThrow(
                    'API Error: 404 Not Found'
                );
            });
        });

        describe('Network Error Handling', () => {
            it('should handle network connection errors', async () => {
                global.fetch.mockRejectedValueOnce(new Error('Failed to fetch'));

                await expect(productsAPI.getAll()).rejects.toThrow(
                    'Unable to connect to backend server. Make sure it is running on'
                );
            });

            it('should handle generic fetch errors', async () => {
                const errorMessage = 'Some other error';
                global.fetch.mockRejectedValueOnce(new Error(errorMessage));

                await expect(productsAPI.getAll()).rejects.toThrow(errorMessage);
            });
        });
    });
});
