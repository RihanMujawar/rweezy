-- ---------------------------------------------------------------------------
-- Rweezy demo seed data
--
--   Run with:
--     psql "$DATABASE_URL" -f backend-rust/scripts/seed_demo.sql
--
--   Every demo account uses the password: Rweezy@123
--
--   Role            Phone           Email
--   --------------  --------------  ----------------------------
--   Admin           +919800000001   admin1@rweezy.local
--   Admin           +919800000002   admin2@rweezy.local
--   Customer        +919800000011   customer1@rweezy.local
--   Customer        +919800000012   customer2@rweezy.local
--   Hotel manager   +919800000021   hotel1@rweezy.local
--   Hotel manager   +919800000022   hotel2@rweezy.local
--   Grocery manager +919800000031   grocery1@rweezy.local
--   Grocery manager +919800000032   grocery2@rweezy.local
--   Delivery boy    +919800000041   delivery1@rweezy.local
--   Delivery boy    +919800000042   delivery2@rweezy.local
--   Rider           +919800000051   rider1@rweezy.local
--   Rider           +919800000052   rider2@rweezy.local
--   All-in-One      +919800000061   partner1@rweezy.local
--   All-in-One      +919800000062   partner2@rweezy.local
--
-- The script is safe to run more than once: every row uses a fixed id and
-- ON CONFLICT DO NOTHING/UPDATE, so existing demo data is left in place.
-- ---------------------------------------------------------------------------

SET search_path TO rweezy, public;

BEGIN;

-- ---------------------------------------------------------------------------
-- Users
-- ---------------------------------------------------------------------------

INSERT INTO rweezy.users (id, email, phone, password_hash, created_at, updated_at) VALUES
  ('a0000000-0000-4000-8000-000000000001', 'admin1@rweezy.local',    '+919800000001', '$2b$10$09MugcQOmhc09XXXPzjSte8g7IiElzhOXLi8I..3pe0e/pXW.5zyS', now(), now()),
  ('a0000000-0000-4000-8000-000000000002', 'admin2@rweezy.local',    '+919800000002', '$2b$10$09MugcQOmhc09XXXPzjSte8g7IiElzhOXLi8I..3pe0e/pXW.5zyS', now(), now()),
  ('c0000000-0000-4000-8000-000000000011', 'customer1@rweezy.local', '+919800000011', '$2b$10$09MugcQOmhc09XXXPzjSte8g7IiElzhOXLi8I..3pe0e/pXW.5zyS', now(), now()),
  ('c0000000-0000-4000-8000-000000000012', 'customer2@rweezy.local', '+919800000012', '$2b$10$09MugcQOmhc09XXXPzjSte8g7IiElzhOXLi8I..3pe0e/pXW.5zyS', now(), now()),
  ('b0000000-0000-4000-8000-000000000021', 'hotel1@rweezy.local',    '+919800000021', '$2b$10$09MugcQOmhc09XXXPzjSte8g7IiElzhOXLi8I..3pe0e/pXW.5zyS', now(), now()),
  ('b0000000-0000-4000-8000-000000000022', 'hotel2@rweezy.local',    '+919800000022', '$2b$10$09MugcQOmhc09XXXPzjSte8g7IiElzhOXLi8I..3pe0e/pXW.5zyS', now(), now()),
  ('b0000000-0000-4000-8000-000000000031', 'grocery1@rweezy.local',  '+919800000031', '$2b$10$09MugcQOmhc09XXXPzjSte8g7IiElzhOXLi8I..3pe0e/pXW.5zyS', now(), now()),
  ('b0000000-0000-4000-8000-000000000032', 'grocery2@rweezy.local',  '+919800000032', '$2b$10$09MugcQOmhc09XXXPzjSte8g7IiElzhOXLi8I..3pe0e/pXW.5zyS', now(), now()),
  ('d0000000-0000-4000-8000-000000000041', 'delivery1@rweezy.local', '+919800000041', '$2b$10$09MugcQOmhc09XXXPzjSte8g7IiElzhOXLi8I..3pe0e/pXW.5zyS', now(), now()),
  ('d0000000-0000-4000-8000-000000000042', 'delivery2@rweezy.local', '+919800000042', '$2b$10$09MugcQOmhc09XXXPzjSte8g7IiElzhOXLi8I..3pe0e/pXW.5zyS', now(), now()),
  ('e0000000-0000-4000-8000-000000000051', 'rider1@rweezy.local',    '+919800000051', '$2b$10$09MugcQOmhc09XXXPzjSte8g7IiElzhOXLi8I..3pe0e/pXW.5zyS', now(), now()),
  ('e0000000-0000-4000-8000-000000000052', 'rider2@rweezy.local',    '+919800000052', '$2b$10$09MugcQOmhc09XXXPzjSte8g7IiElzhOXLi8I..3pe0e/pXW.5zyS', now(), now()),
  ('f0000000-0000-4000-8000-000000000061', 'partner1@rweezy.local',  '+919800000061', '$2b$10$09MugcQOmhc09XXXPzjSte8g7IiElzhOXLi8I..3pe0e/pXW.5zyS', now(), now()),
  ('f0000000-0000-4000-8000-000000000062', 'partner2@rweezy.local',  '+919800000062', '$2b$10$09MugcQOmhc09XXXPzjSte8g7IiElzhOXLi8I..3pe0e/pXW.5zyS', now(), now())
