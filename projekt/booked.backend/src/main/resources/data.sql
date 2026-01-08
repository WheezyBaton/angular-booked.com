-- =============================================
-- 1. UDOGODNIENIA (AMENITIES)
-- =============================================
INSERT INTO amenities (id, name) VALUES (1, 'WiFi');
INSERT INTO amenities (id, name) VALUES (2, 'Parking');
INSERT INTO amenities (id, name) VALUES (3, 'Klimatyzacja');
INSERT INTO amenities (id, name) VALUES (4, 'Basen');
INSERT INTO amenities (id, name) VALUES (5, 'Siłownia');
INSERT INTO amenities (id, name) VALUES (6, 'Śniadanie');
INSERT INTO amenities (id, name) VALUES (7, 'Przyjazny zwierzętom');
INSERT INTO amenities (id, name) VALUES (8, 'Widok na morze');

-- =============================================
-- 2. UŻYTKOWNICY (USERS) - Hasło: 'password'
-- =============================================

-- ADMIN (ID: 1)
INSERT INTO users (id, email, password, first_name, last_name, role, is_banned)
VALUES (1, 'admin@booked.com', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'Adam', 'Administrator', 'ADMIN', false);

-- WŁAŚCICIELE (ID: 2, 3)
INSERT INTO users (id, email, password, first_name, last_name, role, is_banned)
VALUES (2, 'janusz@hotel.pl', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'Janusz', 'Biznesmen', 'OWNER', false);

INSERT INTO users (id, email, password, first_name, last_name, role, is_banned)
VALUES (3, 'anna@apartamenty.pl', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'Anna', 'Właścicielska', 'OWNER', false);

-- KLIENCI (ID: 4, 5, 6)
INSERT INTO users (id, email, password, first_name, last_name, role, is_banned)
VALUES (4, 'klient@mail.com', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'Krzysztof', 'Klientowski', 'CLIENT', false);

INSERT INTO users (id, email, password, first_name, last_name, role, is_banned)
VALUES (5, 'nowak@mail.com', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'Piotr', 'Nowak', 'CLIENT', false);

INSERT INTO users (id, email, password, first_name, last_name, role, is_banned)
VALUES (6, 'zbanowany@mail.com', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'Zły', 'Użytkownik', 'CLIENT', true);

-- OBSŁUGA KLIENTA (ID: 7)
INSERT INTO users (id, email, password, first_name, last_name, role, is_banned)
VALUES (7, 'cs@booked.com', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'Celina', 'Service', 'CUSTOMER_SERVICE', false);


-- =============================================
-- 3. OBIEKTY (PROPERTIES)
-- =============================================

-- Obiekt 1: Hotel w Warszawie (Właściciel ID 2) - Zatwierdzony
INSERT INTO properties (id, name, description, city, address, owner_id, verification_status, average_rating, review_count)
VALUES (1, 'Grand Hotel Warszawa', 'Luksusowy hotel w centrum miasta, blisko Pałacu Kultury.', 'Warszawa', 'ul. Złota 44', 2, 'APPROVED', 4.5, 2);

-- Obiekt 2: Apartament w Gdańsku (Właściciel ID 3) - Zatwierdzony
INSERT INTO properties (id, name, description, city, address, owner_id, verification_status, average_rating, review_count)
VALUES (2, 'Apartamenty Nadmorskie', 'Ciche apartamenty z widokiem na morze, 5 min do plaży.', 'Gdańsk', 'ul. Morska 10', 3, 'APPROVED', 0.0, 0);

-- Obiekt 3: Willa w Zakopanem (Właściciel ID 2) - Oczekujący (do testu admina)
INSERT INTO properties (id, name, description, city, address, owner_id, verification_status, average_rating, review_count)
VALUES (3, 'Górska Chata', 'Tradycyjna góralska chata z kominkiem.', 'Zakopane', 'ul. Krupówki 1', 2, 'PENDING', 0.0, 0);

-- Powiązanie udogodnień z obiektami (Property Amenities)
-- Hotel Warszawa (WiFi, Parking, Klimatyzacja, Śniadanie)
INSERT INTO property_amenities (property_id, amenity_id) VALUES (1, 1), (1, 2), (1, 3), (1, 6);
-- Apartament Gdańsk (WiFi, Basen, Widok na morze)
INSERT INTO property_amenities (property_id, amenity_id) VALUES (2, 1), (2, 4), (2, 8);
-- Chata Zakopane (Parking, Zwierzęta)
INSERT INTO property_amenities (property_id, amenity_id) VALUES (3, 2), (3, 7);

