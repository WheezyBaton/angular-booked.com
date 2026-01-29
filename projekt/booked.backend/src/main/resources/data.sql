-- =============================================
-- 1. SŁOWNIKI (AMENITIES)
-- =============================================
INSERT INTO amenities (id, name) VALUES
                                     (1, 'WiFi'), (2, 'Parking'), (3, 'Klimatyzacja'), (4, 'Basen'), (5, 'Siłownia'),
                                     (6, 'Śniadanie'), (7, 'Przyjazny zwierzętom'), (8, 'Widok na morze'), (9, 'Recepcja 24h'),
                                     (10, 'SPA'), (11, 'Miejsce do pracy'), (12, 'Telewizor Smart TV'), (13, 'Aneks kuchenny'),
                                     (14, 'Dostęp dla niepełnosprawnych'), (15, 'Ogród');

-- =============================================
-- 2. UŻYTKOWNICY (USERS)
-- =============================================
-- Admin i Obsługa
INSERT INTO users (id, email, password, first_name, last_name, role, is_banned) VALUES
                                                                                    (1, 'admin@booked.com', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'Adam', 'Administrator', 'ADMIN', false),
                                                                                    (2, 'cs1@booked.com', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'Celina', 'Service', 'CUSTOMER_SERVICE', false),
                                                                                    (3, 'cs2@booked.com', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'Damian', 'Wsparcie', 'CUSTOMER_SERVICE', false);

-- Właściciele (Owners)
INSERT INTO users (id, email, password, first_name, last_name, role, is_banned) VALUES
                                                                                    (10, 'janusz.waw@hotel.pl', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'Janusz', 'Warszawski', 'OWNER', false),
                                                                                    (11, 'anna.gd@apartamenty.pl', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'Anna', 'Morska', 'OWNER', false),
                                                                                    (12, 'marek.krk@hostel.pl', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'Marek', 'Smok', 'OWNER', false),
                                                                                    (13, 'zbanowany.owner@bad.pl', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'Zdzisław', 'Szara-Strefa', 'OWNER', true),
                                                                                    (50, 'ceo@hotelchain.pl', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'Robert', 'Hotelarz', 'OWNER', false);

-- Klienci (Clients)
INSERT INTO users (id, email, password, first_name, last_name, role, is_banned) VALUES
                                                                                    (20, 'klient.aktywny@mail.com', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'Krzysztof', 'Podróżnik', 'CLIENT', false),
                                                                                    (21, 'rodzina.kowalskich@mail.com', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'Jan', 'Kowalski', 'CLIENT', false),
                                                                                    (22, 'student@mail.com', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'Piotr', 'Oszczędny', 'CLIENT', false),
                                                                                    (23, 'bizneswoman@corp.com', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'Alicja', 'Korpo', 'CLIENT', false),
                                                                                    (24, 'troll@internet.com', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'Troll', 'Pospolity', 'CLIENT', true),
                                                                                    (101, 'jan.k@email.com', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'Jan', 'Kowalski', 'CLIENT', false),
                                                                                    (102, 'anna.n@email.com', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'Anna', 'Nowak', 'CLIENT', false),
                                                                                    (103, 'piotr.w@email.com', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'Piotr', 'Wiśniewski', 'CLIENT', false),
                                                                                    (104, 'maria.w@email.com', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'Maria', 'Wójcik', 'CLIENT', false),
                                                                                    (105, 'krzysztof.k@email.com', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'Krzysztof', 'Kowalczyk', 'CLIENT', false),
                                                                                    (106, 'agnieszka.k@email.com', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'Agnieszka', 'Kamińska', 'CLIENT', false),
                                                                                    (107, 'tomasz.l@email.com', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'Tomasz', 'Lewandowski', 'CLIENT', false),
                                                                                    (108, 'ewa.z@email.com', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'Ewa', 'Zielińska', 'CLIENT', false),
                                                                                    (109, 'michal.s@email.com', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'Michał', 'Szymański', 'CLIENT', false),
                                                                                    (110, 'magda.d@email.com', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'Magdalena', 'Dąbrowska', 'CLIENT', false);