ON CONFLICT (id) DO UPDATE
  SET email = EXCLUDED.email,
      phone = EXCLUDED.phone,
      password_hash = EXCLUDED.password_hash,
      updated_at = now();

-- ---------------------------------------------------------------------------
-- Profiles
-- ---------------------------------------------------------------------------

INSERT INTO rweezy.profiles (id, full_name, phone, town_name, pincode, created_at, updated_at) VALUES
  ('a0000000-0000-4000-8000-000000000001', 'Aarav Admin',      '+919800000001', 'Bengaluru', '560001', now(), now()),
  ('a0000000-0000-4000-8000-000000000002', 'Ananya Admin',     '+919800000002', 'Bengaluru', '560001', now(), now()),
  ('c0000000-0000-4000-8000-000000000011', 'Rohan Mehta',      '+919800000011', 'Bengaluru', '560038', now(), now()),
  ('c0000000-0000-4000-8000-000000000012', 'Priya Nair',       '+919800000012', 'Bengaluru', '560034', now(), now()),
  ('b0000000-0000-4000-8000-000000000021', 'Vikram Rao',       '+919800000021', 'Bengaluru', '560038', now(), now()),
  ('b0000000-0000-4000-8000-000000000022', 'Neha Shetty',      '+919800000022', 'Bengaluru', '560034', now(), now()),
  ('b0000000-0000-4000-8000-000000000031', 'Suresh Kumar',     '+919800000031', 'Bengaluru', '560038', now(), now()),
  ('b0000000-0000-4000-8000-000000000032', 'Kavya Reddy',      '+919800000032', 'Bengaluru', '560034', now(), now()),
  ('d0000000-0000-4000-8000-000000000041', 'Imran Khan',       '+919800000041', 'Bengaluru', '560038', now(), now()),
  ('d0000000-0000-4000-8000-000000000042', 'Deepak Yadav',     '+919800000042', 'Bengaluru', '560034', now(), now()),
  ('e0000000-0000-4000-8000-000000000051', 'Arjun Singh',      '+919800000051', 'Bengaluru', '560038', now(), now()),
  ('e0000000-0000-4000-8000-000000000052', 'Sana Sheikh',      '+919800000052', 'Bengaluru', '560034', now(), now()),
  ('f0000000-0000-4000-8000-000000000061', 'Kabir Malhotra',   '+919800000061', 'Bengaluru', '560038', now(), now()),
  ('f0000000-0000-4000-8000-000000000062', 'Meera Iyer',       '+919800000062', 'Bengaluru', '560034', now(), now())
ON CONFLICT (id) DO UPDATE
  SET full_name = EXCLUDED.full_name,
      phone = EXCLUDED.phone,
      town_name = EXCLUDED.town_name,
      pincode = EXCLUDED.pincode,
      updated_at = now();

-- ---------------------------------------------------------------------------
-- Roles
-- ---------------------------------------------------------------------------

INSERT INTO rweezy.user_roles (id, user_id, role, created_at) VALUES
  (gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'admin'::rweezy.AppRole, now()),
  (gen_random_uuid(), 'a0000000-0000-4000-8000-000000000002', 'admin'::rweezy.AppRole, now()),
  (gen_random_uuid(), 'c0000000-0000-4000-8000-000000000011', 'customer'::rweezy.AppRole, now()),
  (gen_random_uuid(), 'c0000000-0000-4000-8000-000000000012', 'customer'::rweezy.AppRole, now()),
  (gen_random_uuid(), 'b0000000-0000-4000-8000-000000000021', 'hotel_manager'::rweezy.AppRole, now()),
  (gen_random_uuid(), 'b0000000-0000-4000-8000-000000000022', 'hotel_manager'::rweezy.AppRole, now()),
  (gen_random_uuid(), 'b0000000-0000-4000-8000-000000000031', 'grocery_manager'::rweezy.AppRole, now()),
  (gen_random_uuid(), 'b0000000-0000-4000-8000-000000000032', 'grocery_manager'::rweezy.AppRole, now()),
  (gen_random_uuid(), 'd0000000-0000-4000-8000-000000000041', 'delivery_boy'::rweezy.AppRole, now()),
  (gen_random_uuid(), 'd0000000-0000-4000-8000-000000000042', 'delivery_boy'::rweezy.AppRole, now()),
  (gen_random_uuid(), 'e0000000-0000-4000-8000-000000000051', 'rider'::rweezy.AppRole, now()),
  (gen_random_uuid(), 'e0000000-0000-4000-8000-000000000052', 'rider'::rweezy.AppRole, now()),
  (gen_random_uuid(), 'f0000000-0000-4000-8000-000000000061', 'all_in_one_partner'::rweezy.AppRole, now()),
  (gen_random_uuid(), 'f0000000-0000-4000-8000-000000000062', 'all_in_one_partner'::rweezy.AppRole, now())
