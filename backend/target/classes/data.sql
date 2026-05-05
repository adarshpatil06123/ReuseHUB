INSERT INTO users (email, password_hash, name, department, rating_avg, rating_count, is_active, email_verified, created_at, updated_at)
VALUES
  ('demo@campus.edu', 'seeded', 'Demo User', 'Sustainability', 4.8, 12, true, true, NOW(), NOW())
ON DUPLICATE KEY UPDATE email = VALUES(email);

INSERT INTO listings (user_id, title, description, category, item_condition, listing_type, price, status, created_at, updated_at)
SELECT u.id, v.title, v.description, v.category, v.item_condition, v.listing_type, v.price, v.status, NOW(), NOW()
FROM users u
JOIN (
  SELECT 'Sony WH-1000XM4' AS title, 'Noise cancelling headphones, lightly used.' AS description, 'ELECTRONICS' AS category, 'GOOD' AS item_condition, 'SELL' AS listing_type, 145.00 AS price, 'ACTIVE' AS status
  UNION ALL
  SELECT 'Dell XPS 13', '13-inch laptop with charger, great battery life.', 'ELECTRONICS', 'LIKE_NEW', 'SELL', 650.00, 'ACTIVE'
  UNION ALL
  SELECT 'Philosophy Book Set', 'Core texts for philosophy electives.', 'BOOKS', 'FAIR', 'SWAP', NULL, 'ACTIVE'
  UNION ALL
  SELECT 'Pots & Pans Set', 'Complete cookware set for dorm kitchens.', 'ACCESSORIES', 'FAIR', 'SWAP', NULL, 'ACTIVE'
  UNION ALL
  SELECT 'Ergonomic Office Chair', 'Adjustable chair, good lumbar support.', 'FURNITURE', 'LIKE_NEW', 'DONATE', NULL, 'ACTIVE'
  UNION ALL
  SELECT 'Electric Kettle', '1.5L quick-boil kettle, works perfectly.', 'ACCESSORIES', 'NEW', 'DONATE', NULL, 'ACTIVE'
) v ON 1=1
WHERE u.email = 'demo@campus.edu'
  AND NOT EXISTS (
    SELECT 1 FROM listings l
    WHERE l.user_id = u.id AND l.title = v.title
  );

INSERT INTO wishlist_items (user_id, listing_id, created_at)
SELECT u.id, l.id, NOW()
FROM users u
JOIN listings l ON l.user_id = u.id
WHERE u.email = 'demo@campus.edu'
  AND l.title IN ('Sony WH-1000XM4', 'Ergonomic Office Chair')
  AND NOT EXISTS (
    SELECT 1 FROM wishlist_items w
    WHERE w.user_id = u.id AND w.listing_id = l.id
  );
