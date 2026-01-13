CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price_points INTEGER[] DEFAULT '{}',
    events TEXT[] DEFAULT '{}',
    added_product INTEGER[] DEFAULT '{}',
    image_url TEXT,
    thumbnail_url TEXT,
    image_urls JSONB DEFAULT '[]',
    thumbnail_urls JSONB DEFAULT '[]',
    multiplePurchase BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP

);

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT gen_random_uuid() UNIQUE,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT CHECK (role IN ('user', 'admin')) DEFAULT 'user' NOT NULL
);

CREATE TABLE orders(
    id SERIAL PRIMARY KEY,
    user_id UUID REFERENCES users(uuid) ON DELETE SET NULL,
    products JSONB NOT NULL DEFAULT '[]',
    total_amount NUMERIC(10, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    delivery BOOLEAN DEFAULT FALSE,
    delivered_at TIMESTAMP NULL,
    delivery_address TEXT,
    customer_info JSONB,
    delivery_status TEXT CHECK (delivery_status IN ('registered', 'todays_delivery', 'collected', 'delivered', 'cancelled')) DEFAULT 'registered'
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
    tiktok_url TEXT,
    twitter_url TEXT,
    description TEXT,
    store_image_url TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE notes (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);