ON CONFLICT (user_id, role) DO NOTHING;

-- ---------------------------------------------------------------------------
-- Restaurants and menus
-- ---------------------------------------------------------------------------

INSERT INTO rweezy.restaurants
  (id, manager_id, name, description, address, image_url, is_open, town_name, pincode, lat, lng, delivery_radius_km, created_at, updated_at)
VALUES
  ('20000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000021',
   'Spice Route Kitchen', 'North Indian comfort food cooked fresh to order.',
   '12, 5th Cross, Indiranagar, Bengaluru', 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
   true, 'Bengaluru', '560038', 12.9719, 77.6412, 6.0, now(), now()),
  ('20000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000022',
   'Coastal Curry House', 'Goan and Mangalorean coastal favourites.',
   '45, 80 Feet Road, Koramangala, Bengaluru', 'https://images.unsplash.com/photo-1600891964599-f61ba0e24092?auto=format&fit=crop&w=800&q=80',
   true, 'Bengaluru', '560034', 12.9352, 77.6245, 5.0, now(), now())
ON CONFLICT (id) DO UPDATE
  SET manager_id = EXCLUDED.manager_id,
      name = EXCLUDED.name,
      description = EXCLUDED.description,
      address = EXCLUDED.address,
      image_url = EXCLUDED.image_url,
      is_open = EXCLUDED.is_open,
      town_name = EXCLUDED.town_name,
      pincode = EXCLUDED.pincode,
      lat = EXCLUDED.lat,
      lng = EXCLUDED.lng,
      delivery_radius_km = EXCLUDED.delivery_radius_km,
      updated_at = now();

INSERT INTO rweezy.menu_items
  (id, restaurant_id, name, description, price, image_url, category, is_available, is_veg, prep_time_minutes, is_special, modifiers, created_at, updated_at)
VALUES
  ('21000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001',
   'Paneer Butter Masala', 'Creamy tomato gravy with soft paneer cubes.', 280.00,
   'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=800&q=80',
   'Mains', true, true, 20, true, '[]'::jsonb, now(), now()),
  ('21000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001',
   'Chicken Biryani', 'Fragrant basmati rice layered with spiced chicken.', 320.00,
   'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80',
   'Biryani', true, false, 25, true, '[]'::jsonb, now(), now()),
  ('21000000-0000-4000-8000-000000000003', '20000000-0000-4000-8000-000000000001',
   'Garlic Naan', 'Tandoor-baked naan brushed with garlic butter.', 60.00,
   'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80',
   'Breads', true, true, 8, false, '[]'::jsonb, now(), now()),
  ('21000000-0000-4000-8000-000000000004', '20000000-0000-4000-8000-000000000001',
   'Veg Spring Rolls', 'Crisp rolls stuffed with seasoned vegetables.', 180.00,
   'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
   'Starters', true, true, 12, false, '[]'::jsonb, now(), now()),
  ('21000000-0000-4000-8000-000000000005', '20000000-0000-4000-8000-000000000001',
   'Masala Chai', 'House-blend tea simmered with spices and milk.', 40.00,
   'https://images.unsplash.com/photo-1561336313-0bd5e0b27ec8?auto=format&fit=crop&w=800&q=80',
   'Beverages', true, true, 5, false, '[]'::jsonb, now(), now()),
  ('21000000-0000-4000-8000-000000000006', '20000000-0000-4000-8000-000000000002',
   'Goan Fish Curry', 'Tangy coconut curry with fresh kingfish.', 360.00,
   'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80',
   'Mains', true, false, 22, true, '[]'::jsonb, now(), now()),
  ('21000000-0000-4000-8000-000000000007', '20000000-0000-4000-8000-000000000002',
   'Prawn Fried Rice', 'Wok-tossed rice with prawns and coastal spices.', 300.00,
   'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80',
   'Rice', true, false, 18, false, '[]'::jsonb, now(), now()),
  ('21000000-0000-4000-8000-000000000008', '20000000-0000-4000-8000-000000000002',
   'Appam', 'Lacy fermented rice pancakes with crisp edges.', 50.00,
   'https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=800&q=80',
   'Breads', true, true, 8, false, '[]'::jsonb, now(), now()),
  ('21000000-0000-4000-8000-000000000009', '20000000-0000-4000-8000-000000000002',
   'Chicken Ghee Roast', 'Mangalorean chicken roasted in ghee and red chillies.', 340.00,
   'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=800&q=80',
   'Starters', true, false, 20, true, '[]'::jsonb, now(), now()),
  ('21000000-0000-4000-8000-000000000010', '20000000-0000-4000-8000-000000000002',
   'Filter Coffee', 'Strong South Indian filter coffee with frothy milk.', 45.00,
   'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80',
   'Beverages', true, true, 5, false, '[]'::jsonb, now(), now())
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------------------
-- Grocery stores and items
-- ---------------------------------------------------------------------------