-- =============================================
-- 3. OBIEKTY (PROPERTIES)
-- =============================================
INSERT INTO properties (id, name, description, city, address, owner_id, decision_status, average_rating, review_count) VALUES
                                                                                                                           (1, 'Grand Hotel Warszawa', 'Luksusowy hotel w samym centrum, blisko Pałacu Kultury.', 'Warszawa', 'ul. Złota 44', 10, 'APPROVED', 4.5, 2),
                                                                                                                           (2, 'Cozy Studio Mokotów', 'Małe, przytulne mieszkanie idealne na wyjazdy służbowe.', 'Warszawa', 'ul. Puławska 10', 10, 'APPROVED', 5.0, 1),
                                                                                                                           (3, 'Apartamenty Nadmorskie', 'Luksusowe apartamenty z widokiem na Zatokę.', 'Gdańsk', 'ul. Jelitkowska 5', 11, 'APPROVED', 4.8, 5),
                                                                                                                           (4, 'Bursztynowa Przystań', 'Domki letniskowe blisko plaży, idealne dla rodzin.', 'Gdańsk', 'ul. Wydmy 3', 11, 'APPROVED', 0.0, 0),
                                                                                                                           (5, 'Old Town Loft', 'Loft w sercu starego miasta, wysoki standard.', 'Gdańsk', 'ul. Długa 15', 11, 'PENDING', 0.0, 0),
                                                                                                                           (6, 'Smocza Jama Hostel', 'Tani nocleg dla studentów, blisko Wawelu.', 'Kraków', 'ul. Grodzka 2', 12, 'APPROVED', 3.5, 4),
                                                                                                                           (7, 'Royal Apartments', 'Królewski standard przy Rynku Głównym.', 'Kraków', 'ul. Floriańska 10', 12, 'REJECTED', 0.0, 0),
                                                                                                                           (8, 'Dziura w Ścianie', 'Tanie noclegi bez pytań.', 'Łódź', 'ul. Ciemna 1', 13, 'APPROVED', 2.0, 10),
                                                                                                                           (9, 'Willa Pod Giewontem', 'Tradycyjna góralska architektura.', 'Zakopane', 'ul. Krupówki 88', 12, 'APPROVED', 4.9, 10),
                                                                                                                           (21, 'Grand Hotel Warszawa', 'Pięciogwiazdkowy luksus w stolicy.', 'Warszawa', 'Al. Jerozolimskie 100', 50, 'APPROVED', 4.8, 1),
                                                                                                                           (22, 'Hotel Bursztyn', 'Hotel przy samej plaży, idealny na lato.', 'Sopot', 'ul. Plażowa 1', 50, 'APPROVED', 4.5, 1),
                                                                                                                           (23, 'Wawel View Residence', 'Apartamenty z widokiem na Zamek Królewski.', 'Kraków', 'ul. Kanonicza 5', 50, 'APPROVED', 4.7, 1),
                                                                                                                           (24, 'Apartamenty Rynek', 'W samym sercu wrocławskiego rynku.', 'Wrocław', 'Rynek 15', 50, 'APPROVED', 3.0, 1),
                                                                                                                           (25, 'Górska Chata', 'Klimatyczny drewniany dom w górach.', 'Zakopane', 'ul. Strążyska 10', 50, 'APPROVED', 4.2, 1),
                                                                                                                           (26, 'Hotel Marina', 'Luksusowy hotel przy porcie jachtowym.', 'Gdańsk', 'ul. Szafarnia 10', 50, 'APPROVED', 5.0, 1),
                                                                                                                           (27, 'Poznań City Center', 'Nowoczesny hotel biznesowy blisko targów.', 'Poznań', 'ul. Głogowska 14', 50, 'APPROVED', 4.0, 1),
                                                                                                                           (28, 'Mazury Lake Resort', 'Ośrodek wypoczynkowy z własną przystanią.', 'Mikołajki', 'ul. Spacerowa 1', 50, 'APPROVED', 4.9, 1),
                                                                                                                           (29, 'Hotel Podlasie', 'Tradycyjna gościnność na wschodzie.', 'Białystok', 'ul. Lipowa 20', 50, 'APPROVED', 3.5, 0),
                                                                                                                           (30, 'Business Royal', 'Hotel konferencyjny w centrum Śląska.', 'Katowice', 'ul. Chorzowska 50', 50, 'APPROVED', 4.1, 0),
                                                                                                                           (31, 'Szczecin Port Hotel', 'Widok na wały Chrobrego.', 'Szczecin', 'ul. Jana z Kolna 7', 50, 'APPROVED', 3.8, 0),
                                                                                                                           (32, 'Hotel Kopernik', 'Zabytkowa kamienica w centrum.', 'Toruń', 'ul. Szeroka 12', 50, 'APPROVED', 4.6, 0),
                                                                                                                           (33, 'Bieszczadzki Zakątek', 'Cisza, spokój i dzika natura.', 'Ustrzyki Dolne', 'ul. Leśna 4', 50, 'APPROVED', 4.8, 0),
                                                                                                                           (34, 'Lublin Old Town', 'Klimat renesansowego miasta.', 'Lublin', 'ul. Grodzka 1', 50, 'APPROVED', 3.9, 0),
                                                                                                                           (35, 'Hotel Termalny', 'Bezpośredni dostęp do basenów termalnych.', 'Uniejów', 'ul. Zamkowa 2', 50, 'APPROVED', 4.7, 1),
                                                                                                                           (36, 'Zielona Góra Premium', 'Hotel w pobliżu winnic.', 'Zielona Góra', 'ul. Wojska Polskiego 3', 50, 'APPROVED', 4.0, 0),
                                                                                                                           (37, 'Hotel Rzeszów Plaza', 'Nowoczesność w centrum Rzeszowa.', 'Rzeszów', 'ul. Rejtana 1', 50, 'APPROVED', 4.3, 0),
                                                                                                                           (38, 'Kielce Grand', 'Wygodny nocleg w Górach Świętokrzyskich.', 'Kielce', 'ul. Sienkiewicza 10', 50, 'APPROVED', 3.6, 0),
                                                                                                                           (39, 'Opole Music Hotel', 'Hotel inspirowany festiwalem piosenki.', 'Opole', 'ul. Piastowska 5', 50, 'APPROVED', 4.4, 0),
                                                                                                                           (40, 'Olsztyn Lake View', 'Relaks nad jeziorem Ukiel.', 'Olsztyn', 'ul. Żeglarska 6', 50, 'APPROVED', 4.5, 0);

