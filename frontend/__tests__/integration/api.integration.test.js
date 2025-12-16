import { productsAPI } from '../../services/api';

// Integration tests - requires backend to be running
// These tests make real HTTP calls to the backend

describe('API Integration Tests', () => {
    // Set a longer timeout for integration tests since they involve real network calls
    jest.setTimeout(10000);

    let createdProductId;

    describe('Full CRUD Flow Integration', () => {
        it('should create a new product via real API', async () => {
            const newProduct = {
                name: 'Integration Test Product',
                description: 'Created by integration test',
                price: 99.99,
                stock: 50
            };

            const result = await productsAPI.create(newProduct);

            expect(result).toHaveProperty('id');
            expect(result.name).toBe(newProduct.name);
            expect(result.description).toBe(newProduct.description);
            expect(result.price).toBe(newProduct.price);

            // Store the ID for subsequent tests
            createdProductId = result.id;
        });

        it('should fetch all products from backend', async () => {
            const products = await productsAPI.getAll();

            expect(Array.isArray(products)).toBe(true);
            expect(products.length).toBeGreaterThan(0);
            
            // Verify the product we created exists
            const ourProduct = products.find(p => p.id === createdProductId);
            expect(ourProduct).toBeDefined();
            expect(ourProduct.name).toBe('Integration Test Product');
        });

        it('should fetch a single product by ID from backend', async () => {
            const product = await productsAPI.getById(createdProductId);

            expect(product).toBeDefined();
            expect(product.id).toBe(createdProductId);
            expect(product.name).toBe('Integration Test Product');
            expect(product.price).toBe(99.99);
        });

        it('should update a product via real API', async () => {
            const updatedData = {
                name: 'Updated Integration Test Product',
                description: 'Updated by integration test',
                price: 149.99,
                stock: 75
            };

            const result = await productsAPI.update(createdProductId, updatedData);

            expect(result.id).toBe(createdProductId);
            expect(result.name).toBe(updatedData.name);
            expect(result.description).toBe(updatedData.description);
            expect(result.price).toBe(updatedData.price);
        });

        it('should verify the update persisted in backend', async () => {
            const product = await productsAPI.getById(createdProductId);

            expect(product.name).toBe('Updated Integration Test Product');
            expect(product.price).toBe(149.99);
        });

        it('should delete a product via real API', async () => {
            const result = await productsAPI.delete(createdProductId);

            expect(result).toBeDefined();
        });

        it('should verify the product was deleted from backend', async () => {
            try {
                await productsAPI.getById(createdProductId);
                // If we get here, the test should fail
                fail('Expected getById to throw an error for deleted product');
            } catch (error) {
                expect(error.message).toMatch(/404|Not Found/);
            }
        });
    });

    describe('Error Handling Integration', () => {
        it('should handle 404 errors from backend', async () => {
            const nonExistentId = 999999;

            try {
                await productsAPI.getById(nonExistentId);
                fail('Expected getById to throw an error');
            } catch (error) {
                expect(error.message).toMatch(/404|Not Found/);
            }
        });

        it('should handle validation errors from backend', async () => {
            const invalidProduct = {
                // Missing required fields
            };

            try {
                await productsAPI.create(invalidProduct);
                fail('Expected create to throw an error');
            } catch (error) {
                expect(error.message).toMatch(/400|Bad Request|Error/i);
            }
        });
    });

    describe('Backend Connection', () => {
        it('should successfully connect to backend server', async () => {
            // This test verifies that the backend is running and accessible
            await expect(productsAPI.getAll()).resolves.toBeDefined();
        });
    });
});