INSERT INTO rweezy.grocery_stores
  (id, manager_id, name, description, address, image_url, is_open, town_name, pincode, lat, lng, delivery_radius_km, created_at, updated_at)
VALUES
  ('30000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000031',
   'Fresh Basket Market', 'Everyday groceries, fruit and dairy delivered fresh.',
   '18, 100 Feet Road, Indiranagar, Bengaluru', 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=800&q=80',
   true, 'Bengaluru', '560038', 12.9700, 77.6400, 5.0, now(), now()),
  ('30000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000032',
   'Daily Needs Superstore', 'A neighbourhood store for all your daily essentials.',
   '72, 5th Block, Koramangala, Bengaluru', 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80',
   true, 'Bengaluru', '560034', 12.9340, 77.6260, 5.0, now(), now())
ON CONFLICT (id) DO UPDATE
  SET manager_id = EXCLUDED.manager_id,
      name = EXCLUDED.name,
      description = EXCLUDED.description,
      address = EXCLUDED.address,
      image_url = EXCLUDED.image_url,
      is_open = EXCLUDED.is_open,
      town_name = EXCLUDED.town_name,
      pincode = EXCLUDED.pincode,
      lat = EXCLUDED.lat,
      lng = EXCLUDED.lng,
      delivery_radius_km = EXCLUDED.delivery_radius_km,
      updated_at = now();

INSERT INTO rweezy.grocery_items
  (id, store_id, name, description, price, image_url, category, is_available, stock_quantity, low_stock_threshold, unit, aisle_location, created_at, updated_at)
VALUES
  ('31000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', 'Amul Gold Milk 1L', 'Full cream milk, pasteurised.', 66.00, NULL, 'Dairy', true, 40, 10, '1 L', 'A1', now(), now()),
  ('31000000-0000-4000-8000-000000000002', '30000000-0000-4000-8000-000000000001', 'Brown Bread', 'Soft whole wheat brown bread.', 45.00, NULL, 'Bakery', true, 25, 8, '400 g', 'B2', now(), now()),
  ('31000000-0000-4000-8000-000000000003', '30000000-0000-4000-8000-000000000001', 'Free Range Eggs', 'Farm-fresh brown eggs.', 90.00, NULL, 'Dairy', true, 30, 10, '6 pcs', 'A2', now(), now()),
  ('31000000-0000-4000-8000-000000000004', '30000000-0000-4000-8000-000000000001', 'Basmati Rice 5kg', 'Long-grain aged basmati rice.', 520.00, NULL, 'Staples', true, 15, 5, '5 kg', 'C1', now(), now()),
  ('31000000-0000-4000-8000-000000000005', '30000000-0000-4000-8000-000000000001', 'Tomatoes', 'Firm, ripe tomatoes.', 38.00, NULL, 'Produce', true, 20, 6, '1 kg', 'D1', now(), now()),
  ('31000000-0000-4000-8000-000000000006', '30000000-0000-4000-8000-000000000001', 'Bananas', 'Naturally ripened bananas.', 55.00, NULL, 'Produce', true, 25, 8, '1 dozen', 'D2', now(), now()),
  ('31000000-0000-4000-8000-000000000007', '30000000-0000-4000-8000-000000000001', 'Sunflower Oil 1L', 'Refined sunflower cooking oil.', 145.00, NULL, 'Staples', true, 18, 6, '1 L', 'C2', now(), now()),
  ('31000000-0000-4000-8000-000000000008', '30000000-0000-4000-8000-000000000001', 'Greek Yogurt', 'Thick, creamy plain yogurt.', 85.00, NULL, 'Dairy', true, 22, 6, '400 g', 'A3', now(), now()),
  ('31000000-0000-4000-8000-000000000011', '30000000-0000-4000-8000-000000000002', 'Tata Salt 1kg', 'Iodised table salt.', 28.00, NULL, 'Staples', true, 50, 12, '1 kg', 'C1', now(), now()),
  ('31000000-0000-4000-8000-000000000012', '30000000-0000-4000-8000-000000000002', 'Aashirvaad Atta 5kg', 'Whole wheat chakki atta.', 260.00, NULL, 'Staples', true, 20, 5, '5 kg', 'C2', now(), now()),
  ('31000000-0000-4000-8000-000000000013', '30000000-0000-4000-8000-000000000002', 'Britannia Biscuits', 'Crunchy tea-time biscuits.', 35.00, NULL, 'Snacks', true, 60, 15, 'pack', 'E1', now(), now()),
  ('31000000-0000-4000-8000-000000000014', '30000000-0000-4000-8000-000000000002', 'Toor Dal 1kg', 'Unpolished split pigeon peas.', 160.00, NULL, 'Staples', true, 24, 6, '1 kg', 'C3', now(), now()),
  ('31000000-0000-4000-8000-000000000015', '30000000-0000-4000-8000-000000000002', 'Onions', 'Everyday red onions.', 42.00, NULL, 'Produce', true, 30, 8, '1 kg', 'D1', now(), now()),
  ('31000000-0000-4000-8000-000000000016', '30000000-0000-4000-8000-000000000002', 'Full Cream Milk 500ml', 'Fresh full cream milk.', 34.00, NULL, 'Dairy', true, 36, 10, '500 ml', 'A1', now(), now()),
  ('31000000-0000-4000-8000-000000000017', '30000000-0000-4000-8000-000000000002', 'Dish Soap', 'Lemon-scented dishwashing liquid.', 99.00, NULL, 'Household', true, 14, 5, '500 ml', 'F2', now(), now()),
  ('31000000-0000-4000-8000-000000000018', '30000000-0000-4000-8000-000000000002', 'Potato Chips', 'Salted crunchy potato chips.', 20.00, NULL, 'Snacks', true, 45, 12, 'pack', 'E2', now(), now())
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------------------
-- Saved addresses
-- ---------------------------------------------------------------------------

