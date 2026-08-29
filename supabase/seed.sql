-- Seed data matching the current UnaKo / CKCM app
-- Requires supabase/schema.sql to be applied first.

-- Offices
insert into public.offices (id, name, slug, description) values
  ('11111111-1111-4111-8111-111111111111', 'Registrar', 'registrar', 'Student records, enrollment, and certifications'),
  ('22222222-2222-4222-8222-222222222222', 'Teller', 'teller', 'Payments and cashiering windows'),
  ('33333333-3333-4333-8333-333333333333', 'Finance', 'finance', 'Finance office'),
  ('44444444-4444-4444-8444-444444444444', 'Admin', 'admin', 'System administration'),
  ('55555555-5555-4555-8555-555555555555', 'Cashier', 'cashier', 'Cashier window')
on conflict (slug) do nothing;

-- Roles (admin directory)
insert into public.roles (id, name, slug, permissions, status) values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', 'Administrator', 'administrator', 'All access', 'active'),
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2', 'Staff', 'staff', 'Queue management', 'active')
on conflict (slug) do nothing;

-- Login profiles (passwords stay in the app until Supabase Auth is wired)
insert into public.profiles (id, email, first_name, login_role, status) values
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', 'admin@ckcm.edu.ph', 'Admin', 'admin', 'active'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2', 'teller@ckcm.edu.ph', 'Teller', 'teller', 'active'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb3', 'registrar@ckcm.edu.ph', 'Registrar', 'registrar', 'active')
on conflict (email) do nothing;

-- Designations
insert into public.designations (id, office_id, name, role_label) values
  ('cccccccc-cccc-4ccc-8ccc-ccccccccccc1', '11111111-1111-4111-8111-111111111111', 'Registrar', 'Administrative office'),
  ('cccccccc-cccc-4ccc-8ccc-ccccccccccc2', '22222222-2222-4222-8222-222222222222', 'Teller', 'Finance office'),
  ('cccccccc-cccc-4ccc-8ccc-ccccccccccc3', '55555555-5555-4555-8555-555555555555', 'Cashier', 'Finance office')
on conflict (name) do nothing;

-- Employees
insert into public.employees (
  id, designation_id, name, email, employer_number, hire_date, employment_type, employment_status
) values
  (
    'dddddddd-dddd-4ddd-8ddd-ddddddddddd1',
    'cccccccc-cccc-4ccc-8ccc-ccccccccccc1',
    'Roniolou Varquez',
    'ronilouvarquez@ckcm.edu.ph',
    'EMP-001',
    '2024-01-15',
    'full_time',
    'active'
  ),
  (
    'dddddddd-dddd-4ddd-8ddd-ddddddddddd2',
    'cccccccc-cccc-4ccc-8ccc-ccccccccccc2',
    'Jane Lumnigkit',
    'daicyerijane.lumingkit@nmsc.edu.ph',
    'EMP-002',
    '2024-06-03',
    'full_time',
    'active'
  ),
  (
    'dddddddd-dddd-4ddd-8ddd-ddddddddddd3',
    'cccccccc-cccc-4ccc-8ccc-ccccccccccc3',
    'Charilyn Alipaopao',
    'charilynalipaopao82@gmail.com',
    'EMP-003',
    '2023-09-20',
    'part_time',
    'inactive'
  )
on conflict (email) do nothing;

-- Transaction types
insert into public.transaction_types (id, office_id, name, status) values
  ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee1', '11111111-1111-4111-8111-111111111111', 'Enrollment', 'active'),
  ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee2', '11111111-1111-4111-8111-111111111111', 'Transcript Request', 'active'),
  ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee3', '11111111-1111-4111-8111-111111111111', 'Certification', 'active'),
  ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee4', '11111111-1111-4111-8111-111111111111', 'Document Request', 'active'),
  ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee5', '33333333-3333-4333-8333-333333333333', 'Payment Processing', 'active'),
  ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee6', '33333333-3333-4333-8333-333333333333', 'Document Request', 'active')
on conflict (office_id, name) do nothing;