-- =============================================
-- 4. POKOJE (ROOMS)
-- =============================================
INSERT INTO rooms (id, name, quantity, capacity, price_per_night, property_id) VALUES
                                                                                   (1, 'Pokój Jednoosobowy', 10, 1, 250.00, 1),
                                                                                   (2, 'Pokój Double Deluxe', 5, 2, 450.00, 1),
                                                                                   (3, 'Apartament Prezydencki', 1, 4, 1200.00, 1),
                                                                                   (4, 'Całe Studio', 1, 2, 180.00, 2),
                                                                                   (5, 'Apartament z widokiem', 3, 3, 600.00, 3),
                                                                                   (6, 'Penthouse', 1, 6, 2000.00, 3),
                                                                                   (7, 'Łóżko w pokoju 8-os', 20, 1, 50.00, 6),
                                                                                   (8, 'Pokój prywatny', 2, 2, 120.00, 6),
                                                                                   (9, 'Pokój Góralski', 5, 2, 300.00, 9),
                                                                                   (10, 'Domek Całoroczny', 2, 8, 1500.00, 9),
                                                                                   (201, 'Standard Double', 20, 2, 400.00, 21),
                                                                                   (202, 'Pokój z widokiem', 15, 2, 350.00, 22),
                                                                                   (203, 'Apartament Królewski', 5, 4, 600.00, 23),
                                                                                   (204, 'Studio Economy', 10, 2, 200.00, 24),
                                                                                   (205, 'Pokój Regionalny', 8, 3, 250.00, 25),
                                                                                   (206, 'Apartament Lux', 10, 2, 700.00, 26),
                                                                                   (207, 'Twin Business', 50, 2, 300.00, 27),
                                                                                   (208, 'Domek nad jeziorem', 20, 6, 800.00, 28),
                                                                                   (209, 'Pokój Dwuosobowy', 15, 2, 180.00, 29),
                                                                                   (210, 'Executive Suite', 10, 2, 320.00, 30),
                                                                                   (211, 'Pokój Marynarski', 20, 2, 220.00, 31),
                                                                                   (212, 'Pokój Staromiejski', 12, 2, 280.00, 32),
                                                                                   (213, 'Pokój Leśny', 10, 2, 150.00, 33),
                                                                                   (214, 'Apartament Renesans', 8, 2, 260.00, 34),
                                                                                   (215, 'Pokój SPA', 30, 2, 450.00, 35),
                                                                                   (216, 'Pokój Winnica', 15, 2, 210.00, 36),
                                                                                   (217, 'Modern Room', 25, 2, 290.00, 37),
                                                                                   (218, 'Standard Twin', 20, 2, 190.00, 38),
                                                                                   (219, 'Music Room', 12, 2, 270.00, 39),
                                                                                   (220, 'Lake View Room', 15, 2, 310.00, 40);