INSERT INTO rweezy.saved_addresses (id, user_id, label, address, lat, lng, is_default, created_at, updated_at) VALUES
  ('70000000-0000-4000-8000-000000000001', 'c0000000-0000-4000-8000-000000000011', 'Home', '12, 5th Cross, Indiranagar, Bengaluru 560038', 12.9719, 77.6412, true, now(), now()),
  ('70000000-0000-4000-8000-000000000002', 'c0000000-0000-4000-8000-000000000011', 'Office', '91 Springboard, Koramangala, Bengaluru 560034', 12.9352, 77.6245, false, now(), now()),
  ('70000000-0000-4000-8000-000000000003', 'c0000000-0000-4000-8000-000000000012', 'Home', '72, 5th Block, Koramangala, Bengaluru 560034', 12.9340, 77.6260, true, now(), now()),
  ('70000000-0000-4000-8000-000000000004', 'c0000000-0000-4000-8000-000000000012', 'Work', 'Prestige Tech Park, Marathahalli, Bengaluru 560103', 12.9560, 77.7010, false, now(), now())
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------------------
-- Food orders
-- ---------------------------------------------------------------------------

INSERT INTO rweezy.food_orders
  (id, customer_id, restaurant_id, delivery_boy_id, status, total, delivery_address, delivery_lat, delivery_lng,
   pickup_address, pickup_lat, pickup_lng, notes, payment_method, payment_status, delivery_pin,
   estimated_delivery_at, contactless_delivery, created_at, updated_at)
