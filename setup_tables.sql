CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    thumbnail_url TEXT,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    max_price NUMERIC(10, 2) NOT NULL,
    min_price NUMERIC(10, 2) NOT NULL,
    events INTEGER[] DEFAULT '{}',
    added_product INTEGER[] DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE Users (
    id SERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT gen_random_uuid() UNIQUE,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT CHECK (role IN ('user', 'admin')) DEFAULT 'user' NOT NULL
);

CREATE TABLE Orders(
    id SERIAL PRIMARY KEY,
    user_id UUID REFERENCES Users(uuid) ON DELETE SET NULL,
    products JSONB NOT NULL DEFAULT '[]',
    total_amount NUMERIC(10, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    delivery BOOLEAN DEFAULT FALSE,
    delivered_at TIMESTAMP NULL,
    delivery_address TEXT
);

CREATE TABLE store_info (
    id SERIAL PRIMARY KEY,
    store_name VARCHAR(255) NOT NULL DEFAULT 'Farfars Blomster',
    phone VARCHAR(50),
    email VARCHAR(255),
    address TEXT,
    city VARCHAR(100),
    postal_code VARCHAR(20),
    country VARCHAR(100) DEFAULT 'Danmark',
    cvr VARCHAR(50),
    opening_hours JSONB DEFAULT '{}',
    facebook_url TEXT,
    instagram_url TEXT,
    description TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);