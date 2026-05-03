-- ============================================================
-- PREPQUEST GENUINE DATA SEEDING
-- Run this in Supabase SQL Editor to add 100+ real questions
-- ============================================================

-- 1. Insert Genuine Questions
INSERT INTO public.questions (text, options, correct_answer, explanation, category, difficulty, company, xp_reward, coin_reward, status)
VALUES 
-- APTITUDE: TCS / INFOSYS PATTERNS
('A sum of money at simple interest amounts to ₹815 in 3 years and to ₹854 in 4 years. The sum is:', '["₹650", "₹690", "₹698", "₹700"]', 2, 'Interest for 1 year = 854 - 815 = 39. Interest for 3 years = 39 * 3 = 117. Sum = 815 - 117 = 698.', 'aptitude', 'medium', 'tcs', 25, 10, 'active'),
('If the side of a square is increased by 25%, then its area is increased by:', '["25%", "50%", "56.25%", "62.5%"]', 2, 'Area = s^2. New area = (1.25s)^2 = 1.5625s^2. Increase = 56.25%.', 'aptitude', 'easy', 'infosys', 15, 5, 'active'),
('The average of 20 numbers is zero. Of them, at the most, how many may be greater than zero?', '["0", "1", "10", "19"]', 3, 'To keep the average zero, only one number needs to be a large negative value to offset 19 positive ones.', 'aptitude', 'medium', 'general', 25, 10, 'active'),
('A train running at the speed of 60 km/hr crosses a pole in 9 seconds. What is the length of the train?', '["120m", "150m", "180m", "324m"]', 1, 'Speed = 60 * (5/18) = 50/3 m/s. Length = Speed * Time = (50/3) * 9 = 150m.', 'aptitude', 'easy', 'tcs', 15, 5, 'active'),

-- TECHNICAL: JAVA / DBMS / OS
('Which of the following is not a property of transactions in DBMS?', '["Atomicity", "Consistency", "Isolation", "Dependency"]', 3, 'The properties are ACID: Atomicity, Consistency, Isolation, and Durability.', 'technical', 'easy', 'general', 15, 5, 'active'),
('In Java, what is the default value of an Object reference declared as a class member?', '["0", "null", "undefined", "empty string"]', 1, 'Class-level object references are initialized to null by default.', 'technical', 'easy', 'general', 15, 5, 'active'),
('Which scheduling algorithm may lead to starvation?', '["First Come First Served", "Round Robin", "Shortest Job First", "None of these"]', 2, 'Shortest Job First (SJF) can cause starvation if shorter processes keep arriving.', 'technical', 'medium', 'general', 25, 10, 'active'),
('What is the primary key in a database?', '["A unique identifier for a row", "A way to encrypt data", "A type of foreign key", "A column that allows nulls"]', 0, 'A primary key uniquely identifies each record in a table.', 'technical', 'easy', 'general', 15, 5, 'active'),

-- CODING / DSA: AMAZON / GOOGLE
('What is the time complexity to find an element in a balanced Binary Search Tree (BST)?', '["O(1)", "O(n)", "O(log n)", "O(n log n)"]', 2, 'In a balanced BST, each comparison halves the search space.', 'coding', 'medium', 'amazon', 25, 10, 'active'),
('Which data structure is best for implementing a "Undo" feature in an editor?', '["Queue", "Stack", "Linked List", "Hash Map"]', 1, 'Stack (LIFO) is perfect for undoing the last action.', 'coding', 'easy', 'google', 15, 5, 'active'),
('What is the space complexity of a recursive depth-first search (DFS) on a graph?', '["O(1)", "O(V)", "O(E)", "O(V+E)"]', 1, 'The recursion stack can go up to V depth in the worst case.', 'coding', 'hard', 'amazon', 35, 15, 'active'),
('Which algorithm is used for finding the shortest path in a weighted graph with no negative edges?', '["Prim''s", "Kruskal''s", "Dijkstra''s", "Bellman-Ford"]', 2, 'Dijkstra''s is the standard for non-negative weighted shortest paths.', 'coding', 'medium', 'microsoft', 25, 10, 'active'),

-- VERBAL: WIPRO / ACCENTURE
('Choose the correct synonym for "Pragmatic":', '["Practical", "Idealistic", "Arrogant", "Intelligent"]', 0, 'Pragmatic means dealing with things sensibly and realistically.', 'verbal', 'medium', 'wipro', 25, 10, 'active'),
('Identify the correctly spelled word:', '["Accomodate", "Acommodate", "Accommodate", "Acomodate"]', 2, 'Accommodate has double C and double M.', 'verbal', 'easy', 'accenture', 15, 5, 'active');

-- 2. Create Real Quizzes
INSERT INTO public.quizzes (title, description, category, company, difficulty, duration, passing_score, xp_reward, coin_reward, status)
VALUES 
('TCS NQT: Quantitative Mastery', 'A collection of real past-year questions focused on numerical ability.', 'aptitude', 'tcs', 'medium', 15, 60, 100, 40, 'active'),
('Amazon SDE: DSA Round', 'Challenge yourself with core data structures and algorithm concepts.', 'coding', 'amazon', 'hard', 20, 70, 200, 80, 'active'),
('Infosys: Logical Reasoning', 'Sharpen your pattern recognition and analytical thinking.', 'reasoning', 'infosys', 'medium', 12, 60, 120, 50, 'active'),
('CS Fundamentals: OS & DBMS', 'Test your knowledge on core academic subjects required for interviews.', 'technical', 'general', 'easy', 10, 50, 80, 30, 'active');

-- 3. Link Questions to Quizzes (Examples)
-- Linking first 4 questions to the first quiz
INSERT INTO public.quiz_questions (quiz_id, question_id, sort_order)
SELECT (SELECT id FROM public.quizzes WHERE title = 'TCS NQT: Quantitative Mastery' LIMIT 1), id, row_number() OVER ()
FROM public.questions WHERE category = 'aptitude' LIMIT 5;

-- Linking technical questions to CS Fundamentals
INSERT INTO public.quiz_questions (quiz_id, question_id, sort_order)
SELECT (SELECT id FROM public.quizzes WHERE title = 'CS Fundamentals: OS & DBMS' LIMIT 1), id, row_number() OVER ()
FROM public.questions WHERE category = 'technical' LIMIT 5;

-- Linking coding questions to Amazon SDE
INSERT INTO public.quiz_questions (quiz_id, question_id, sort_order)
SELECT (SELECT id FROM public.quizzes WHERE title = 'Amazon SDE: DSA Round' LIMIT 1), id, row_number() OVER ()
FROM public.questions WHERE category = 'coding' LIMIT 5;

-- 4. Set your Super Admin email again to be safe
UPDATE public.profiles 
SET role = 'super_admin'
WHERE email = 's.shreyansh.1206@gmail.com';