VALUES
  ('40000000-0000-4000-8000-000000000001', 'c0000000-0000-4000-8000-000000000011', '20000000-0000-4000-8000-000000000001', NULL,
   'pending'::rweezy.OrderStatus, 340.00, '12, 5th Cross, Indiranagar, Bengaluru 560038', 12.9719, 77.6412,
   '12, 5th Cross, Indiranagar, Bengaluru', 12.9719, 77.6412, 'Less spicy please', 'cash', 'pending', '4321',
   now() + interval '35 minutes', false, now() - interval '6 minutes', now() - interval '6 minutes'),
  ('40000000-0000-4000-8000-000000000002', 'c0000000-0000-4000-8000-000000000012', '20000000-0000-4000-8000-000000000001', NULL,
   'preparing'::rweezy.OrderStatus, 320.00, '72, 5th Block, Koramangala, Bengaluru 560034', 12.9340, 77.6260,
   '12, 5th Cross, Indiranagar, Bengaluru', 12.9719, 77.6412, NULL, 'upi', 'paid', '8765',
   now() + interval '25 minutes', true, now() - interval '18 minutes', now() - interval '8 minutes'),
  ('40000000-0000-4000-8000-000000000003', 'c0000000-0000-4000-8000-000000000011', '20000000-0000-4000-8000-000000000002', 'd0000000-0000-4000-8000-000000000041',
   'ready'::rweezy.OrderStatus, 410.00, '12, 5th Cross, Indiranagar, Bengaluru 560038', 12.9719, 77.6412,
   '45, 80 Feet Road, Koramangala, Bengaluru', 12.9352, 77.6245, 'Call on arrival', 'cash', 'pending', '2468',
   now() + interval '15 minutes', false, now() - interval '32 minutes', now() - interval '4 minutes'),
  ('40000000-0000-4000-8000-000000000004', 'c0000000-0000-4000-8000-000000000012', '20000000-0000-4000-8000-000000000002', 'd0000000-0000-4000-8000-000000000042',
   'delivered'::rweezy.OrderStatus, 345.00, '72, 5th Block, Koramangala, Bengaluru 560034', 12.9340, 77.6260,
   '45, 80 Feet Road, Koramangala, Bengaluru', 12.9352, 77.6245, NULL, 'upi', 'paid', '1357',
   now() - interval '2 hours', false, now() - interval '4 hours', now() - interval '2 hours')
ON CONFLICT (id) DO NOTHING;

INSERT INTO rweezy.food_order_items (id, order_id, menu_item_id, name, price, quantity, created_at) VALUES
  ('42000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000001', '21000000-0000-4000-8000-000000000001', 'Paneer Butter Masala', 280.00, 1, now()),
  ('42000000-0000-4000-8000-000000000002', '40000000-0000-4000-8000-000000000001', '21000000-0000-4000-8000-000000000003', 'Garlic Naan', 60.00, 1, now()),
  ('42000000-0000-4000-8000-000000000003', '40000000-0000-4000-8000-000000000002', '21000000-0000-4000-8000-000000000002', 'Chicken Biryani', 320.00, 1, now()),
  ('42000000-0000-4000-8000-000000000004', '40000000-0000-4000-8000-000000000003', '21000000-0000-4000-8000-000000000006', 'Goan Fish Curry', 360.00, 1, now()),
  ('42000000-0000-4000-8000-000000000005', '40000000-0000-4000-8000-000000000003', '21000000-0000-4000-8000-000000000008', 'Appam', 50.00, 1, now()),
  ('42000000-0000-4000-8000-000000000006', '40000000-0000-4000-8000-000000000004', '21000000-0000-4000-8000-000000000007', 'Prawn Fried Rice', 300.00, 1, now()),
  ('42000000-0000-4000-8000-000000000007', '40000000-0000-4000-8000-000000000004', '21000000-0000-4000-8000-000000000010', 'Filter Coffee', 45.00, 1, now())
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------------------
-- Grocery orders
-- ---------------------------------------------------------------------------

INSERT INTO rweezy.grocery_orders
  (id, customer_id, store_id, delivery_boy_id, status, total, delivery_address, delivery_lat, delivery_lng,
   pickup_address, pickup_lat, pickup_lng, notes, payment_method, payment_status, delivery_pin,
   estimated_delivery_at, contactless_delivery, created_at, updated_at)
VALUES
  ('41000000-0000-4000-8000-000000000001', 'c0000000-0000-4000-8000-000000000011', '30000000-0000-4000-8000-000000000001', NULL,
   'pending'::rweezy.OrderStatus, 111.00, '12, 5th Cross, Indiranagar, Bengaluru 560038', 12.9719, 77.6412,
   '18, 100 Feet Road, Indiranagar, Bengaluru', 12.9700, 77.6400, 'Ring the bell twice', 'cash', 'pending', '3344',
   now() + interval '40 minutes', false, now() - interval '5 minutes', now() - interval '5 minutes'),
  ('41000000-0000-4000-8000-000000000002', 'c0000000-0000-4000-8000-000000000012', '30000000-0000-4000-8000-000000000001', NULL,
   'preparing'::rweezy.OrderStatus, 183.00, '72, 5th Block, Koramangala, Bengaluru 560034', 12.9340, 77.6260,
   '18, 100 Feet Road, Indiranagar, Bengaluru', 12.9700, 77.6400, NULL, 'upi', 'paid', '7788',
   now() + interval '30 minutes', true, now() - interval '20 minutes', now() - interval '10 minutes'),
  ('41000000-0000-4000-8000-000000000003', 'c0000000-0000-4000-8000-000000000011', '30000000-0000-4000-8000-000000000002', 'd0000000-0000-4000-8000-000000000041',
   'picked_up'::rweezy.OrderStatus, 302.00, '12, 5th Cross, Indiranagar, Bengaluru 560038', 12.9719, 77.6412,
   '72, 5th Block, Koramangala, Bengaluru', 12.9340, 77.6260, NULL, 'cash', 'pending', '5566',
   now() + interval '10 minutes', false, now() - interval '45 minutes', now() - interval '3 minutes'),
  ('41000000-0000-4000-8000-000000000004', 'c0000000-0000-4000-8000-000000000012', '30000000-0000-4000-8000-000000000002', 'd0000000-0000-4000-8000-000000000042',
   'delivered'::rweezy.OrderStatus, 194.00, '72, 5th Block, Koramangala, Bengaluru 560034', 12.9340, 77.6260,
   '72, 5th Block, Koramangala, Bengaluru', 12.9340, 77.6260, 'Leave at door', 'upi', 'paid', '9900',
   now() - interval '1 day', true, now() - interval '1 day 45 minutes', now() - interval '1 day')