-- =============================================
-- 5. POWIĄZANIA (AMENITIES & PHOTOS)
-- =============================================
-- Relacje Property <-> Amenity
INSERT INTO property_amenities (property_id, amenity_id) VALUES
                                                             (1, 1), (1, 2), (1, 3), (1, 6), (1, 9), (2, 1), (2, 11), (2, 13),
                                                             (3, 1), (3, 2), (3, 4), (3, 10), (3, 8), (6, 1), (6, 9), (9, 2), (9, 7), (9, 15);

-- Masowe przypisanie dla nowych hoteli
INSERT INTO property_amenities (property_id, amenity_id) SELECT id, 1 FROM properties WHERE id BETWEEN 21 AND 40;
INSERT INTO property_amenities (property_id, amenity_id) SELECT id, 3 FROM properties WHERE id BETWEEN 21 AND 40;
INSERT INTO property_amenities (property_id, amenity_id) VALUES (21, 10), (26, 4), (28, 4), (35, 10);

-- Zdjęcia obiektów
INSERT INTO property_photos (property_id, photo_url) VALUES
                                                         (1, 'https://placehold.co/600x400?text=Grand+Hotel'),
                                                         (3, 'https://placehold.co/600x400?text=Sea+View'),
                                                         (9, 'https://placehold.co/600x400?text=Mountains');

-- =============================================
-- 6. REZERWACJE (BOOKINGS)
-- =============================================
INSERT INTO bookings (id, user_id, room_id, check_in_date, check_out_date, total_price, status) VALUES
                                                                                                    (1, 20, 2, '2023-01-10', '2023-01-15', 2250.00, 'COMPLETED'),
                                                                                                    (2, 20, 5, '2023-07-01', '2023-07-07', 3600.00, 'COMPLETED'),
                                                                                                    (3, 21, 9, '2023-12-24', '2023-12-28', 1200.00, 'COMPLETED'),
                                                                                                    (4, 22, 7, '2023-11-01', '2023-11-03', 100.00, 'CANCELLED'),
                                                                                                    (5, 23, 3, '2026-05-10', '2026-05-12', 2400.00, 'PAID'),
                                                                                                    (6, 21, 6, '2026-07-15', '2026-07-25', 20000.00, 'CONFIRMED'),
                                                                                                    (7, 22, 7, '2026-06-01', '2026-06-03', 100.00, 'PENDING'),
                                                                                                    (8, 24, 1, '2024-01-01', '2024-01-02', 250.00, 'COMPLETED'),
                                                                                                    (99, 23, 1, '2023-02-01', '2023-02-02', 250.00, 'COMPLETED'),
                                                                                                    (301, 101, 201, '2023-10-01', '2023-10-05', 1600.00, 'COMPLETED'),
                                                                                                    (302, 102, 202, '2023-10-02', '2023-10-04', 700.00, 'COMPLETED'),
                                                                                                    (303, 103, 203, '2023-11-10', '2023-11-12', 1200.00, 'COMPLETED'),
                                                                                                    (304, 101, 204, '2023-12-01', '2023-12-03', 400.00, 'CANCELLED'),
                                                                                                    (305, 105, 205, '2024-01-15', '2024-01-20', 1250.00, 'CONFIRMED'),
                                                                                                    (306, 106, 206, '2024-02-10', '2024-02-14', 2800.00, 'COMPLETED'),
                                                                                                    (307, 107, 207, '2024-03-01', '2024-03-02', 300.00, 'COMPLETED'),
                                                                                                    (308, 108, 208, '2024-05-01', '2024-05-05', 3200.00, 'CONFIRMED'),
                                                                                                    (309, 101, 215, '2024-09-01', '2024-09-03', 900.00, 'COMPLETED');