-- Registrar windows + teller counters
insert into public.service_windows (id, office_id, name, sort_order) values
  ('ffffffff-ffff-4fff-8fff-fffffffffff1', '11111111-1111-4111-8111-111111111111', 'Window 1', 1),
  ('ffffffff-ffff-4fff-8fff-fffffffffff2', '11111111-1111-4111-8111-111111111111', 'Window 2', 2),
  ('ffffffff-ffff-4fff-8fff-fffffffffff3', '11111111-1111-4111-8111-111111111111', 'Window 3', 3),
  ('ffffffff-ffff-4fff-8fff-fffffffffff4', '22222222-2222-4222-8222-222222222222', 'Teller 1', 1),
  ('ffffffff-ffff-4fff-8fff-fffffffffff5', '22222222-2222-4222-8222-222222222222', 'Teller 2', 2),
  ('ffffffff-ffff-4fff-8fff-fffffffffff6', '22222222-2222-4222-8222-222222222222', 'Teller 3', 3)
on conflict (office_id, name) do nothing;

-- Ticket sequences (last_number = highest existing sample)
insert into public.queue_sequences (office_id, prefix, last_number) values
  ('11111111-1111-4111-8111-111111111111', 'R', 123),
  ('22222222-2222-4222-8222-222222222222', 'A', 106)
on conflict (office_id) do update
  set prefix = excluded.prefix,
      last_number = greatest(public.queue_sequences.last_number, excluded.last_number);

-- Students
insert into public.students (id, student_id, name, email) values
  ('12121212-1212-4121-8121-121212121201', '2024-0142', 'Maria Santos', 'maria.santos@ckcm.edu.ph'),
  ('12121212-1212-4121-8121-121212121202', '2023-0088', 'Jose Ramirez', 'jose.ramirez@ckcm.edu.ph'),
  ('12121212-1212-4121-8121-121212121203', '2022-0215', 'Ana Cruz', 'ana.cruz@ckcm.edu.ph'),
  ('12121212-1212-4121-8121-121212121204', '2024-0301', 'Paolo Reyes', 'paolo.reyes@ckcm.edu.ph'),
  ('12121212-1212-4121-8121-121212121205', '2021-0064', 'Liza Mendoza', 'liza.mendoza@ckcm.edu.ph'),
  ('12121212-1212-4121-8121-121212121206', '2023-0190', 'Carlo Dela Cruz', 'carlo.delacruz@ckcm.edu.ph'),
  ('12121212-1212-4121-8121-121212121207', '2022-0118', 'Jenny Flores', 'jenny.flores@ckcm.edu.ph'),
  ('12121212-1212-4121-8121-121212121208', '2024-0077', 'Mark Villanueva', 'mark.villanueva@ckcm.edu.ph')
on conflict (student_id) do nothing;