ON CONFLICT (id) DO NOTHING;

INSERT INTO rweezy.grocery_order_items (id, order_id, grocery_item_id, name, price, quantity, created_at) VALUES
  ('43000000-0000-4000-8000-000000000001', '41000000-0000-4000-8000-000000000001', '31000000-0000-4000-8000-000000000001', 'Amul Gold Milk 1L', 66.00, 1, now()),
  ('43000000-0000-4000-8000-000000000002', '41000000-0000-4000-8000-000000000001', '31000000-0000-4000-8000-000000000002', 'Brown Bread', 45.00, 1, now()),
  ('43000000-0000-4000-8000-000000000003', '41000000-0000-4000-8000-000000000002', '31000000-0000-4000-8000-000000000003', 'Free Range Eggs', 90.00, 1, now()),
  ('43000000-0000-4000-8000-000000000004', '41000000-0000-4000-8000-000000000002', '31000000-0000-4000-8000-000000000005', 'Tomatoes', 38.00, 1, now()),
  ('43000000-0000-4000-8000-000000000005', '41000000-0000-4000-8000-000000000002', '31000000-0000-4000-8000-000000000006', 'Bananas', 55.00, 1, now()),
  ('43000000-0000-4000-8000-000000000006', '41000000-0000-4000-8000-000000000003', '31000000-0000-4000-8000-000000000012', 'Aashirvaad Atta 5kg', 260.00, 1, now()),
  ('43000000-0000-4000-8000-000000000007', '41000000-0000-4000-8000-000000000003', '31000000-0000-4000-8000-000000000015', 'Onions', 42.00, 1, now()),
  ('43000000-0000-4000-8000-000000000008', '41000000-0000-4000-8000-000000000004', '31000000-0000-4000-8000-000000000014', 'Toor Dal 1kg', 160.00, 1, now()),
  ('43000000-0000-4000-8000-000000000009', '41000000-0000-4000-8000-000000000004', '31000000-0000-4000-8000-000000000016', 'Full Cream Milk 500ml', 34.00, 1, now())
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------------------
-- Rides
-- ---------------------------------------------------------------------------

INSERT INTO rweezy.rides
  (id, customer_id, rider_id, pickup_address, pickup_lat, pickup_lng, drop_address, drop_lat, drop_lng,
   status, fare_estimate, notes, vehicle_type, payment_method, payment_status, delivery_pin,
   estimated_arrival_at, created_at, updated_at)
VALUES
  ('50000000-0000-4000-8000-000000000001', 'c0000000-0000-4000-8000-000000000011', NULL,
   '12, 5th Cross, Indiranagar, Bengaluru', 12.9719, 77.6412,
   'MG Road Metro Station, Bengaluru', 12.9756, 77.6068,
   'requested'::rweezy.RideStatus, 180.00, 'Please come quickly', 'bike', 'cash', 'pending', '1122',
   now() + interval '12 minutes', now() - interval '5 minutes', now() - interval '5 minutes'),
  ('50000000-0000-4000-8000-000000000002', 'c0000000-0000-4000-8000-000000000012', 'e0000000-0000-4000-8000-000000000051',
   '72, 5th Block, Koramangala, Bengaluru', 12.9340, 77.6260,
   'HSR Layout Sector 2, Bengaluru', 12.9116, 77.6389,
   'accepted'::rweezy.RideStatus, 150.00, NULL, 'bike', 'upi', 'paid', '3355',
   now() + interval '6 minutes', now() - interval '12 minutes', now() - interval '7 minutes'),
  ('50000000-0000-4000-8000-000000000003', 'c0000000-0000-4000-8000-000000000011', 'e0000000-0000-4000-8000-000000000052',
   'Whitefield Main Road, Bengaluru', 12.9698, 77.7500,
   'Marathahalli Bridge, Bengaluru', 12.9569, 77.7011,
   'completed'::rweezy.RideStatus, 220.00, 'AC preferred', 'auto', 'cash', 'paid', '6677',
   now() - interval '1 day', now() - interval '1 day 40 minutes', now() - interval '1 day')
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------------------
-- Package deliveries
-- ---------------------------------------------------------------------------