-- =============================================
-- 7. OPINIE, ZGŁOSZENIA I LOGI
-- =============================================
-- Opinie
INSERT INTO reviews (id, booking_id, property_id, rating, comment, created_at) VALUES
                                                                                   (1, 1, 1, 5, 'Wspaniały pobyt, pyszne śniadania!', '2023-01-16 10:00:00'),
                                                                                   (2, 2, 3, 5, 'Widok na morze niesamowity.', '2023-07-08 12:00:00'),
                                                                                   (3, 3, 9, 3, 'Zimno w pokoju, ale klimat fajny.', '2023-12-29 09:00:00'),
                                                                                   (4, 99, 1, 4, 'Ok, ale głośno od ulicy.', '2023-02-03 14:00:00'),
                                                                                   (201, 301, 21, 5, 'Najlepszy hotel w Warszawie! Obsługa na medal.', '2023-10-06 10:00:00'),
                                                                                   (202, 302, 22, 5, 'Piękny widok na morze, polecam.', '2023-10-05 12:00:00'),
                                                                                   (203, 306, 26, 5, 'Luksusowo i czysto.', '2024-02-15 09:30:00'),
                                                                                   (205, 309, 35, 3, 'Baseny super, ale pokój wymaga odświeżenia.', '2024-09-04 11:00:00');

-- Zdjęcia Opinii
INSERT INTO review_photos (review_id, photo_url) VALUES
                                                     (201, 'https://placehold.co/600x400?text=Review+Grand+Lobby'),
                                                     (201, 'https://placehold.co/600x400?text=Review+Breakfast'),
                                                     (202, 'https://placehold.co/600x400?text=Review+Sopot+View'),
                                                     (205, 'https://placehold.co/600x400?text=Review+Old+Carpet');

-- Zgłoszenia
INSERT INTO reports (id, reporter_id, reported_user_id, booking_id, reason, description, decision_status, created_at) VALUES
                                                                                                                          (1, 10, 24, 8, 'DAMAGE_TO_PROPERTY', 'Klient zdemolował łazienkę.', 'PENDING', '2024-01-02 12:00:00'),
                                                                                                                          (2, 22, 12, 4, 'POOR_CONDITIONS', 'Pluskwy w łóżku!', 'APPROVED', '2023-11-01 20:00:00'),
                                                                                                                          (201, 107, 50, 307, 'POOR_CONDITIONS', 'Grzyb na ścianie.', 'PENDING', '2024-03-01 18:00:00'),
                                                                                                                          (202, 106, 50, 306, 'OTHER', 'Klimatyzacja nie działała.', 'APPROVED', '2024-02-11 14:00:00');

-- Zdjęcia zgłoszeń
INSERT INTO report_photos (report_id, photo_url) VALUES
                                                     (201, 'https://placehold.co/600x400?text=Report+Moldy+Wall'),
                                                     (202, 'https://placehold.co/600x400?text=Report+Broken+AC+Controller');

-- Logi audytowe
INSERT INTO audit_logs (id, action, performed_by_id, entity_name, entity_id, timestamp, details) VALUES
                                                                                                     (1, 'CREATE_PROPERTY', 10, 'Property', 1, '2023-01-01 10:00:00', 'Dodano nowy obiekt'),
                                                                                                     (2, 'VERIFY_PROPERTY', 1, 'Property', 1, '2023-01-02 11:00:00', 'Zmiana statusu na: APPROVED'),
                                                                                                     (3, 'BAN_USER', 1, 'User', 13, '2023-06-01 15:00:00', 'Zmieniono status blokady na: true');

-- =============================================
-- 8. RESET SEKWENCJI (Dla H2)
-- =============================================
ALTER TABLE amenities ALTER COLUMN id RESTART WITH 100;
ALTER TABLE users ALTER COLUMN id RESTART WITH 200;
ALTER TABLE properties ALTER COLUMN id RESTART WITH 100;
ALTER TABLE rooms ALTER COLUMN id RESTART WITH 300;
ALTER TABLE bookings ALTER COLUMN id RESTART WITH 400;
ALTER TABLE reviews ALTER COLUMN id RESTART WITH 300;
ALTER TABLE reports ALTER COLUMN id RESTART WITH 300;
ALTER TABLE audit_logs ALTER COLUMN id RESTART WITH 100;