-- Registrar tickets
insert into public.queue_tickets (
  id, queue_number, prefix, number_seq, office_id, transaction_type_id, service_window_id,
  student_id, customer_name, customer_email, student_number, status, registered_at, called_at, completed_at
) values
  ('13131313-1313-4131-8131-131313131301', 'R-110', 'R', 110, '11111111-1111-4111-8111-111111111111', 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee1', 'ffffffff-ffff-4fff-8fff-fffffffffff1', '12121212-1212-4121-8121-121212121201', 'Maria Santos', 'maria.santos@ckcm.edu.ph', '2024-0142', 'waiting', '2026-08-29 08:10:00+08', null, null),
  ('13131313-1313-4131-8131-131313131302', 'R-111', 'R', 111, '11111111-1111-4111-8111-111111111111', 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee2', 'ffffffff-ffff-4fff-8fff-fffffffffff2', '12121212-1212-4121-8121-121212121202', 'Jose Ramirez', 'jose.ramirez@ckcm.edu.ph', '2023-0088', 'waiting', '2026-08-29 08:12:00+08', null, null),
  ('13131313-1313-4131-8131-131313131303', 'R-108', 'R', 108, '11111111-1111-4111-8111-111111111111', 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee1', 'ffffffff-ffff-4fff-8fff-fffffffffff1', '12121212-1212-4121-8121-121212121203', 'Ana Cruz', 'ana.cruz@ckcm.edu.ph', '2022-0215', 'serving', '2026-08-29 08:00:00+08', '2026-08-29 08:20:00+08', null),
  ('13131313-1313-4131-8131-131313131304', 'R-109', 'R', 109, '11111111-1111-4111-8111-111111111111', 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee2', 'ffffffff-ffff-4fff-8fff-fffffffffff2', '12121212-1212-4121-8121-121212121204', 'Paolo Reyes', 'paolo.reyes@ckcm.edu.ph', '2024-0301', 'serving', '2026-08-29 08:02:00+08', '2026-08-29 08:21:00+08', null),
  ('13131313-1313-4131-8131-131313131305', 'R-104', 'R', 104, '11111111-1111-4111-8111-111111111111', 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee3', 'ffffffff-ffff-4fff-8fff-fffffffffff3', '12121212-1212-4121-8121-121212121205', 'Liza Mendoza', 'liza.mendoza@ckcm.edu.ph', '2021-0064', 'serving', '2026-08-29 07:50:00+08', '2026-08-29 08:22:00+08', null),
  ('13131313-1313-4131-8131-131313131306', 'R-112', 'R', 112, '11111111-1111-4111-8111-111111111111', 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee1', 'ffffffff-ffff-4fff-8fff-fffffffffff1', '12121212-1212-4121-8121-121212121206', 'Carlo Dela Cruz', 'carlo.delacruz@ckcm.edu.ph', '2023-0190', 'waiting', '2026-08-29 08:14:00+08', null, null),
  ('13131313-1313-4131-8131-131313131307', 'R-101', 'R', 101, '11111111-1111-4111-8111-111111111111', 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee1', 'ffffffff-ffff-4fff-8fff-fffffffffff1', '12121212-1212-4121-8121-121212121207', 'Jenny Flores', 'jenny.flores@ckcm.edu.ph', '2022-0118', 'completed', '2026-08-28 09:00:00+08', '2026-08-28 09:10:00+08', '2026-08-28 09:25:00+08'),
  ('13131313-1313-4131-8131-131313131308', 'R-102', 'R', 102, '11111111-1111-4111-8111-111111111111', 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee3', 'ffffffff-ffff-4fff-8fff-fffffffffff3', '12121212-1212-4121-8121-121212121208', 'Mark Villanueva', 'mark.villanueva@ckcm.edu.ph', '2024-0077', 'completed', '2026-08-28 09:05:00+08', '2026-08-28 09:20:00+08', '2026-08-28 09:40:00+08')
on conflict (queue_number) do nothing;

-- Extra waiting tickets shown on the viewer
insert into public.queue_tickets (
  queue_number, prefix, number_seq, office_id, transaction_type_id, service_window_id, status, registered_at
) values
  ('R-113', 'R', 113, '11111111-1111-4111-8111-111111111111', 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee3', 'ffffffff-ffff-4fff-8fff-fffffffffff3', 'waiting', '2026-08-29 08:16:00+08'),
  ('R-114', 'R', 114, '11111111-1111-4111-8111-111111111111', 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee1', 'ffffffff-ffff-4fff-8fff-fffffffffff1', 'waiting', '2026-08-29 08:18:00+08'),
  ('R-115', 'R', 115, '11111111-1111-4111-8111-111111111111', 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee2', 'ffffffff-ffff-4fff-8fff-fffffffffff2', 'waiting', '2026-08-29 08:20:00+08'),
  ('R-116', 'R', 116, '11111111-1111-4111-8111-111111111111', 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee1', 'ffffffff-ffff-4fff-8fff-fffffffffff1', 'waiting', '2026-08-29 08:22:00+08'),
  ('R-117', 'R', 117, '11111111-1111-4111-8111-111111111111', 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee3', 'ffffffff-ffff-4fff-8fff-fffffffffff3', 'waiting', '2026-08-29 08:24:00+08'),
  ('R-118', 'R', 118, '11111111-1111-4111-8111-111111111111', 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee1', 'ffffffff-ffff-4fff-8fff-fffffffffff1', 'waiting', '2026-08-29 08:26:00+08'),
  ('R-119', 'R', 119, '11111111-1111-4111-8111-111111111111', 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee2', 'ffffffff-ffff-4fff-8fff-fffffffffff2', 'waiting', '2026-08-29 08:28:00+08'),
  ('R-120', 'R', 120, '11111111-1111-4111-8111-111111111111', 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee1', 'ffffffff-ffff-4fff-8fff-fffffffffff1', 'waiting', '2026-08-29 08:30:00+08'),
  ('R-121', 'R', 121, '11111111-1111-4111-8111-111111111111', 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee3', 'ffffffff-ffff-4fff-8fff-fffffffffff3', 'waiting', '2026-08-29 08:32:00+08'),
  ('R-122', 'R', 122, '11111111-1111-4111-8111-111111111111', 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee1', 'ffffffff-ffff-4fff-8fff-fffffffffff1', 'waiting', '2026-08-29 08:34:00+08'),
  ('R-123', 'R', 123, '11111111-1111-4111-8111-111111111111', 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee2', 'ffffffff-ffff-4fff-8fff-fffffffffff2', 'waiting', '2026-08-29 08:36:00+08')
on conflict (queue_number) do nothing;

-- Teller tickets
insert into public.queue_tickets (
  queue_number, prefix, number_seq, office_id, transaction_type_id, service_window_id, status, registered_at, called_at
) values
  ('A-101', 'A', 101, '22222222-2222-4222-8222-222222222222', 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee5', 'ffffffff-ffff-4fff-8fff-fffffffffff4', 'serving', '2026-08-29 08:00:00+08', '2026-08-29 08:30:00+08'),
  ('A-102', 'A', 102, '22222222-2222-4222-8222-222222222222', 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee5', 'ffffffff-ffff-4fff-8fff-fffffffffff4', 'waiting', '2026-08-29 08:05:00+08', null),
  ('A-103', 'A', 103, '22222222-2222-4222-8222-222222222222', 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee6', 'ffffffff-ffff-4fff-8fff-fffffffffff5', 'waiting', '2026-08-29 08:07:00+08', null),
  ('A-104', 'A', 104, '22222222-2222-4222-8222-222222222222', 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee5', 'ffffffff-ffff-4fff-8fff-fffffffffff4', 'waiting', '2026-08-29 08:09:00+08', null),
  ('A-105', 'A', 105, '22222222-2222-4222-8222-222222222222', 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee6', 'ffffffff-ffff-4fff-8fff-fffffffffff6', 'waiting', '2026-08-29 08:11:00+08', null),
  ('A-106', 'A', 106, '22222222-2222-4222-8222-222222222222', 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee5', 'ffffffff-ffff-4fff-8fff-fffffffffff5', 'waiting', '2026-08-29 08:13:00+08', null)
on conflict (queue_number) do nothing;

-- Settings
insert into public.settings (office_id, name, value, status) values
  (null, 'Queue opening time', '8:00 AM', 'active'),
  (null, 'Queue closing time', '5:00 PM', 'active'),
  ('11111111-1111-4111-8111-111111111111', 'Enrollment opening date', 'August 1, 2026', 'active'),
  ('11111111-1111-4111-8111-111111111111', 'Enrollment closing date', 'August 30, 2026', 'active'),
  ('11111111-1111-4111-8111-111111111111', 'Office hours', '8:00 AM – 5:00 PM', 'active')
on conflict (office_id, name) do nothing;

-- Viewer slideshow
insert into public.presentation_slides (office_id, title, description, image_url, sort_order) values
  ('11111111-1111-4111-8111-111111111111', 'Christ the King College de Maranding, Inc.', 'Living Christ Values; Achieving Excellence', '/ckcm.jpg', 1),
  ('11111111-1111-4111-8111-111111111111', 'Enrollment is Ongoing', 'First Semester, Academic Year 2026–2027. Proceed to Window 1 when your number is called.', null, 2),
  ('11111111-1111-4111-8111-111111111111', 'Office Hours', 'Monday to Friday, 8:00 AM – 5:00 PM.', null, 3),
  ('11111111-1111-4111-8111-111111111111', 'Reminders', 'Bring a valid ID and complete documents.', null, 4)
on conflict (office_id, sort_order) do nothing;