INSERT INTO rweezy.package_deliveries
  (id, customer_id, rider_id, pickup_address, pickup_lat, pickup_lng, drop_address, drop_lat, drop_lng,
   package_size, receiver_name, receiver_phone, notes, status, fare_estimate,
   payment_method, payment_status, delivery_pin, estimated_delivery_at, created_at, updated_at)
VALUES
  ('60000000-0000-4000-8000-000000000001', 'c0000000-0000-4000-8000-000000000011', NULL,
   '12, 5th Cross, Indiranagar, Bengaluru', 12.9719, 77.6412,
   'Jayanagar 4th Block, Bengaluru', 12.9250, 77.5938,
   'small', 'Neha', '+919800000099', 'Handle with care', 'requested'::rweezy.RideStatus, 140.00,
   'cash', 'pending', '8899', now() + interval '50 minutes', now() - interval '8 minutes', now() - interval '8 minutes'),
  ('60000000-0000-4000-8000-000000000002', 'c0000000-0000-4000-8000-000000000012', 'e0000000-0000-4000-8000-000000000051',
   '72, 5th Block, Koramangala, Bengaluru', 12.9340, 77.6260,
   'Electronic City Phase 1, Bengaluru', 12.8452, 77.6602,
   'medium', 'Rahul', '+919800000098', 'Fragile electronics', 'completed'::rweezy.RideStatus, 260.00,
   'upi', 'paid', '2244', now() - interval '2 days', now() - interval '2 days 2 hours', now() - interval '2 days')
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------------------
-- Reviews
-- ---------------------------------------------------------------------------

INSERT INTO rweezy.order_reviews (id, user_id, service_kind, service_id, rating, comment, created_at) VALUES
  ('80000000-0000-4000-8000-000000000001', 'c0000000-0000-4000-8000-000000000012', 'food'::rweezy.ServiceKind, '40000000-0000-4000-8000-000000000004', 5, 'Loved the coastal flavours!', now() - interval '2 hours'),
  ('80000000-0000-4000-8000-000000000002', 'c0000000-0000-4000-8000-000000000012', 'grocery'::rweezy.ServiceKind, '41000000-0000-4000-8000-000000000004', 4, 'Fresh items and quick delivery.', now() - interval '1 day'),
  ('80000000-0000-4000-8000-000000000003', 'c0000000-0000-4000-8000-000000000011', 'ride'::rweezy.ServiceKind, '50000000-0000-4000-8000-000000000003', 5, 'Smooth ride, polite driver.', now() - interval '1 day')
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------------------
-- Pending role requests (visible on the admin dashboard)
-- ---------------------------------------------------------------------------

INSERT INTO rweezy.role_requests
  (id, user_id, requested_role, status, business_name, business_address, town_name, pincode, message,
   created_at, updated_at)
VALUES
  ('90000000-0000-4000-8000-000000000001', 'c0000000-0000-4000-8000-000000000011', 'delivery_boy'::rweezy.AppRole,
   'pending'::rweezy.RoleRequestStatus, NULL, NULL, 'Bengaluru', '560038',
   'I would like to deliver orders in my area.', now() - interval '2 days', now() - interval '2 days'),
  ('90000000-0000-4000-8000-000000000002', 'c0000000-0000-4000-8000-000000000012', 'hotel_manager'::rweezy.AppRole,
   'pending'::rweezy.RoleRequestStatus, 'Nair Family Kitchen', '5th Block, Koramangala, Bengaluru', 'Bengaluru', '560034',
   'Home kitchen looking to join Rweezy.', now() - interval '1 day', now() - interval '1 day')
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------------------
-- Chat messages for the active delivery
-- ---------------------------------------------------------------------------

INSERT INTO rweezy.chat_messages (id, service_kind, service_id, sender_id, body, created_at) VALUES
  ('a1000000-0000-4000-8000-000000000001', 'food'::rweezy.ServiceKind, '40000000-0000-4000-8000-000000000003', 'c0000000-0000-4000-8000-000000000011', 'Hi, please call when you reach the gate.', now() - interval '10 minutes'),
  ('a1000000-0000-4000-8000-000000000002', 'food'::rweezy.ServiceKind, '40000000-0000-4000-8000-000000000003', 'd0000000-0000-4000-8000-000000000041', 'Sure, I am 5 minutes away.', now() - interval '8 minutes')
ON CONFLICT (id) DO NOTHING;

COMMIT;