-- Zdjęcia obiektów
INSERT INTO property_photos (property_id, photo_url) VALUES (1, 'warsaw1.jpg');
INSERT INTO property_photos (property_id, photo_url) VALUES (1, 'warsaw2.jpg');
INSERT INTO property_photos (property_id, photo_url) VALUES (2, 'sea.jpg');


-- =============================================
-- 4. POKOJE (ROOMS)
-- =============================================

-- Pokoje w Warszawie (Prop ID 1)
INSERT INTO rooms (id, room_number, capacity, price_per_night, property_id) VALUES (1, '101', 2, 350.00, 1);
INSERT INTO rooms (id, room_number, capacity, price_per_night, property_id) VALUES (2, '102', 2, 380.00, 1);
INSERT INTO rooms (id, room_number, capacity, price_per_night, property_id) VALUES (3, '201 (Apartament)', 4, 800.00, 1);

-- Pokoje w Gdańsku (Prop ID 2)
INSERT INTO rooms (id, room_number, capacity, price_per_night, property_id) VALUES (4, 'A1', 3, 450.00, 2);
INSERT INTO rooms (id, room_number, capacity, price_per_night, property_id) VALUES (5, 'A2', 5, 600.00, 2);

-- Pokoje w Zakopanem (Prop ID 3)
INSERT INTO rooms (id, room_number, capacity, price_per_night, property_id) VALUES (6, 'G1', 2, 200.00, 3);


-- =============================================
-- 5. REZERWACJE (BOOKINGS)
-- =============================================

-- Rezerwacja przeszła (zakończona) - Klient 4 w Warszawie
INSERT INTO bookings (id, user_id, room_id, check_in_date, check_out_date, total_price, status)
VALUES (1, 4, 1, '2023-06-01', '2023-06-05', 1400.00, 'CONFIRMED');

-- Rezerwacja przyszła (aktywna) - Klient 4 w Gdańsku
INSERT INTO bookings (id, user_id, room_id, check_in_date, check_out_date, total_price, status)
VALUES (2, 4, 4, '2026-07-10', '2026-07-15', 2250.00, 'PAID');

-- Rezerwacja anulowana - Klient 5 w Warszawie
INSERT INTO bookings (id, user_id, room_id, check_in_date, check_out_date, total_price, status)
VALUES (3, 5, 2, '2026-08-01', '2026-08-03', 760.00, 'CANCELLED');

-- Rezerwacja przeszła (do opinii) - Klient 5 w Warszawie
INSERT INTO bookings (id, user_id, room_id, check_in_date, check_out_date, total_price, status)
VALUES (4, 5, 1, '2023-12-01', '2023-12-03', 700.00, 'CONFIRMED');


-- =============================================
-- 6. OPINIE (REVIEWS)
-- =============================================

-- Opinia do rezerwacji nr 1
INSERT INTO reviews (id, booking_id, property_id, rating, comment, created_at)
VALUES (1, 1, 1, 5, 'Wspaniały pobyt! Obsługa bardzo miła.', '2023-06-06 10:00:00');

-- Opinia do rezerwacji nr 4
INSERT INTO reviews (id, booking_id, property_id, rating, comment, created_at)
VALUES (2, 4, 1, 4, 'Było w porządku, ale śniadanie zimne.', '2023-12-04 12:30:00');


-- =============================================
-- 7. ZGŁOSZENIA (REPORTS)
-- =============================================

-- Klient 4 zgłasza problem z rezerwacją nr 2 (Gdańsk)
INSERT INTO reports (id, reporter_id, reported_user_id, booking_id, reason, description, status, created_at)
VALUES (1, 4, 3, 2, 'POOR_CONDITIONS', 'W pokoju nie działa klimatyzacja.', 'PENDING', '2026-07-10 14:00:00');

ALTER TABLE amenities ALTER COLUMN id RESTART WITH 50;
ALTER TABLE users ALTER COLUMN id RESTART WITH 50;
ALTER TABLE properties ALTER COLUMN id RESTART WITH 50;
ALTER TABLE rooms ALTER COLUMN id RESTART WITH 50;
ALTER TABLE bookings ALTER COLUMN id RESTART WITH 50;
ALTER TABLE reviews ALTER COLUMN id RESTART WITH 50;
ALTER TABLE reports ALTER COLUMN id RESTART WITH 50;